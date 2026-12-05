export interface DeliveryEntry {
  id?: string;
  trips: number;
  location: string;
  deliveryDate: string;
  voucherNumbers: string;
}

export interface Tanker {
  id?: string;
  tankerNumber: string;
  capacityKL: number;
  item: string;
  entries: DeliveryEntry[];
}

export interface ChallanFormData {
  dcNumber: string;
  challanDate: string;
  customerName: string;
  customerAddress: string;
  gstNumber: string;
  tankers: Tanker[];
}

export interface Challan extends ChallanFormData {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ChallanListResponse {
  challans: Challan[];
  pagination: Pagination;
}

export interface ChallanFilters {
  page: number;
  limit: number;
  search?: string;
  fromDate?: string;
  toDate?: string;
}

export interface ChallanTotals {
  tankers: number;
  trips: number;
  quantity: number;
}

export interface CompanySettings {
  id?: string;
  companyName: string;
  operatingAs: string;
  logoUrl: string;
  certifications: string;
  registeredOffice: string;
  cin: string;
  udyam: string;
  startupIndia: string;
  updatedAt?: string;
}
