import { BadgeCheck, Briefcase, Building2, CalendarDays, Factory, Globe, Info, Landmark, Mail, MapPin, MapPinned, Phone, Receipt, ScrollText, Users, Zap, type LucideIcon } from "lucide-react";

// Picks an icon from a fact's label, so admin-added facts get a sensible icon automatically.
const RULES: [RegExp, LucideIcon][] = [
  [/legal|company name|^name/i, Building2],
  [/establish|founded|incorporat|since|year/i, CalendarDays],
  [/type|structure|entity/i, Briefcase],
  [/registration|reg\.? ?no|licen[cs]e/i, ScrollText],
  [/pan|vat|tax/i, Receipt],
  [/site office|project office|site/i, MapPinned],
  [/office|address|headquarter|location/i, MapPin],
  [/project|capacity|power|plant/i, Zap],
  [/business|industry|sector|activity/i, Factory],
  [/employee|staff|team|people/i, Users],
  [/bank|finance|capital|share/i, Landmark],
  [/certif|iso|award/i, BadgeCheck],
  [/web|site url|url/i, Globe],
  [/phone|tel/i, Phone],
  [/email|e-mail/i, Mail],
];

export function FactIcon({ label, className }: { label: string; className?: string }) {
  const Icon = RULES.find(([re]) => re.test(label))?.[1] ?? Info;
  return <Icon className={className} strokeWidth={1.75} aria-hidden="true" />;
}
