'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  Search,
  ChevronRight,
  Bell,
  User,
  LogOut,
  Settings,
  ChevronDown,
} from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface UserInfo {
  name: string;
  role: string;
}

interface HeaderProps {
  breadcrumbs: BreadcrumbItem[];
  user: UserInfo;
}

export default function Header({ breadcrumbs, user }: HeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <header className="flex items-center justify-between h-14 px-6 bg-navy-light border-b border-slate-700/60">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-sm">
        {breadcrumbs.map((crumb, index) => {
          const isLast = index === breadcrumbs.length - 1;
          return (
            <span key={index} className="flex items-center gap-1.5">
              {index > 0 && (
                <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
              )}
              {crumb.href && !isLast ? (
                <Link
                  href={crumb.href}
                  className="text-slate-400 hover:text-slate-200 transition-colors"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span
                  className={
                    isLast ? 'text-slate-200 font-medium' : 'text-slate-400'
                  }
                >
                  {crumb.label}
                </span>
              )}
            </span>
          );
        })}
      </nav>

      {/* Right Section */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search motors, enquiries..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="input-engineering pl-9 pr-4 py-1.5 w-64 text-sm"
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-slate-500 bg-slate-800 border border-slate-700 rounded">
            ⌘K
          </kbd>
        </div>

        {/* Notifications */}
        <button className="relative p-2 rounded-md text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-colors">
          <Bell className="w-4.5 h-4.5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-cyan animate-pulse-cyan" />
        </button>

        {/* Separator */}
        <div className="w-px h-6 bg-slate-700/60" />

        {/* User Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-white/5 transition-colors"
          >
            <div className="flex items-center justify-center w-7 h-7 rounded-full bg-steel/20 border border-steel/30 text-xs font-semibold text-steel-light">
              {initials}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-medium text-slate-200 leading-tight">
                {user.name}
              </p>
              <p className="text-[11px] text-slate-500 leading-tight">
                {user.role}
              </p>
            </div>
            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-500 transition-transform ${
                dropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 top-full mt-1.5 w-56 py-1.5 bg-navy-mid border border-slate-700 rounded-lg shadow-elevated z-50">
              <div className="px-4 py-2.5 border-b border-slate-700/60">
                <p className="text-sm font-medium text-slate-200">
                  {user.name}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">{user.role}</p>
              </div>
              <div className="py-1">
                <Link
                  href="/settings"
                  className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-colors"
                  onClick={() => setDropdownOpen(false)}
                >
                  <Settings className="w-4 h-4" />
                  Settings
                </Link>
                <Link
                  href="/profile"
                  className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-colors"
                  onClick={() => setDropdownOpen(false)}
                >
                  <User className="w-4 h-4" />
                  Profile
                </Link>
              </div>
              <div className="border-t border-slate-700/60 pt-1">
                <button className="flex items-center gap-2.5 px-4 py-2 w-full text-sm text-slate-400 hover:text-danger hover:bg-danger/5 transition-colors">
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
