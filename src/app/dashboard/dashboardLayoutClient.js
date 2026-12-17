// src/app/dashboard/dashboardLayoutClient.js  (Client Component)
"use client";

import { useMemo, useState } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import Topbar from "@/components/dashboard/Topbar";
import { DashboardProvider } from "@/components/dashboard/DashboardContext";
import { AccountDataProvider } from "@/components/context/AccountContext";

export default function DashboardLayoutClient({ profile, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const value = useMemo(() => ({ profile }), [profile]);

  return (
    <DashboardProvider value={value}>
      <AccountDataProvider>
        <div className="min-h-screen">
          <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          <div className="ml-63 min-h-screen max-[860px]:ml-0">
            <Topbar onMenuClick={() => setSidebarOpen(true)} />
            <div className="mx-auto w-full max-w-400 px-8.5 pt-7 pb-15 max-[700px]:px-4.25 max-[700px]:pt-5.75 max-[700px]:pb-11.25">
              {!profile.username && (
                <div className="mb-6 rounded-[11px] border border-[rgba(251,191,36,.3)] bg-[rgba(251,191,36,.08)] px-3.5 py-3 text-[13px] text-[#fbbf24]" role="status">
                  Choose a username to finish setting up your account.
                </div>
              )}
              {children}
            </div>
          </div>
        </div>
      </AccountDataProvider>
    </DashboardProvider>
  );
}