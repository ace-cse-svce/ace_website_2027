import {
  Trophy, Presentation, Wrench, Cpu, Mic, Swords, Sparkles, HelpCircle, Video, Tag, type LucideIcon,
} from "lucide-react";

const TYPE_ICONS: Record<string, LucideIcon> = {
  Hackathon: Trophy,
  Symposium: Presentation,
  Workshop: Wrench,
  "Technical Event": Cpu,
  "Guest Lecture": Mic,
  Competition: Swords,
  "Cultural Event": Sparkles,
  Quiz: HelpCircle,
  Webinar: Video,
  Other: Tag,
};

export default function EventTypeBadge({ type }: { type: string }) {
  const Icon = TYPE_ICONS[type] ?? Tag;
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-muted-foreground">
      <Icon aria-hidden size={15} />
      {type}
    </span>
  );
}
