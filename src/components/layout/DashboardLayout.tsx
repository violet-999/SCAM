import React, { ReactNode } from 'react';

interface DashboardLayoutProps {
  children: ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen p-4 md:p-8 flex justify-center bg-app-bg">
      <div className="w-full max-w-[1400px] bg-app-card rounded-4xl shadow-soft p-6 md:p-10 min-h-[90vh]">
        {children}
      </div>
    </div>
  );
};

// Adding a default export as a safety net
export default DashboardLayout;