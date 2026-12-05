import { api } from "./api";

import type {
  Challan,
  ChallanFormData,
  ChallanListResponse,
  ChallanFilters,
} from "../types/challan.types";

export const challanService = {
  async getAll(filters: ChallanFilters): Promise<ChallanListResponse> {
    const params = new URLSearchParams({
      page: String(filters.page),
      limit: String(filters.limit),
    });

    if (filters.search) params.set("search", filters.search);
    if (filters.fromDate) params.set("fromDate", filters.fromDate);
    if (filters.toDate) params.set("toDate", filters.toDate);

    return api.get<ChallanListResponse>(`/challans?${params.toString()}`);
  },

  async getById(id: string): Promise<Challan> {
    return api.get<Challan>(`/challans/${id}`);
  },

  async create(data: ChallanFormData): Promise<Challan> {
    return api.post<Challan>("/challans", data);
  },

  async update(id: string, data: ChallanFormData): Promise<Challan> {
    return api.put<Challan>(`/challans/${id}`, data);
  },

  async delete(id: string): Promise<void> {
    return api.delete<void>(`/challans/${id}`);
  },

  async duplicate(id: string, dcNumber: string): Promise<Challan> {
    return api.post<Challan>(`/challans/${id}/duplicate`, {
      dcNumber,
    });
  },
};
