'use client';

import Link from 'next/link';
import {
  Cpu,
  ClipboardCheck,
  MessageSquare,
  FileSpreadsheet,
  Plus,
  Upload,
  CheckSquare,
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  Inbox,
} from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';

const statCards = [
  {
    label: 'Total Motors',
    value: '2,847',
    change: '+12%',
    trend: 'up' as const,
    icon: Cpu,
    accent: 'text-cyan',
    accentBg: 'bg-cyan/10',
    accentBorder: 'border-cyan/20',
  },
  {
    label: 'Pending Reviews',
    value: '18',
    change: '-3',
    trend: 'down' as const,
    icon: ClipboardCheck,
    accent: 'text-warning',
    accentBg: 'bg-warning/10',
    accentBorder: 'border-warning/20',
  },
  {
    label: 'Active Enquiries',
    value: '42',
    change: '+5',
    trend: 'up' as const,
    icon: MessageSquare,
    accent: 'text-info',
    accentBg: 'bg-info/10',
    accentBorder: 'border-info/20',
  },
  {
    label: 'Generated Datasheets',
    value: '1,293',
    change: '+89',
    trend: 'up' as const,
    icon: FileSpreadsheet,
    accent: 'text-success',
    accentBg: 'bg-success/10',
    accentBorder: 'border-success/20',
  },
];

const quickActions = [
  {
    label: 'New Enquiry',
    description: 'Create a motor specification enquiry',
    href: '/enquiries/new',
    icon: Plus,
    style: 'btn-primary',
  },
  {
    label: 'Upload Catalog',
    description: 'Import motor catalog data from PDF',
    href: '/admin/catalogs',
    icon: Upload,
    style: 'btn-outline',
  },
  {
    label: 'Review Queue',
    description: 'Review pending datasheet submissions',
    href: '/review',
    icon: CheckSquare,
    style: 'btn-outline',
  },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Dashboard"
        subtitle="Welcome back, Admin User. Here's your operational overview."
      />

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          const TrendIcon = stat.trend === 'up' ? TrendingUp : TrendingDown;
          return (
            <div key={stat.label} className="card-engineering p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-2xl font-bold text-slate-50 tracking-tight">
                    {stat.value}
                  </p>
                </div>
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-lg ${stat.accentBg} border ${stat.accentBorder}`}
                >
                  <Icon className={`w-5 h-5 ${stat.accent}`} />
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1.5">
                <TrendIcon
                  className={`w-3.5 h-3.5 ${
                    stat.trend === 'up' ? 'text-success' : 'text-danger'
                  }`}
                />
                <span
                  className={`text-xs font-medium ${
                    stat.trend === 'up' ? 'text-success' : 'text-danger'
                  }`}
                >
                  {stat.change}
                </span>
                <span className="text-xs text-slate-500">vs last month</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent Enquiries Table */}
        <div className="xl:col-span-2 card-engineering overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700/60">
            <div>
              <h2 className="text-sm font-semibold text-slate-200">
                Recent Enquiries
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Latest motor specification requests
              </p>
            </div>
            <Link
              href="/enquiries"
              className="btn btn-ghost btn-sm group"
            >
              View All
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* Empty State */}
          <div className="flex flex-col items-center justify-center py-16 px-6">
            <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-slate-800/80 border border-slate-700/60 mb-4">
              <Inbox className="w-7 h-7 text-slate-500" />
            </div>
            <p className="text-sm font-medium text-slate-300">
              No enquiries yet
            </p>
            <p className="text-xs text-slate-500 mt-1 text-center max-w-xs">
              Create your first motor specification enquiry to get started with
              technical datasheet generation.
            </p>
            <Link href="/enquiries/new" className="btn btn-primary btn-sm mt-4">
              <Plus className="w-3.5 h-3.5" />
              New Enquiry
            </Link>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card-engineering p-5">
          <h2 className="text-sm font-semibold text-slate-200 mb-1">
            Quick Actions
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Frequently used operations
          </p>

          <div className="space-y-3">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.label}
                  href={action.href}
                  className="flex items-center gap-3.5 p-3.5 rounded-lg border border-slate-700/50 bg-navy/40 hover:border-cyan/20 hover:bg-cyan/[0.03] transition-all group"
                >
                  <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 group-hover:border-cyan/30 transition-colors">
                    <Icon className="w-4.5 h-4.5 text-slate-400 group-hover:text-cyan transition-colors" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-200 group-hover:text-slate-50 transition-colors">
                      {action.label}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {action.description}
                    </p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-600 group-hover:text-cyan transition-colors flex-shrink-0" />
                </Link>
              );
            })}
          </div>

          {/* System Status */}
          <div className="mt-6 pt-4 border-t border-slate-700/50">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              System Status
            </h3>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">PDF Engine</span>
                <span className="badge badge-success">Operational</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Database</span>
                <span className="badge badge-success">Connected</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Auth Service</span>
                <span className="badge badge-success">Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
