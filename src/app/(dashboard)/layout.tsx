import Sidebar from '@/components/layout/Sidebar';
import DashboardLayoutClient from './DashboardLayoutClient';

const mockUser = {
  name: 'Admin User',
  role: 'ADMIN',
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden bg-navy">
      <Sidebar currentPath="/" user={mockUser} />
      <DashboardLayoutClient user={mockUser}>
        {children}
      </DashboardLayoutClient>
    </div>
  );
}
