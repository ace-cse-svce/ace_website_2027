import { useNavigate } from "react-router-dom";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { getSearchableEvents, getEventRoute, CompletedEvent } from "@/data/completedEvents";
import { upcomingEvents } from "@/data/events";
import { navLinks, type NavLink } from "@/data/navLinks";

const pageLinks: NavLink[] = [...navLinks, { name: "Join ACE", href: "/join", type: "link" }];

interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** The search window itself. Loaded on first use: it brings the whole event archive with it. */
export default function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const navigate = useNavigate();
  const events = getSearchableEvents();
  const next = upcomingEvents();

  const goTo = (href: string) => {
    onOpenChange(false);
    navigate(href);
  };
  const goToEvent = (event: CompletedEvent) => goTo(getEventRoute(event));

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Search pages and events" />
      <CommandList>
        <CommandEmpty>Nothing by that name. Try a shorter word, or part of an event name.</CommandEmpty>
        <CommandGroup heading="Pages">
          {pageLinks.map((link) => (
            <CommandItem key={link.name} value={link.name} onSelect={() => goTo(link.target && link.target !== "#home" ? `/${link.target}` : link.href)}>
              <span className="flex-1">{link.name}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        {next.length > 0 && (
          <CommandGroup heading="Coming up">
            {next.map((e) => (
              <CommandItem key={e.title} value={e.title} onSelect={() => goTo(e.link)}>
                <span className="flex-1">{e.title}</span>
                <span className="text-sm text-muted-foreground">{e.when}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        <CommandGroup heading="Past events">
          {events.map((e) => (
            <CommandItem key={e.slug} value={`${e.name} ${e.academicYear}`} onSelect={() => goToEvent(e)}>
              <span className="flex-1 truncate">{e.name}</span>
              <span className="text-sm text-muted-foreground shrink-0 ml-2">
                {e.type}, {e.academicYear}
              </span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
