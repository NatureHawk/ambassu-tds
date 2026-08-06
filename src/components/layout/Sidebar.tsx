'use client';

import Link from 'next/link';
import {
  LayoutDashboard,
  FileText,
  CheckSquare,
  FolderOpen,
  Settings,
  LogOut,
  Zap,
  Calculator,
  PenTool,
} from 'lucide-react';

interface UserInfo {
  name: string;
  role: string;
}

interface SidebarProps {
  currentPath: string;
  user: UserInfo;
}

const navLinks = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/enquiries', label: 'Enquiries', icon: FileText },
  { href: '/price-estimator', label: 'Price Estimator', icon: Calculator },
  { href: '/review', label: 'Catalog Verify', icon: CheckSquare },
  { href: '/admin/catalogs', label: 'Catalog Manager', icon: FolderOpen },
  { href: '/pdf-editor', label: 'PDF Editor', icon: PenTool },
];

const bottomLinks = [
  { href: '/settings', label: 'Settings', icon: Settings },
];

function getRoleBadgeClass(role: string): string {
  switch (role.toUpperCase()) {
    case 'ADMIN':
      return 'badge-info';
    case 'REVIEWER':
      return 'badge-warning';
    case 'SALES':
      return 'badge-success';
    default:
      return 'badge-neutral';
  }
}

export default function Sidebar({ currentPath, user }: SidebarProps) {
  const isActive = (href: string) => {
    if (href === '/') return currentPath === '/';
    return currentPath.startsWith(href);
  };

  return (
    <aside className="sidebar-desktop flex flex-col w-[260px] min-h-screen bg-navy border-r border-slate-700">
      {/* Logo */}
      <div className="px-6 pt-6 pb-4">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-cyan/10 border border-cyan/20 group-hover:bg-cyan/15 transition-colors">
            <Zap className="w-5 h-5 text-cyan" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-50">
              Ambassu
            </h1>
            <p className="text-[10px] font-medium uppercase tracking-[0.15em] text-slate-500 -mt-0.5">
              Motor TDS
            </p>
          </div>
        </Link>
        <div className="mt-4 h-px bg-gradient-to-r from-cyan/40 via-cyan/20 to-transparent" />
      </div>

      {/* Primary Navigation */}
      <nav className="flex-1 px-3 py-2">
        <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
          Navigation
        </p>
        <ul className="space-y-0.5">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.href);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`sidebar-link ${active ? 'sidebar-link-active' : ''}`}
                >
                  <Icon className="w-[18px] h-[18px] flex-shrink-0" />
                  <span>{link.label}</span>
                  {active && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan animate-pulse-cyan" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom Section */}
      <div className="px-3 pb-2">
        <div className="h-px bg-slate-700/60 mb-2" />
        <ul className="space-y-0.5">
          {bottomLinks.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.href);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`sidebar-link ${active ? 'sidebar-link-active' : ''}`}
                >
                  <Icon className="w-[18px] h-[18px] flex-shrink-0" />
                  <span>{link.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* User Section */}
      <div className="px-3 pb-4">
        <div className="p-3 rounded-lg bg-navy-mid/50 border border-slate-700/50">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-steel/20 border border-steel/30 text-sm font-semibold text-steel-light">
              {user.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .toUpperCase()
                .slice(0, 2)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-200 truncate">
                {user.name}
              </p>
              <span className={`badge ${getRoleBadgeClass(user.role)} mt-0.5`}>
                {user.role}
              </span>
            </div>
          </div>
          <button className="sidebar-link w-full mt-2.5 text-slate-500 hover:text-danger">
            <LogOut className="w-4 h-4 flex-shrink-0" />
            <span className="text-xs">Sign Out</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
