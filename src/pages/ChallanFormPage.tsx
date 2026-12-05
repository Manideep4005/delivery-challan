import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { challanService } from "../services/challan.service";
import type { ChallanFormData } from "../types/challan.types";
import { getTodayDate, toDateInput } from "../utils/date";
import LoadingState from "../components/common/LoadingState";
import ChallanForm from "../components/challan-form/ChallanForm";

function createEmptyForm(): ChallanFormData {
  return {
    dcNumber: "",
    challanDate: getTodayDate(),
    customerName: "",
    customerAddress: "",
    gstNumber: "",
    tankers: [
      {
        tankerNumber: "",
        capacityKL: 35,
        item: "STP",
        entries: [
          {
            trips: 1,
            location: "",
            deliveryDate: getTodayDate(),
            voucherNumbers: "",
          },
        ],
      },
    ],
  };
}

export default function ChallanFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [initialData, setInitialData] =
    useState<ChallanFormData>(createEmptyForm);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadChallan() {
      if (!id) {
        setInitialData(createEmptyForm());
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const challan = await challanService.getById(id);

        if (!active) return;

        setInitialData({
          dcNumber: challan.dcNumber,
          challanDate: toDateInput(challan.challanDate),
          customerName: challan.customerName,
          customerAddress: challan.customerAddress,
          gstNumber: challan.gstNumber ?? "",
          tankers: challan.tankers.map((tanker) => ({
            id: tanker.id,
            tankerNumber: tanker.tankerNumber,
            capacityKL: Number(tanker.capacityKL),
            item: tanker.item,
            entries: tanker.entries.map((entry) => ({
              id: entry.id,
              trips: Number(entry.trips),
              location: entry.location,
              deliveryDate: toDateInput(entry.deliveryDate),
              voucherNumbers: entry.voucherNumbers ?? "",
            })),
          })),
        });
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load this challan",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadChallan();

    return () => {
      active = false;
    };
  }, [id]);

  async function handleSubmit(data: ChallanFormData) {
    try {
      setSaving(true);
      setError("");

      if (isEdit && id) {
        await challanService.update(id, data);
      } else {
        await challanService.create(data);
      }

      navigate("/challans", {
        state: {
          success: isEdit
            ? "Delivery challan updated successfully."
            : "Delivery challan created successfully.",
        },
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save delivery challan",
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <LoadingState fullPage message="Loading challan details..." />;
  }

  if (error && isEdit && !initialData.customerName) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white p-6">
        <h2 className="font-bold text-slate-900">
          Unable to open this challan
        </h2>
        <p className="mt-2 text-sm text-red-600">{error}</p>
        <button
          type="button"
          onClick={() => navigate("/challans")}
          className="mt-5 text-sm font-semibold text-blue-600"
        >
          Back to challans
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <ChallanForm
        key={id ?? "new-challan"}
        initialData={initialData}
        mode={isEdit ? "edit" : "create"}
        loading={saving}
        onSubmit={handleSubmit}
        onCancel={() => navigate("/challans")}
      />
    </div>
  );
}
