
'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home, FileText, Users, Settings, CreditCard, Code, Bot, Zap,
  Mail, History, Library, Cpu, Briefcase, Search, Globe, Phone,
  User, Bell, MessageSquare, Brain
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navGroups = [
  {
    title: 'Hoofdmenu',
    items: [
      { title: 'Dashboard', href: '/dashboard', icon: <Home /> },
      { title: 'Offertes', href: '/dashboard/offertes', icon: <FileText /> },
      { title: 'Klanten', href: '/dashboard/contactpersoon', icon: <Users /> },
      { title: 'Facturen', href: '/dashboard/facturatie', icon: <FileText /> },
      { title: 'Projecten', href: '/dashboard/projects', icon: <Briefcase /> },
    ]
  },
  {
    title: 'Communicatie',
    items: [
      { title: 'Email', href: '/dashboard/email', icon: <Mail /> },
      { title: 'WhatsApp', href: '/dashboard/whatsapp', icon: <MessageSquare /> },
      { title: 'Search', href: '/dashboard/search', icon: <Search /> },
    ]
  },
  {
    title: 'AI & Ontwikkeling',
    items: [
      { title: 'AI Coding', href: '/dashboard/ai-coding', icon: <Code /> },
      { title: 'RP Agent', href: '/dashboard/rp-agent', icon: <Brain /> },
      { title: 'Library', href: '/dashboard/library', icon: <Library /> },
      { title: 'Models', href: '/dashboard/models', icon: <Cpu /> },
      { title: 'Examples', href: '/dashboard/examples', icon: <Code /> },
    ]
  },
  {
    title: 'Beheer',
    items: [
      { title: 'Billing', href: '/dashboard/billing', icon: <CreditCard /> },
      { title: 'History', href: '/dashboard/history', icon: <History /> },
      { title: 'Updates', href: '/dashboard/updates', icon: <Bell /> },
      { title: 'Team', href: '/dashboard/team', icon: <User /> },
      { title: 'Advanced', href: '/dashboard/advanced', icon: <Zap /> },
      { title: 'Omgeving', href: '/dashboard/omgeving', icon: <Globe /> },
    ]
  },
  {
    title: 'Account',
    items: [
      { title: 'Profile', href: '/dashboard/profile', icon: <User /> },
      { title: 'Instellingen', href: '/dashboard/settings', icon: <Settings /> },
    ]
  }
];

export default function SideNav() {
  const pathname = usePathname();

  return (
        <nav className="w-64 h-full bg-sidebar text-sidebar-foreground p-4 overflow-y-auto border-r border-sidebar-border">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-sidebar-foreground">QuoteFast</h2>
      </div>

      <div className="space-y-6">
        {navGroups.map((group, groupIndex) => (
          <div key={group.title}>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              {group.title}
            </h3>
            <ul className="space-y-1">
              {group.items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                        className={cn(
                          'flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                          pathname === item.href
                            ? 'bg-primary text-primary-foreground'
                            : 'text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground'
                        )}
                  >
                    <span className="w-5 h-5 mr-3 flex-shrink-0">
                      {item.icon}
                    </span>
                    <span>{item.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
            {groupIndex < navGroups.length - 1 && (
                <div className="border-t border-sidebar-border mt-6"></div>
            )}
          </div>
        ))}
      </div>
    </nav>
  );
}
