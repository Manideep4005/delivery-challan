import { CalendarDays, MapPin, ReceiptText, Trash2 } from "lucide-react";
import type { DeliveryEntry } from "../../types/challan.types";

interface DeliveryEntryCardProps {
  entry: DeliveryEntry;
  index: number;
  onChange: (field: keyof DeliveryEntry, value: string | number) => void;
  onRemove: () => void;
  canRemove: boolean;
}

const inputClass =
  "mt-2 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-3 focus:ring-blue-100";

export default function DeliveryEntryCard({
  entry,
  index,
  onChange,
  onRemove,
  canRemove,
}: DeliveryEntryCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-100 text-[11px] font-bold text-blue-700">
            {index + 1}
          </span>

          <span className="text-xs font-bold text-slate-700">
            Delivery entry
          </span>
        </div>

        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            title="Remove delivery entry"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 size={15} />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div>
          <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
            <ReceiptText size={13} /> Number of Trips *
          </label>

          <input
            type="number"
            min="1"
            step="1"
            value={entry.trips}
            onChange={(event) =>
              onChange("trips", Math.max(0, Number(event.target.value)))
            }
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
            <MapPin size={13} /> Delivery Location *
          </label>

          <input
            data-entry-focus="true"
            value={entry.location}
            onChange={(event) => onChange("location", event.target.value)}
            placeholder="Enter location"
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
            <CalendarDays size={13} /> Delivery Date *
          </label>

          <input
            type="date"
            value={entry.deliveryDate}
            onChange={(event) => onChange("deliveryDate", event.target.value)}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className="text-[11px] font-semibold text-slate-500">
            Voucher Number(s)
          </label>

          <input
            value={entry.voucherNumbers}
            onChange={(event) => onChange("voucherNumbers", event.target.value)}
            placeholder="Optional"
            className={inputClass}
          />
        </div>
      </div>
    </div>
  );
}
