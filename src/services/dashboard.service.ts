import { api } from "./api";
import type { DashboardSummary } from "../types/dashboard.types";

export const dashboardService = {
  async getSummary(): Promise<DashboardSummary> {
    return api.get<DashboardSummary>("/dashboard/summary");
  },
};
