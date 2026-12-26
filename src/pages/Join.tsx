import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import Seo from "@/components/Seo";
import RankList from "@/components/fx/RankList";
import { burst } from "@/components/fx/burst";
import HoldButton from "@/components/HoldButton";
import {
  roles,
  rolesForYear,
  programmes,
  yearsOfStudy,
  sections,
  genders,
  residencies,
  type YearOfStudy,
} from "@/data/roles";
import { isApplicationsClosed } from "@/data/recruitment";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const RECRUITMENT_FORM_URL = import.meta.env.VITE_RECRUITMENT_SHEET_URL as string | undefined;
const REGISTRATION_PREFIX = "2127";

const roleNames = roles.map((r) => r.name) as [string, ...string[]];

const formSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name"),
    collegeEmail: z
      .string()
      .trim()
      .email("Enter a valid email address")
      .refine((v) => v.toLowerCase().endsWith("@svce.ac.in"), {
        message: "Must be your @svce.ac.in college email",
      }),
    personalEmail: z.string().trim().email("Enter a valid email address"),
    phoneNumber: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit phone number"),
    registrationNumber: z.string().trim().regex(/^\d{9}$/, "Enter the remaining 9 digits"),
    yearOfStudy: z.enum(["II", "III", "IV"], { required_error: "Select your year of study" }),
    programme: z.enum(programmes, { required_error: "Select your programme" }),
    section: z.enum(sections, { required_error: "Select your section" }),
    gender: z.enum(genders, { required_error: "Select your gender" }),
    residency: z.enum(residencies, { required_error: "Select day scholar or hosteller" }),
    rolePreference1: z.enum(roleNames, { required_error: "Select a role" }),
    justification1: z.string().trim().min(20, "Please explain your choice (at least 20 characters)"),
    rolePreference2: z.enum(roleNames, { required_error: "Select a role" }),
    justification2: z.string().trim().min(20, "Please explain your choice (at least 20 characters)"),
    driveLink: z.union([z.string().trim().url("Enter a valid link"), z.literal("")]).optional(),
    codingLanguages: z.string().trim().min(2, "Let us know what you're comfortable with"),
    website: z.string().max(0, "").optional(), // honeypot — must stay empty
  })
  .refine((data) => data.rolePreference1 !== data.rolePreference2, {
    message: "Preference 2 must be different from Preference 1",
    path: ["rolePreference2"],
  })
  .refine(
    (data) => rolesForYear(data.yearOfStudy as YearOfStudy).some((r) => r.name === data.rolePreference1),
    { message: "This role isn't open to your year of study", path: ["rolePreference1"] },
  )
  .refine(
    (data) => rolesForYear(data.yearOfStudy as YearOfStudy).some((r) => r.name === data.rolePreference2),
    { message: "This role isn't open to your year of study", path: ["rolePreference2"] },
  );

type FormValues = z.infer<typeof formSchema>;

/** Everything a visitor must fill in; the Drive link is optional and the honeypot is not theirs to see. */
const REQUIRED = [
  "name", "collegeEmail", "personalEmail", "phoneNumber", "registrationNumber", "yearOfStudy", "programme", "section",
  "gender", "residency", "rolePreference1", "justification1", "rolePreference2", "justification2", "codingLanguages",
] as const satisfies readonly (keyof FormValues)[];

export default function Join() {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: "onTouched", // check a field when the visitor leaves it, not while they type
    defaultValues: {
      name: "",
      collegeEmail: "",
      personalEmail: "",
      phoneNumber: "",
      registrationNumber: "",
      section: undefined,
      gender: undefined,
      residency: undefined,
      rolePreference1: undefined,
      justification1: "",
      rolePreference2: undefined,
      justification2: "",
      driveLink: "",
      codingLanguages: "",
      website: "",
    },
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const applicationsClosed = isApplicationsClosed();
  const receipt = useRef<HTMLDivElement>(null);

  const answers = form.watch(REQUIRED);
  const answered = answers.filter((v) => v?.trim()).length;

  const selectedYear = form.watch("yearOfStudy");
  const pref1 = form.watch("rolePreference1");
  const availableRoles = rolesForYear(selectedYear);
  const availableRolesForPref2 = availableRoles.filter((r) => r.name !== pref1);

  // Clear role selections whenever the eligible set changes under them
  useEffect(() => {
    const stillValid = availableRoles.some((r) => r.name === form.getValues("rolePreference1"));
    if (!stillValid) form.resetField("rolePreference1");
  }, [selectedYear]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (form.getValues("rolePreference2") === pref1) form.resetField("rolePreference2");
  }, [pref1]); // eslint-disable-line react-hooks/exhaustive-deps

  // the success card replaces the form: move focus to it and celebrate once
  useEffect(() => {
    if (!submitted || !receipt.current) return;
    receipt.current.focus();
    receipt.current.scrollIntoView({ block: "center" });
    burst(receipt.current);
  }, [submitted]);

  async function onSubmit(values: FormValues) {
    if (values.website) return; // honeypot triggered — silently drop
    if (isApplicationsClosed()) return; // deadline passed while the form was open

    if (!RECRUITMENT_FORM_URL) {
      toast.error("The recruitment form isn't wired up yet — please email ace@svce.ac.in directly.");
      return;
    }

    setSubmitting(true);
    try {
      const body = new FormData();
      Object.entries(values).forEach(([key, value]) => {
        if (key === "website") return;
        if (key === "registrationNumber") {
          body.append(key, REGISTRATION_PREFIX + value);
          return;
        }
        body.append(key, value ?? "");
      });

      await fetch(RECRUITMENT_FORM_URL, {
        method: "POST",
        mode: "no-cors",
        body,
      });

      setSubmitted(true);
      toast.success("Application submitted! We'll be in touch.");
      form.reset();
    } catch {
      toast.error("Something went wrong. Please try again or email ace@svce.ac.in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="shell pb-24 pt-16 md:pb-32 md:pt-20">
      <Seo
        title="Join"
        description="Apply for a core, executive, or team role with the Association of Computer Engineers at SVCE."
      />

      <h1 className="display">Join ACE</h1>

      {applicationsClosed ? (
        <>
          <div className="mt-8 grid gap-x-16 gap-y-5 rounded-lg bg-surface p-7 md:p-10 lg:grid-cols-[1fr_1.1fr]">
            <h2 className="title">Applications are closed for now</h2>
            <p className="text-muted-foreground">
              The recruitment window for the 2026-27 academic year closed on 15 July 2026. Follow{" "}
              <a href="https://www.instagram.com/acesvce/" target="_blank" rel="noopener noreferrer" className="text-foreground underline decoration-primary underline-offset-4">
                @acesvce
              </a>{" "}
              for the next one. Until then, you can still tell us what you'd like from the club.
            </p>
          </div>
          <div className="mt-24"><RankList /></div>
        </>
      ) : submitted ? (
        <div ref={receipt} tabIndex={-1} className="mt-10 max-w-3xl rounded-lg bg-surface p-8 outline-none md:p-12">
          <h2 className="title">Application received</h2>
          <p className="mt-3 max-w-[520px] text-muted-foreground">
            Thanks for applying to ACE. We'll reach out on your college email once shortlisting begins.
          </p>
        </div>
      ) : (
        <div className="max-w-3xl">
          <p className="lede mt-4">
            Recruiting for various roles for AY 2026-27. Fill this out honestly: we read every response.
          </p>
          <p className="mb-10 mt-3 text-muted-foreground">
            Every role has an interview after shortlisting. Final selection is decided in that interview, not by preference order alone.
          </p>

          <div className="sticky top-[var(--nav)] z-20 -mx-6 bg-background px-6 pb-4 pt-3">
            <p className="text-sm font-semibold tabular-nums" id="join-progress">{answered} of {REQUIRED.length} questions answered</p>
            <div role="progressbar" aria-labelledby="join-progress" aria-valuemin={0} aria-valuemax={REQUIRED.length} aria-valuenow={answered} className="mt-2 h-0.5 bg-line">
              <div className="h-full origin-left bg-primary transition-transform duration-300" style={{ transform: `scaleX(${answered / REQUIRED.length})` }} />
            </div>
          </div>
          <Form {...form}>
            <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="relative mt-6 space-y-10">
              {/* Honeypot — hidden from real users, catches naive bots */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="absolute left-[-9999px] w-px h-px opacity-0"
                {...form.register("website")}
              />

              <div className="grid md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full name</FormLabel>
                      <FormControl>
                        <Input placeholder="Your name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="collegeEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>College email address</FormLabel>
                      <FormControl>
                        <Input placeholder="you@svce.ac.in" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="personalEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Personal email address</FormLabel>
                      <FormControl>
                        <Input placeholder="you@gmail.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone number</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="9876543210"
                          inputMode="numeric"
                          {...field}
                          onChange={(e) => field.onChange(e.target.value.replace(/\D/g, "").slice(0, 10))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="registrationNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Registration number</FormLabel>
                      <FormControl>
                        <div className="flex items-center overflow-hidden rounded-md border border-input bg-background transition-colors duration-150 focus-within:border-foreground focus-within:outline focus-within:outline-2 focus-within:outline-foreground hover:border-muted-foreground">
                          <span className="flex h-12 select-none items-center border-r border-input bg-surface px-3 font-semibold tabular-nums text-muted-foreground">
                            {REGISTRATION_PREFIX}
                          </span>
                          <input
                            value={field.value}
                            onBlur={field.onBlur}
                            name={field.name}
                            ref={field.ref}
                            inputMode="numeric"
                            maxLength={9}
                            placeholder="XXXXXXXXX"
                            className="h-12 min-w-0 flex-1 bg-transparent px-3 text-base tabular-nums outline-none placeholder:text-muted-foreground"
                            onChange={(e) => field.onChange(e.target.value.replace(/\D/g, "").slice(0, 9))}
                          />
                        </div>
                      </FormControl>
                      <FormDescription>Your register number starts with {REGISTRATION_PREFIX} so enter the remaining 9 digits.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="yearOfStudy"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Year of study</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select year" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {yearsOfStudy.map((y) => (
                            <SelectItem key={y} value={y}>
                              {y} Year
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="programme"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Programme</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select your programme" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {programmes.map((p) => (
                            <SelectItem key={p} value={p}>
                              {p}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="section"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Section</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select section" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {sections.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="gender"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gender</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value} className="flex min-h-12 items-center gap-6">
                          {genders.map((g) => (
                            <div key={g} className="flex items-center gap-2">
                              <RadioGroupItem value={g} id={`gender-${g}`} />
                              <Label htmlFor={`gender-${g}`} className="flex min-h-11 cursor-pointer items-center text-base font-normal">
                                {g}
                              </Label>
                            </div>
                          ))}
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="residency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Day scholar or hosteller</FormLabel>
                      <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value} className="flex min-h-12 items-center gap-6">
                          {residencies.map((r) => (
                            <div key={r} className="flex items-center gap-2">
                              <RadioGroupItem value={r} id={`residency-${r}`} />
                              <Label htmlFor={`residency-${r}`} className="flex min-h-11 cursor-pointer items-center text-base font-normal">
                                {r}
                              </Label>
                            </div>
                          ))}
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="space-y-6 border-t border-line pt-10">
                <FormField
                  control={form.control}
                  name="rolePreference1"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>First role preference</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value} disabled={!selectedYear}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue
                              placeholder={selectedYear ? "Select a role" : "Select your year of study first"}
                            />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {availableRoles.map((role) => (
                            <SelectItem key={role.name} value={role.name}>
                              {role.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="justification1"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Why this role? (first preference)</FormLabel>
                      <FormControl>
                        <Textarea rows={3} placeholder="At least 20 characters" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="rolePreference2"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Second role preference</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value} disabled={!selectedYear}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue
                              placeholder={selectedYear ? "Select a role" : "Select your year of study first"}
                            />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {availableRolesForPref2.map((role) => (
                            <SelectItem key={role.name} value={role.name}>
                              {role.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="justification2"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Why this role? (second preference)</FormLabel>
                      <FormControl>
                        <Textarea rows={3} placeholder="At least 20 characters" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="space-y-6 border-t border-line pt-10">
                <FormField
                  control={form.control}
                  name="driveLink"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Work or achievements (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="Public Google Drive link" {...field} />
                      </FormControl>
                      <FormDescription>
                        Paste a public Drive link to anything relevant to your role: projects, designs, write-ups.
                        Sharing your work increases your chances of being selected.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="codingLanguages"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Which coding language(s) are you comfortable with?</FormLabel>
                      <FormControl>
                        <Textarea rows={2} placeholder="e.g. Python, JavaScript, C++" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" size="lg" disabled={submitting} className="min-w-[210px] max-sm:w-full">
                  {submitting && <Loader2 aria-hidden className="animate-spin" />}
                  {submitting ? "Sending" : "Send application"}
                </Button>
                <HoldButton
                  label="Hold to clear form"
                  className="h-[52px] max-sm:w-full"
                  onConfirm={() => {
                    form.reset();
                    toast("Form cleared");
                  }}
                />
              </div>
            </form>
          </Form>
        </div>
      )}
    </div>
  );
}
