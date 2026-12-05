import { useEffect, useRef, useState } from "react";
import {
  Plus,
  Trash2,
  Truck,
  Droplets,
  Route,
  ArrowDown,
  ChevronDown,
  ChevronUp,
  ListChecks,
} from "lucide-react";

import type { Tanker } from "../../types/challan.types";
import {
  calculateTankerTotals,
  formatQuantity,
} from "../../utils/calculations";

import Button from "../common/Button";
import DeliveryEntryCard from "./DeliveryEntryCard";

interface TankerCardProps {
  tanker: Tanker;
  index: number;
  onChange: (updated: Tanker) => void;
  onRemove: () => void;
  canRemove: boolean;
}

function createEntry() {
  const now = new Date();
  const date = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");

  return {
    trips: 1,
    location: "",
    deliveryDate: date,
    voucherNumbers: "",
  };
}

export default function TankerCard({
  tanker,
  index,
  onChange,
  onRemove,
  canRemove,
}: TankerCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const totals = calculateTankerTotals(tanker);

  const entriesContainerRef = useRef<HTMLDivElement>(null);
  const shouldFocusNewEntry = useRef(false);

  // Scroll to and focus the newly added delivery entry.
  useEffect(() => {
    if (!shouldFocusNewEntry.current) return;

    shouldFocusNewEntry.current = false;

    const container = entriesContainerRef.current;
    if (!container) return;

    const newEntry = container.lastElementChild as HTMLElement | null;
    if (!newEntry) return;

    newEntry.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });

    const locationInput = newEntry.querySelector<HTMLInputElement>(
      '[data-entry-focus="true"]',
    );

    locationInput?.focus({ preventScroll: true });
  }, [tanker.entries.length]);

  function updateTanker(field: keyof Tanker, value: string | number) {
    onChange({ ...tanker, [field]: value });
  }

  function updateEntry(
    entryIndex: number,
    field: string,
    value: string | number,
  ) {
    const entries = tanker.entries.map((entry, currentIndex) =>
      currentIndex === entryIndex ? { ...entry, [field]: value } : entry,
    );

    onChange({ ...tanker, entries });
  }

  function addEntry() {
    setIsExpanded(true);
    shouldFocusNewEntry.current = true;

    onChange({
      ...tanker,
      entries: [...tanker.entries, createEntry()],
    });
  }

  function removeEntry(entryIndex: number) {
    onChange({
      ...tanker,
      entries: tanker.entries.filter(
        (_, currentIndex) => currentIndex !== entryIndex,
      ),
    });
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      {/* Tanker header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
            <Truck size={20} />
          </div>

          <div className="min-w-0">
            <h3 className="font-bold text-slate-900">
              Tanker {String(index + 1).padStart(2, "0")}
            </h3>

            <p className="mt-0.5 text-xs text-slate-400">
              {tanker.tankerNumber || "New tanker"} ·{" "}
              {formatQuantity(Number(tanker.capacityKL) || 0)} KL
            </p>
          </div>

          {!isExpanded && (
            <span className="ml-1 hidden rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-700 sm:inline-flex">
              COLLAPSED
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsExpanded((previous) => !previous)}
            aria-expanded={isExpanded}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
          >
            {isExpanded ? (
              <>
                <ChevronUp size={15} />
                Collapse
              </>
            ) : (
              <>
                <ChevronDown size={15} />
                Expand
              </>
            )}
          </button>

          {canRemove && (
            <button
              type="button"
              onClick={onRemove}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-50"
            >
              <Trash2 size={14} />
              Remove tanker
            </button>
          )}
        </div>
      </div>

      {/* Compact summary when collapsed */}
      {!isExpanded && (
        <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-4 sm:px-6">
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Entries
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-lg font-bold text-slate-900">
              <ListChecks size={15} className="text-slate-400" />
              {tanker.entries.length}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Capacity
            </p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {formatQuantity(Number(tanker.capacityKL) || 0)} KL
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Total Trips
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-lg font-bold text-slate-900">
              <Route size={14} className="text-slate-400" />
              {totals.trips}
            </p>
          </div>

          <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-500">
              Total Quantity
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-lg font-bold text-blue-700">
              <Droplets size={15} />
              {formatQuantity(totals.quantity)} KL
            </p>
          </div>
        </div>
      )}

      {/* Expanded tanker content */}
      {isExpanded && (
        <div className="space-y-6 p-5 sm:p-6">
          {/* Tanker information */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="text-xs font-semibold text-slate-600">
                Tanker Number <span className="text-red-500">*</span>
              </label>

              <input
                value={tanker.tankerNumber}
                onChange={(event) =>
                  updateTanker("tankerNumber", event.target.value.toUpperCase())
                }
                placeholder="e.g. TS12UE0805"
                className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm uppercase outline-none focus:border-blue-400 focus:ring-3 focus:ring-blue-100"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600">
                Capacity (KL) <span className="text-red-500">*</span>
              </label>

              <input
                type="number"
                min="0.01"
                step="0.01"
                value={tanker.capacityKL}
                onChange={(event) =>
                  updateTanker("capacityKL", Number(event.target.value))
                }
                className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-blue-400 focus:ring-3 focus:ring-blue-100"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600">
                Item / Material
              </label>

              <input
                value={tanker.item}
                onChange={(event) => updateTanker("item", event.target.value)}
                placeholder="STP"
                className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-blue-400 focus:ring-3 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* Live tanker totals */}
          <div className="grid grid-cols-3 gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Entries
              </p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {tanker.entries.length}
              </p>
            </div>

            <div>
              <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <Route size={12} /> Trips
              </p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {totals.trips}
              </p>
            </div>

            <div>
              <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <Droplets size={12} /> Quantity
              </p>
              <p className="mt-1 text-lg font-bold text-blue-700">
                {formatQuantity(totals.quantity)} KL
              </p>
            </div>
          </div>

          {/* Delivery entries */}
          <div>
            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h4 className="text-sm font-bold text-slate-800">
                  Delivery entries
                </h4>
                <p className="mt-1 text-xs text-slate-400">
                  Add each delivery location, date and trip count.
                </p>
              </div>

              <Button
                size="sm"
                variant="outline"
                icon={<Plus size={15} />}
                onClick={addEntry}
              >
                Add entry
              </Button>
            </div>

            <div ref={entriesContainerRef} className="space-y-3">
              {tanker.entries.map((entry, entryIndex) => (
                <DeliveryEntryCard
                  key={entry.id ?? entryIndex}
                  entry={entry}
                  index={entryIndex}
                  onChange={(field, value) =>
                    updateEntry(entryIndex, field, value)
                  }
                  onRemove={() => removeEntry(entryIndex)}
                  canRemove={tanker.entries.length > 1}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={addEntry}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-blue-200 bg-blue-50/40 px-4 py-4 text-sm font-semibold text-blue-700 transition hover:border-blue-400 hover:bg-blue-50"
            >
              <Plus size={18} />
              Add Another Delivery Entry
              <ArrowDown size={15} className="ml-1 opacity-60" />
            </button>

            <p className="mt-2 text-center text-[11px] text-slate-400">
              The new entry will be brought into view automatically.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
