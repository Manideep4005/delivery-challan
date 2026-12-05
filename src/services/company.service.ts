import { api } from "./api";
import type { CompanySettings } from "../types/challan.types";

export const companyService = {
  async getSettings(): Promise<CompanySettings> {
    return api.get<CompanySettings>("/settings/company");
  },

  async updateSettings(data: CompanySettings): Promise<CompanySettings> {
    return api.put<CompanySettings>("/settings/company", data);
  },
};
