import type { ChallanFormData } from "../../types/challan.types";

interface CustomerInformationProps {
  data: ChallanFormData;
  onChange: (field: keyof ChallanFormData, value: string) => void;
}

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-3 focus:ring-blue-100";

export default function CustomerInformation({
  data,
  onChange,
}: CustomerInformationProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
        <h2 className="font-bold text-slate-900">Customer information</h2>
        <p className="mt-1 text-xs text-slate-400">
          Enter the recipient details that will appear on the challan.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6">
        <div>
          <label className="text-xs font-semibold text-slate-600">
            Customer / Company Name <span className="text-red-500">*</span>
          </label>
          <input
            value={data.customerName}
            onChange={(event) => onChange("customerName", event.target.value)}
            placeholder="Enter customer name"
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-600">
            GST Number
          </label>
          <input
            value={data.gstNumber}
            onChange={(event) => onChange("gstNumber", event.target.value)}
            placeholder="Enter GST number"
            className={inputClass}
            maxLength={15}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="text-xs font-semibold text-slate-600">
            Customer Address <span className="text-red-500">*</span>
          </label>
          <textarea
            value={data.customerAddress}
            onChange={(event) =>
              onChange("customerAddress", event.target.value)
            }
            placeholder="Enter complete delivery/customer address"
            className={`${inputClass} min-h-[105px] resize-y`}
            required
            rows={3}
          />
        </div>
      </div>
    </section>
  );
}
