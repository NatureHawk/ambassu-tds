'use client';

import { usePathname } from 'next/navigation';
import Header from '@/components/layout/Header';

interface UserInfo {
  name: string;
  role: string;
}

function buildBreadcrumbs(pathname: string) {
  const crumbs = [{ label: 'Ambassu TDS', href: '/' }];

  if (pathname === '/') {
    crumbs.push({ label: 'Dashboard', href: '/' });
    return crumbs;
  }

  const segments = pathname.split('/').filter(Boolean);
  let currentPath = '';

  segments.forEach((segment, index) => {
    currentPath += `/${segment}`;
    const label = segment
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());

    if (index < segments.length - 1) {
      crumbs.push({ label, href: currentPath });
    } else {
      crumbs.push({ label, href: '#' });
    }
  });

  return crumbs;
}

export default function DashboardLayoutClient({
  children,
  user,
}: {
  children: React.ReactNode;
  user: UserInfo;
}) {
  const pathname = usePathname();
  const breadcrumbs = buildBreadcrumbs(pathname);

  return (
    <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
      <Header breadcrumbs={breadcrumbs} user={user} />
      <main className="flex-1 overflow-y-auto bg-navy bg-grid-pattern">
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}
