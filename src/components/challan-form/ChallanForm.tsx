import { Plus, FileText, CalendarDays, ArrowLeft, Save } from "lucide-react";
import type { ChallanFormData, Tanker } from "../../types/challan.types";
import { getTodayDate } from "../../utils/date";

import Button from "../common/Button";
import CustomerInformation from "./CustomerInformation";
import TankerCard from "./TankerCard";
import ChallanSummary from "./ChallanSummary";
import React, { useEffect, useState } from "react";

interface ChallanFormProps {
  initialData: ChallanFormData;
  mode: "create" | "edit";
  loading?: boolean;
  onSubmit: (data: ChallanFormData) => void;
  onCancel: () => void;
}

function createNewEntry() {
  return {
    trips: 1,
    location: "",
    deliveryDate: getTodayDate(),
    voucherNumbers: "",
  };
}

function createNewTanker(): Tanker {
  return {
    tankerNumber: "",
    capacityKL: 35,
    item: "STP",
    entries: [createNewEntry()],
  };
}

export default function ChallanForm({
  initialData,
  mode,
  loading = false,
  onSubmit,
  onCancel,
}: ChallanFormProps) {
  const [validationError, setValidationError] = React.useState("");

  const [data, setData] = useState<ChallanFormData>(initialData);

  useEffect(() => {
    setData(initialData);
  }, [initialData]);

  function updateField(field: keyof ChallanFormData, value: string) {
    setData((current) => ({ ...current, [field]: value }));
  }

  function updateTanker(index: number, updated: Tanker) {
    setData((current) => ({
      ...current,
      tankers: current.tankers.map((tanker, currentIndex) =>
        currentIndex === index ? updated : tanker,
      ),
    }));
  }

  function addTanker() {
    setData((current) => ({
      ...current,
      tankers: [...current.tankers, createNewTanker()],
    }));
  }

  function removeTanker(index: number) {
    setData((current) => ({
      ...current,
      tankers: current.tankers.filter(
        (_, currentIndex) => currentIndex !== index,
      ),
    }));
  }

  function validate(): string {
    if (!data.dcNumber.trim()) return "Please enter a DC number.";
    if (!data.challanDate) return "Please select a challan date.";
    if (!data.customerName.trim()) return "Please enter the customer name.";
    if (!data.customerAddress.trim())
      return "Please enter the customer address.";
    if (data.tankers.length === 0) return "Add at least one tanker.";

    for (let i = 0; i < data.tankers.length; i++) {
      const tanker = data.tankers[i];

      if (!tanker.tankerNumber.trim()) {
        return `Enter the tanker number for Tanker ${i + 1}.`;
      }

      if (
        !Number.isFinite(Number(tanker.capacityKL)) ||
        Number(tanker.capacityKL) <= 0
      ) {
        return `Enter a valid capacity for Tanker ${i + 1}.`;
      }

      if (!tanker.entries.length) {
        return `Add at least one delivery entry for Tanker ${i + 1}.`;
      }

      for (let j = 0; j < tanker.entries.length; j++) {
        const entry = tanker.entries[j];

        if (
          !Number.isInteger(Number(entry.trips)) ||
          Number(entry.trips) <= 0
        ) {
          return `Enter a valid trip count for Tanker ${i + 1}, entry ${j + 1}.`;
        }

        if (!entry.location.trim()) {
          return `Enter a delivery location for Tanker ${i + 1}, entry ${j + 1}.`;
        }

        if (!entry.deliveryDate) {
          return `Select a delivery date for Tanker ${i + 1}, entry ${j + 1}.`;
        }
      }
    }

    return "";
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const message = validate();
    if (message) {
      setValidationError(message);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setValidationError("");
    onSubmit({
      ...data,
      dcNumber: data.dcNumber.trim(),
      customerName: data.customerName.trim(),
      customerAddress: data.customerAddress.trim(),
      gstNumber: data.gstNumber.trim(),
      tankers: data.tankers.map((tanker) => ({
        ...tanker,
        tankerNumber: tanker.tankerNumber.trim().toUpperCase(),
        item: tanker.item.trim() || "STP",
        entries: tanker.entries.map((entry) => ({
          ...entry,
          location: entry.location.trim(),
          voucherNumbers: entry.voucherNumbers.trim(),
          trips: Number(entry.trips),
        })),
      })),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-500 transition hover:bg-slate-50"
            aria-label="Go back"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              {mode === "create"
                ? "Create delivery challan"
                : "Edit delivery challan"}
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              {mode === "create"
                ? "Enter document details, customer and delivery information."
                : "Update the challan and its delivery entries."}
            </p>
          </div>
        </div>
      </div>

      {validationError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {validationError}
        </div>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
            <FileText size={19} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">Challan information</h2>
            <p className="mt-1 text-xs text-slate-400">
              Document number and issue date
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6">
          <div>
            <label className="text-xs font-semibold text-slate-600">
              DC Number <span className="text-red-500">*</span>
            </label>
            <input
              value={data.dcNumber}
              onChange={(event) => updateField("dcNumber", event.target.value)}
              placeholder="Enter delivery challan number"
              className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-blue-400 focus:ring-3 focus:ring-blue-100"
              required
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
              <CalendarDays size={14} />
              Challan Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={data.challanDate}
              onChange={(event) =>
                updateField("challanDate", event.target.value)
              }
              className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-blue-400 focus:ring-3 focus:ring-blue-100"
              required
            />
          </div>
        </div>
      </section>

      <CustomerInformation data={data} onChange={updateField} />

      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Tanker information
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Add every vehicle and its delivery entries.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            icon={<Plus size={16} />}
            onClick={addTanker}
          >
            Add tanker
          </Button>
        </div>

        {data.tankers.map((tanker, index) => (
          <TankerCard
            key={tanker.id ?? index}
            tanker={tanker}
            index={index}
            onChange={(updated) => updateTanker(index, updated)}
            onRemove={() => removeTanker(index)}
            canRemove={data.tankers.length > 1}
          />
        ))}
      </section>

      <ChallanSummary data={data} />

      <div className="sticky bottom-0 z-20 -mx-4 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-xl sm:-mx-5 sm:px-5 lg:-mx-6 lg:px-6">
        {" "}
        <div className="mx-auto flex max-w-[1600px] flex-col-reverse justify-between gap-3 sm:flex-row sm:items-center">
          <p className="hidden text-xs text-slate-400 sm:block">
            Review the totals before saving your challan.
          </p>
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" loading={loading} icon={<Save size={16} />}>
              {mode === "create" ? "Save Challan" : "Update Challan"}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
