import {
  Cable,
  Droplets,
  Gauge,
  Leaf,
  MapPin,
  Mountain,
  ShieldCheck,
  Target,
  Users,
  Waves,
  Zap,
  Lightbulb,
  HandHeart,
  Route,
  SlidersHorizontal,
  PlugZap,
  Compass,
  ArrowDownToLine,
  ChartNoAxesColumn,
  Landmark,
  Spline,
  type LucideIcon,
} from "lucide-react";

export const ICONS: Record<string, LucideIcon> = {
  zap: Zap,
  gauge: Gauge,
  waves: Waves,
  droplets: Droplets,
  cable: Cable,
  mountain: Mountain,
  "map-pin": MapPin,
  leaf: Leaf,
  shield: ShieldCheck,
  target: Target,
  users: Users,
  lightbulb: Lightbulb,
  heart: HandHeart,
  route: Route,
  sliders: SlidersHorizontal,
  plug: PlugZap,
  compass: Compass,
  south: ArrowDownToLine,
  chart: ChartNoAxesColumn,
  bank: Landmark,
  spline: Spline,
};

export const ICON_NAMES = Object.keys(ICONS);

export function DynamicIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? Zap;
  return <Icon className={className} strokeWidth={1.5} aria-hidden="true" />;
}

type SocialProps = { className?: string };
export function FacebookIcon({ className }: SocialProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21h2.9z" />
    </svg>
  );
}
export function LinkedinIcon({ className }: SocialProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M6.9 8.8H3.8V20h3.1V8.8zM5.4 4a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6zM20.2 13.6c0-3-1.6-4.9-4.2-4.9-1.4 0-2.3.7-2.8 1.4V8.8h-3V20h3.1v-5.6c0-1.5.3-2.9 2.1-2.9 1.8 0 1.8 1.7 1.8 3V20h3.1l-.1-6.4z" />
    </svg>
  );
}
export function YoutubeIcon({ className }: SocialProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3L10 15z" />
    </svg>
  );
}
