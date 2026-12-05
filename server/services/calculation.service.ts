export interface TankerCalculationInput {
  tankerNumber: string;
  capacityKL: number;
  entries: {
    trips: number;
  }[];
}

export function calculateTankerSummary(tanker: TankerCalculationInput) {
  const totalTrips = tanker.entries.reduce(
    (sum, entry) => sum + entry.trips,
    0,
  );

  return {
    tankerNumber: tanker.tankerNumber,
    capacityKL: tanker.capacityKL,
    totalTrips,
    totalQuantityKL: totalTrips * tanker.capacityKL,
  };
}

export function calculateChallanSummary(tankers: TankerCalculationInput[]) {
  const tankerSummaries = tankers.map(calculateTankerSummary);

  return {
    totalTankers: tankerSummaries.length,
    totalTrips: tankerSummaries.reduce((sum, item) => sum + item.totalTrips, 0),
    totalQuantityKL: tankerSummaries.reduce(
      (sum, item) => sum + item.totalQuantityKL,
      0,
    ),
    tankerSummaries,
  };
}
