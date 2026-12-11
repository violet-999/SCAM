import React, { ReactNode } from 'react';
import { TopNav } from './TopNav';

export const DashboardLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="min-h-screen p-4 md:p-8 flex justify-center bg-app-bg">
      <div className="w-full max-w-[1400px] bg-app-card rounded-4xl shadow-soft p-6 md:p-10 min-h-[90vh]">
        <TopNav />
        {children}
      </div>
    </div>
  );
};