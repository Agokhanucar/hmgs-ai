import {
  IconBook2,
  IconChecklist,
  IconClockHour4,
  IconLayoutDashboard,
  IconListCheck,
  IconSparkles,
  IconTable,
  type Icon,
} from '@tabler/icons-react';

export interface NavItem {
  label: string;
  /** Shorter label for the mobile tab bar */
  shortLabel?: string;
  href: string;
  icon: Icon;
  /** Path prefix that marks this item active (defaults to href) */
  match?: string;
  /** Not built yet: shown but disabled */
  soon?: boolean;
}

export const STUDENT_NAV: NavItem[] = [
  { label: 'Panel', href: '/dashboard', icon: IconLayoutDashboard },
  {
    label: 'Soru çöz',
    href: '/practice/constitutional-law',
    match: '/practice',
    icon: IconChecklist,
  },
  { label: 'Denemeler', href: '/exams', icon: IconClockHour4 },
  { label: 'Konu anlatımı', shortLabel: 'Konular', href: '/topics', icon: IconBook2 },
];

// TODO(auth): show only to editor/admin roles once auth-service exists.
export const EDITOR_NAV: NavItem[] = [
  { label: 'Onay kuyruğu', href: '/admin/review', icon: IconListCheck },
  { label: 'AI ile soru üret', href: '/admin/generate', icon: IconSparkles, soon: true },
  { label: 'Konular ve maddeler', href: '/admin/topics', icon: IconTable, soon: true },
];

/** "Soru çöz" stays active for every /practice/<subject> page. */
export function isActive(pathname: string, item: NavItem): boolean {
  const prefix = item.match ?? item.href;
  return pathname === prefix || pathname.startsWith(prefix + '/');
}
