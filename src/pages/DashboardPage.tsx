import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText,
  Plus,
  Truck,
  Route,
  Droplets,
  ArrowRight,
  CalendarDays,
} from "lucide-react";

import { dashboardService } from "../services/dashboard.service";
import type { DashboardSummary } from "../types/dashboard.types";
import { formatQuantity } from "../utils/calculations";
import { formatDate } from "../utils/date";

import Button from "../components/common/Button";
import StatCard from "../components/common/StatCard";
import LoadingState from "../components/common/LoadingState";
import EmptyState from "../components/common/EmptyState";

export default function DashboardPage() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const response = await dashboardService.getSummary();

        if (active) {
          setDashboard(response);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load dashboard",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <LoadingState fullPage message="Loading dashboard..." />;
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
        <p className="font-semibold text-red-700">Dashboard could not load</p>

        <p className="mt-1 text-sm text-red-600">{error}</p>

        <Button className="mt-4" onClick={() => window.location.reload()}>
          Try again
        </Button>
      </div>
    );
  }

  const totals = dashboard?.totals ?? {
    challans: 0,
    tankers: 0,
    trips: 0,
    quantity: 0,
  };

  const recentChallans = dashboard?.recentChallans ?? [];

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-blue-950 p-6 text-white shadow-lg shadow-slate-900/10 sm:flex-row sm:items-center sm:p-8">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-blue-100">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            DELIVERY OPERATIONS
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Manage your deliveries.
          </h1>

          <p className="mt-2 max-w-lg text-sm leading-6 text-slate-300">
            Create delivery challans, manage tanker entries and keep your
            delivery records organized.
          </p>
        </div>

        <Button
          size="lg"
          className="shrink-0 bg-blue text-slate-900 shadow-none hover:bg-blue-50"
          icon={<Plus size={17} />}
          onClick={() => navigate("/challans/new")}
        >
          Create Challan
        </Button>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Operations overview
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Summary of your recorded delivery activity
            </p>
          </div>

          <span className="text-xs font-medium text-slate-400">
            All records
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total Challans"
            value={totals.challans.toLocaleString("en-IN")}
            description="Recorded delivery documents"
            icon={<FileText size={21} />}
          />

          <StatCard
            label="Total Tankers"
            value={totals.tankers.toLocaleString("en-IN")}
            description="Across all challans"
            icon={<Truck size={21} />}
            iconClassName="bg-violet-50 text-violet-600"
          />

          <StatCard
            label="Total Trips"
            value={totals.trips.toLocaleString("en-IN")}
            description="Recorded delivery trips"
            icon={<Route size={21} />}
            iconClassName="bg-amber-50 text-amber-600"
          />

          <StatCard
            label="Total Quantity"
            value={`${formatQuantity(totals.quantity)} KL`}
            description="Calculated using tanker capacities"
            icon={<Droplets size={21} />}
            iconClassName="bg-emerald-50 text-emerald-600"
          />
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="font-bold text-slate-900">Recent challans</h2>

            <p className="mt-1 text-xs text-slate-400">
              Your latest delivery challan records
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            icon={<ArrowRight size={15} />}
            onClick={() => navigate("/challans")}
          >
            View all challans
          </Button>
        </div>

        {recentChallans.length === 0 ? (
          <EmptyState
            icon={<FileText size={25} />}
            title="No challans created yet"
            description="Create your first delivery challan to start tracking tanker trips and delivered quantities."
            action={
              <Button
                icon={<Plus size={16} />}
                onClick={() => navigate("/challans/new")}
              >
                Create your first challan
              </Button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left">
              <thead className="bg-slate-50/80">
                <tr className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-3.5">DC Number</th>
                  <th className="px-6 py-3.5">Customer</th>
                  <th className="px-6 py-3.5">Date</th>
                  <th className="px-6 py-3.5 text-right">Trips</th>
                  <th className="px-6 py-3.5 text-right">Quantity</th>
                  <th className="px-6 py-3.5 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {recentChallans.map((challan) => (
                  <tr
                    key={challan.id}
                    className="transition hover:bg-slate-50/70"
                  >
                    <td className="px-6 py-4">
                      <span className="font-semibold text-blue-700">
                        {challan.dcNumber}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span className="block max-w-[220px] truncate text-sm font-medium text-slate-800">
                        {challan.customerName}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-500">
                      <span className="inline-flex items-center gap-2">
                        <CalendarDays size={14} />
                        {formatDate(challan.challanDate)}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right text-sm text-slate-600">
                      {challan.trips}
                    </td>

                    <td className="px-6 py-4 text-right text-sm font-semibold text-slate-800">
                      {formatQuantity(challan.quantity)} KL
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => navigate(`/challans/${challan.id}`)}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                      >
                        View details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
