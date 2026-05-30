import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

export default function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex items-stretch gap-4">
        {/* Blueprint accent bar */}
        <div className="w-1 rounded-full bg-gradient-to-b from-cyan via-cyan-dim to-transparent flex-shrink-0" />
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-50">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
          )}
        </div>
      </div>
      {actions && (
        <div className="flex items-center gap-2 flex-shrink-0">{actions}</div>
      )}
    </div>
  );
}
