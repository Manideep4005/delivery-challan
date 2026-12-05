import type { Challan } from "../../types/challan.types";
import {
  calculateChallanTotals,
  formatQuantity,
} from "../../utils/calculations";
import { Truck, Route, Droplets } from "lucide-react";

interface Props {
  challan: Challan;
}

export default function ChallanSummaryView({ challan }: Props) {
  const totals = calculateChallanTotals(challan);

  const tankerRows = challan.tankers.map((tanker) => {
    const trips = tanker.entries.reduce(
      (total, entry) => total + Number(entry.trips || 0),
      0,
    );

    const capacity = Number(tanker.capacityKL || 0);
    const quantity = trips * capacity;

    return {
      id: tanker.id ?? tanker.tankerNumber,
      tankerNumber: tanker.tankerNumber,
      capacity,
      trips,
      quantity,
    };
  });

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      {/* Heading */}
      <div className="mb-6">
        <h2 className="text-lg font-bold text-slate-900">Challan summary</h2>
        <p className="mt-1 text-sm text-slate-500">
          Automatically calculated from tanker capacities and trips.
        </p>
      </div>

      {/* Summary cards */}
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Truck size={19} />
            <span>Total Tankers</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {totals.tankers}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Route size={19} />
            <span>Total Trips</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {totals.trips.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Droplets size={19} />
            <span>Grand Quantity</span>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {formatQuantity(totals.quantity)} KL
          </p>
        </div>
      </div>

      {/* Tanker summary table */}
      <div className="overflow-hidden rounded-xl border border-slate-200">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left">
            <thead className="bg-slate-50/80">
              <tr className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                <th className="px-5 py-4">Tanker</th>
                <th className="px-5 py-4 text-right">Capacity</th>
                <th className="px-5 py-4 text-right">Trips</th>
                <th className="px-5 py-4 text-right">Quantity</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {tankerRows.map((tanker) => (
                <tr key={tanker.id} className="bg-white">
                  <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                    {tanker.tankerNumber}
                  </td>

                  <td className="px-5 py-4 text-right text-sm text-slate-500">
                    {formatQuantity(tanker.capacity)} KL
                  </td>

                  <td className="px-5 py-4 text-right text-sm text-slate-600">
                    {tanker.trips.toLocaleString("en-IN")}
                  </td>

                  <td className="px-5 py-4 text-right text-sm font-semibold text-slate-900">
                    {formatQuantity(tanker.quantity)} KL
                  </td>
                </tr>
              ))}
            </tbody>

            <tfoot>
              <tr className="border-t border-slate-200 bg-blue-50/70">
                <td
                  colSpan={2}
                  className="px-5 py-4 text-sm font-bold text-slate-800"
                >
                  Grand Total
                </td>
                <td className="px-5 py-4 text-right text-sm font-bold text-slate-900">
                  {totals.trips.toLocaleString("en-IN")}
                </td>
                <td className="px-5 py-4 text-right text-sm font-bold text-blue-700">
                  {formatQuantity(totals.quantity)} KL
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </section>
  );
}
