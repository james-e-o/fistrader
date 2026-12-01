// src/components/dashboard/DashboardContext.js
// Lives in its own file so Topbar and the layout can both import it without a circular import.
"use client";

import { createContext, useContext } from "react";

const DashboardContext = createContext(null);

export const DashboardProvider = DashboardContext.Provider;

// Use inside any dashboard component: const { profile } = useDashboard();
export function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) throw new Error("useDashboard must be used within the dashboard layout");
  return context;
}