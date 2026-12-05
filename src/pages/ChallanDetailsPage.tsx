import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Copy,
  Download,
  FileText,
  MapPin,
  Pencil,
  Printer,
  ReceiptText,
  Truck,
  UserRound,
  Droplets,
  Route,
} from "lucide-react";

import { challanService } from "../services/challan.service";
import type { Challan } from "../types/challan.types";
import {
  calculateChallanTotals,
  calculateTankerTotals,
  formatQuantity,
} from "../utils/calculations";
import { formatDate } from "../utils/date";

import Button from "../components/common/Button";
import LoadingState from "../components/common/LoadingState";
import ChallanSummaryView from "../components/challan-document/ChallanSummaryView";

export default function ChallanDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [challan, setChallan] = useState<Challan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [duplicating, setDuplicating] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      if (!id) return;

      try {
        setLoading(true);
        setError("");

        const result = await challanService.getById(id);
        if (active) setChallan(result);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load challan",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [id]);

  async function handleDuplicate() {
    if (!challan) return;

    const dcNumber = window.prompt(
      "Enter a new DC number for the duplicate:",
      `${challan.dcNumber}-COPY`,
    );

    if (!dcNumber?.trim()) return;

    try {
      setDuplicating(true);
      const created = await challanService.duplicate(
        challan.id,
        dcNumber.trim(),
      );
      navigate(`/challans/${created.id}/edit`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to duplicate challan",
      );
    } finally {
      setDuplicating(false);
    }
  }

  if (loading) {
    return <LoadingState fullPage message="Loading challan details..." />;
  }

  if (error || !challan) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white p-6">
        <h2 className="font-bold text-slate-900">Unable to open challan</h2>
        <p className="mt-2 text-sm text-red-600">
          {error || "The requested challan could not be found."}
        </p>
        <Button
          className="mt-5"
          variant="outline"
          icon={<ArrowLeft size={16} />}
          onClick={() => navigate("/challans")}
        >
          Back to challans
        </Button>
      </div>
    );
  }

  const totals = calculateChallanTotals(challan);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/challans")}
            className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-500 hover:bg-slate-50"
            aria-label="Back to challans"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">
                DC {challan.dcNumber}
              </h1>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                Saved
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Delivery challan details and delivery breakdown
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={() => navigate(`/challans/${challan.id}/print`)}
          >
            <Printer size={16} />
            Print / Export
          </Button>
          <Button
            variant="outline"
            loading={duplicating}
            icon={<Copy size={15} />}
            onClick={handleDuplicate}
          >
            Duplicate
          </Button>
          <Button
            icon={<Pencil size={15} />}
            onClick={() => navigate(`/challans/${challan.id}/edit`)}
          >
            Edit Challan
          </Button>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col justify-between gap-5 border-b border-slate-100 pb-6 sm:flex-row">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-600">
              Delivery document
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
              DELIVERY CHALLAN
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Document reference: {challan.dcNumber}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 px-5 py-4 sm:min-w-48">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Challan date
            </p>
            <p className="mt-2 flex items-center gap-2 text-sm font-bold text-slate-800">
              <CalendarDays size={16} className="text-blue-600" />
              {formatDate(challan.challanDate)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 py-6 sm:grid-cols-2">
          <div>
            <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              <UserRound size={14} /> Customer details
            </p>
            <h3 className="text-base font-bold text-slate-900">
              {challan.customerName}
            </h3>
            <p className="mt-2 flex items-start gap-2 whitespace-pre-line text-sm leading-6 text-slate-500">
              <MapPin size={15} className="mt-1 shrink-0 text-slate-400" />
              {challan.customerAddress}
            </p>
            {challan.gstNumber && (
              <p className="mt-3 text-xs text-slate-500">
                <span className="font-semibold text-slate-700">GSTIN:</span>{" "}
                {challan.gstNumber}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              Delivery overview
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-400">Tankers</p>
                <p className="mt-1 text-xl font-bold text-slate-900">
                  {totals.tankers}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Total trips</p>
                <p className="mt-1 text-xl font-bold text-slate-900">
                  {totals.trips}
                </p>
              </div>
              <div className="col-span-2 border-t border-slate-200 pt-3">
                <p className="text-xs text-slate-400">
                  Total delivered quantity
                </p>
                <p className="mt-1 text-2xl font-extrabold text-blue-700">
                  {formatQuantity(totals.quantity)} KL
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900">Tanker breakdown</h3>
              <p className="mt-1 text-xs text-slate-400">
                Delivery details grouped by vehicle
              </p>
            </div>
            <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
              {totals.tankers} vehicles
            </span>
          </div>

          <div className="space-y-5">
            {challan.tankers.map((tanker, index) => {
              const tankerTotals = calculateTankerTotals(tanker);

              return (
                <div
                  key={tanker.id ?? index}
                  className="overflow-hidden rounded-xl border border-slate-200"
                >
                  <div className="flex flex-col justify-between gap-3 bg-slate-50 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-white p-2.5 text-blue-600 shadow-sm">
                        <Truck size={19} />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900">
                          {tanker.tankerNumber}
                        </h4>
                        <p className="mt-1 text-xs text-slate-400">
                          {tanker.item || "STP"} · Capacity{" "}
                          {formatQuantity(Number(tanker.capacityKL))} KL
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-5 sm:gap-7">
                      <div>
                        <p className="text-[10px] text-slate-400">Trips</p>
                        <p className="mt-1 font-bold text-slate-800">
                          {tankerTotals.trips}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400">Quantity</p>
                        <p className="mt-1 font-bold text-blue-700">
                          {formatQuantity(tankerTotals.quantity)} KL
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[620px] text-left">
                      <thead className="bg-white">
                        <tr className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          <th className="px-5 py-3">#</th>
                          <th className="px-5 py-3">Delivery location</th>
                          <th className="px-5 py-3">Delivery date</th>
                          <th className="px-5 py-3">Voucher number(s)</th>
                          <th className="px-5 py-3 text-right">Trips</th>
                          <th className="px-5 py-3 text-right">Quantity</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {tanker.entries.map((entry, entryIndex) => (
                          <tr key={entry.id ?? entryIndex}>
                            <td className="px-5 py-3 text-xs text-slate-400">
                              {entryIndex + 1}
                            </td>
                            <td className="px-5 py-3 text-sm font-medium text-slate-700">
                              {entry.location}
                            </td>
                            <td className="px-5 py-3 text-sm text-slate-500">
                              {formatDate(entry.deliveryDate)}
                            </td>
                            <td className="px-5 py-3 text-sm text-slate-500">
                              {entry.voucherNumbers || "—"}
                            </td>
                            <td className="px-5 py-3 text-right text-sm text-slate-700">
                              {entry.trips}
                            </td>
                            <td className="px-5 py-3 text-right text-sm font-semibold text-slate-800">
                              {formatQuantity(
                                Number(entry.trips) * Number(tanker.capacityKL),
                              )}{" "}
                              KL
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <ChallanSummaryView challan={challan} />

        <div className="mt-8 grid grid-cols-2 gap-6 border-t border-slate-200 pt-8 sm:grid-cols-4">
          {["Prepared By", "Checked By", "Verified By", "Approved By"].map(
            (label) => (
              <div key={label} className="pt-12 text-center">
                <div className="border-t border-slate-300 pt-2 text-xs font-semibold text-slate-600">
                  {label}
                </div>
              </div>
            ),
          )}
        </div>
      </section>

      <p className="text-center text-xs text-slate-400">
        Delivery Challan · DC {challan.dcNumber}
      </p>

      <style>{`
        @media print {
          body { background: white !important; }
          header, footer, aside, button { display: none !important; }
          main { padding: 0 !important; max-width: none !important; }
          section { box-shadow: none !important; }
          .rounded-2xl, .rounded-xl { break-inside: avoid; }
          @page { size: A4; margin: 12mm; }
        }
      `}</style>
    </div>
  );
}
