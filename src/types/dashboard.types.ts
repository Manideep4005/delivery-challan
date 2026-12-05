export interface DashboardSummary {
  totals: {
    challans: number;
    tankers: number;
    trips: number;
    quantity: number;
  };

  recentChallans: {
    id: string;
    dcNumber: string;
    challanDate: string;
    customerName: string;
    trips: number;
    quantity: number;
  }[];
}
