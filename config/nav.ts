import {
  LayoutDashboard,
  Users,
  Wrench,
  Star,
  ShoppingBag,
  Settings,
  ShieldCheck,
  Crown,
} from 'lucide-react';

export const navItems = [
  {
    title: 'Overview',
    href: '/overview',
    icon: LayoutDashboard,
  },
  {
    title: 'Users',
    href: '/users',
    icon: Users,
  },
  {
    title: 'Verifications',
    href: '/users/verification',
    icon: ShieldCheck,
  },
  {
    title: 'Subscriptions',
    href: '/subscriptions',
    icon: Crown,
  },
  {
    title: 'Services',
    href: '/services',
    icon: Wrench,
  },
  {
    title: 'Jobs',
    href: '/jobs',
    icon: ShoppingBag,
  },
  {
    title: 'Reviews',
    href: '/reviews',
    icon: Star,
  },
  {
    title: 'Settings',
    href: '/settings',
    icon: Settings,
  },
];