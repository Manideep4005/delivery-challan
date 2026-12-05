import { Truck, Route, Droplets } from "lucide-react";
import type { ChallanFormData } from "../../types/challan.types";
import {
  calculateChallanTotals,
  formatQuantity,
} from "../../utils/calculations";

interface ChallanSummaryProps {
  data: ChallanFormData;
}

export default function ChallanSummary({ data }: ChallanSummaryProps) {
  const totals = calculateChallanTotals(data);

  const cards = [
    {
      label: "Total Tankers",
      value: totals.tankers,
      icon: <Truck size={18} />,
    },
    {
      label: "Total Trips",
      value: totals.trips,
      icon: <Route size={18} />,
    },
    {
      label: "Grand Quantity",
      value: `${formatQuantity(totals.quantity)} KL`,
      icon: <Droplets size={18} />,
    },
  ];

  return (
    <section className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-white p-5 sm:p-6">
      <div className="mb-5">
        <h3 className="font-bold text-slate-900">Challan summary</h3>
        <p className="mt-1 text-xs text-slate-500">
          Automatically calculated from tanker capacities and trips.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-white bg-white/90 p-4 shadow-sm"
          >
            <div className="flex items-center gap-2 text-slate-400">
              {card.icon}
              <span className="text-xs font-semibold">{card.label}</span>
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-5 overflow-x-auto rounded-xl border border-blue-100 bg-white">
        <table className="w-full min-w-[450px] text-left text-xs">
          <thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-4 py-3">Tanker</th>
              <th className="px-4 py-3 text-right">Capacity</th>
              <th className="px-4 py-3 text-right">Trips</th>
              <th className="px-4 py-3 text-right">Quantity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.tankers.map((tanker, index) => {
              const trips = tanker.entries.reduce(
                (sum, entry) => sum + (Number(entry.trips) || 0),
                0,
              );
              const quantity = trips * (Number(tanker.capacityKL) || 0);

              return (
                <tr key={tanker.id ?? index}>
                  <td className="px-4 py-3 font-semibold text-slate-700">
                    {tanker.tankerNumber || `Tanker ${index + 1}`}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-500">
                    {tanker.capacityKL} KL
                  </td>
                  <td className="px-4 py-3 text-right text-slate-500">
                    {trips}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-800">
                    {formatQuantity(quantity)} KL
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot className="border-t border-blue-100 bg-blue-50/60">
            <tr>
              <td colSpan={2} className="px-4 py-3 font-bold text-slate-800">
                Grand Total
              </td>
              <td className="px-4 py-3 text-right font-bold text-slate-800">
                {totals.trips}
              </td>
              <td className="px-4 py-3 text-right font-bold text-blue-700">
                {formatQuantity(totals.quantity)} KL
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
