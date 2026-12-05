import type {
  ChallanFormData,
  ChallanTotals,
  Tanker,
} from "../types/challan.types";

export function calculateTankerTotals(tanker: Tanker) {
  const trips = tanker.entries.reduce(
    (total, entry) => total + (Number(entry.trips) || 0),
    0,
  );

  const capacity = Number(tanker.capacityKL) || 0;

  return {
    trips,
    quantity: trips * capacity,
  };
}

export function calculateChallanTotals(
  challan: ChallanFormData,
): ChallanTotals {
  return challan.tankers.reduce(
    (totals, tanker) => {
      const tankerTotals = calculateTankerTotals(tanker);

      return {
        tankers: totals.tankers + 1,
        trips: totals.trips + tankerTotals.trips,
        quantity: totals.quantity + tankerTotals.quantity,
      };
    },
    {
      tankers: 0,
      trips: 0,
      quantity: 0,
    },
  );
}

export function formatQuantity(value: number): string {
  return value.toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });
}
