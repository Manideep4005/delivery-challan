import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Search,
  FileText,
  Eye,
  Pencil,
  Trash2,
  Copy,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";

import { challanService } from "../services/challan.service";
import type { Challan, Pagination } from "../types/challan.types";
import { calculateChallanTotals, formatQuantity } from "../utils/calculations";
import { formatDate } from "../utils/date";

import Button from "../components/common/Button";
import LoadingState from "../components/common/LoadingState";
import EmptyState from "../components/common/EmptyState";
import ConfirmDialog from "../components/common/ConfirmDialog";

const PAGE_SIZE = 10;

export default function ChallanListPage() {
  const navigate = useNavigate();

  const [challans, setChallans] = useState<Challan[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });

  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [deleteTarget, setDeleteTarget] = useState<Challan | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [duplicateTarget, setDuplicateTarget] = useState<Challan | null>(null);
  const [duplicateNumber, setDuplicateNumber] = useState("");
  const [duplicateLoading, setDuplicateLoading] = useState(false);

  const loadChallans = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await challanService.getAll({
        page: pagination.page,
        limit: PAGE_SIZE,
        search: search.trim() || undefined,
        fromDate: fromDate || undefined,
        toDate: toDate || undefined,
      });

      setChallans(response.challans ?? []);
      setPagination((current) => ({
        ...current,
        ...(response.pagination ?? {}),
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load challans");
    } finally {
      setLoading(false);
    }
  }, [pagination.page, search, fromDate, toDate]);

  useEffect(() => {
    loadChallans();
  }, [loadChallans, refreshKey]);

  function updateSearch(value: string) {
    setSearch(value);
    setPagination((current) => ({ ...current, page: 1 }));
  }

  async function handleDelete() {
    if (!deleteTarget) return;

    try {
      setDeleteLoading(true);
      await challanService.delete(deleteTarget.id);
      setDeleteTarget(null);
      setRefreshKey((value) => value + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete challan");
    } finally {
      setDeleteLoading(false);
    }
  }

  async function handleDuplicate() {
    if (!duplicateTarget || !duplicateNumber.trim()) return;

    try {
      setDuplicateLoading(true);
      const created = await challanService.duplicate(
        duplicateTarget.id,
        duplicateNumber.trim(),
      );
      setDuplicateTarget(null);
      navigate(`/challans/${created.id}/edit`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to duplicate challan",
      );
    } finally {
      setDuplicateLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            All delivery challans
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Search, review and manage your delivery records.
          </p>
        </div>

        <Button
          icon={<Plus size={17} />}
          onClick={() => navigate("/challans/new")}
        >
          Create Challan
        </Button>
      </div>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_180px_180px_auto]">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => updateSearch(event.target.value)}
              placeholder="Search DC number or customer..."
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-3 focus:ring-blue-100"
            />
          </div>

          <input
            type="date"
            value={fromDate}
            onChange={(event) => {
              setFromDate(event.target.value);
              setPagination((current) => ({ ...current, page: 1 }));
            }}
            aria-label="From date"
            className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-600 outline-none focus:border-blue-400 focus:ring-3 focus:ring-blue-100"
          />

          <input
            type="date"
            value={toDate}
            onChange={(event) => {
              setToDate(event.target.value);
              setPagination((current) => ({ ...current, page: 1 }));
            }}
            aria-label="To date"
            className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-600 outline-none focus:border-blue-400 focus:ring-3 focus:ring-blue-100"
          />

          <Button
            variant="outline"
            icon={<RefreshCw size={15} />}
            onClick={() => {
              setSearch("");
              setFromDate("");
              setToDate("");
              setPagination((current) => ({ ...current, page: 1 }));
              setRefreshKey((value) => value + 1);
            }}
          >
            Reset
          </Button>
        </div>
      </section>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            className="font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-bold text-slate-900">Challan register</h2>
            <p className="mt-1 text-xs text-slate-400">
              {pagination.total.toLocaleString("en-IN")} records found
            </p>
          </div>
          <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
            Page {pagination.page} of {Math.max(pagination.totalPages, 1)}
          </span>
        </div>

        {loading ? (
          <LoadingState message="Loading challan records..." />
        ) : challans.length === 0 ? (
          <EmptyState
            icon={<FileText size={25} />}
            title="No challans found"
            description="There are no records matching your filters. Create a challan or change your search."
            action={
              <Button
                icon={<Plus size={16} />}
                onClick={() => navigate("/challans/new")}
              >
                Create Challan
              </Button>
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead className="bg-slate-50/80">
                  <tr className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="px-5 py-4">DC Number</th>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4 text-right">Tankers</th>
                    <th className="px-5 py-4 text-right">Trips</th>
                    <th className="px-5 py-4 text-right">Quantity</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {challans.map((challan) => {
                    const totals = calculateChallanTotals(challan);

                    return (
                      <tr
                        key={challan.id}
                        className="transition hover:bg-slate-50/70"
                      >
                        <td className="px-5 py-4">
                          <span className="font-semibold text-blue-700">
                            {challan.dcNumber}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span className="block max-w-[220px] truncate text-sm font-medium text-slate-800">
                            {challan.customerName}
                          </span>
                          <span className="mt-1 block max-w-[220px] truncate text-xs text-slate-400">
                            {challan.gstNumber || "No GST number"}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-sm text-slate-500">
                          {formatDate(challan.challanDate)}
                        </td>
                        <td className="px-5 py-4 text-right text-sm text-slate-600">
                          {totals.tankers}
                        </td>
                        <td className="px-5 py-4 text-right text-sm text-slate-600">
                          {totals.trips}
                        </td>
                        <td className="px-5 py-4 text-right text-sm font-semibold text-slate-800">
                          {formatQuantity(totals.quantity)} KL
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-1">
                            <button
                              type="button"
                              title="View"
                              onClick={() =>
                                navigate(`/challans/${challan.id}`)
                              }
                              className="rounded-lg p-2 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                            >
                              <Eye size={16} />
                            </button>
                            <button
                              type="button"
                              title="Edit"
                              onClick={() =>
                                navigate(`/challans/${challan.id}/edit`)
                              }
                              className="rounded-lg p-2 text-slate-400 hover:bg-amber-50 hover:text-amber-600"
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              type="button"
                              title="Duplicate"
                              onClick={() => {
                                setDuplicateTarget(challan);
                                setDuplicateNumber(`${challan.dcNumber}-COPY`);
                              }}
                              className="rounded-lg p-2 text-slate-400 hover:bg-violet-50 hover:text-violet-600"
                            >
                              <Copy size={16} />
                            </button>
                            <button
                              type="button"
                              title="Delete"
                              onClick={() => setDeleteTarget(challan)}
                              className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4">
              <p className="text-xs text-slate-400">
                Showing {challans.length} of {pagination.total} records
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={pagination.page <= 1}
                  icon={<ChevronLeft size={15} />}
                  onClick={() =>
                    setPagination((current) => ({
                      ...current,
                      page: current.page - 1,
                    }))
                  }
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() =>
                    setPagination((current) => ({
                      ...current,
                      page: current.page + 1,
                    }))
                  }
                >
                  Next <ChevronRight size={15} />
                </Button>
              </div>
            </div>
          </>
        )}
      </section>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete this challan?"
        description={`Delivery challan ${deleteTarget?.dcNumber ?? ""} and its tanker entries will be permanently deleted. This action cannot be undone.`}
        confirmLabel="Delete Challan"
        loading={deleteLoading}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />

      {duplicateTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900">
              Duplicate challan
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Create a copy of {duplicateTarget.dcNumber}. Enter a new DC
              number.
            </p>
            <label className="mt-5 block text-xs font-semibold text-slate-600">
              New DC Number
            </label>
            <input
              value={duplicateNumber}
              onChange={(event) => setDuplicateNumber(event.target.value)}
              className="mt-2 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-blue-400 focus:ring-3 focus:ring-blue-100"
              autoFocus
            />
            <div className="mt-6 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setDuplicateTarget(null)}
              >
                Cancel
              </Button>
              <Button
                loading={duplicateLoading}
                disabled={!duplicateNumber.trim()}
                onClick={handleDuplicate}
              >
                Create Copy
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
