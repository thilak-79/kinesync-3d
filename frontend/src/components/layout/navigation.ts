import {
  Activity,
  Clapperboard,
  Compass,
  History,
  LayoutDashboard,
  PlusCircle,
  Settings,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  matchPrefix?: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, matchPrefix: '/dashboard' },
  { label: 'New Analysis', to: '/new-analysis', icon: PlusCircle, matchPrefix: '/new-analysis' },
  { label: 'Calibration', to: '/calibration', icon: Compass, matchPrefix: '/calibration' },
  { label: 'Video Sync', to: '/sync', icon: Clapperboard, matchPrefix: '/sync' },
  { label: 'Motion Studio', to: '/studio/KS-SYN-001', icon: Activity, matchPrefix: '/studio' },
  { label: 'Session History', to: '/history', icon: History, matchPrefix: '/history' },
  { label: 'Settings', to: '/settings', icon: Settings, matchPrefix: '/settings' },
];
