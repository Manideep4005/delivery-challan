import { useEffect, useState, type FormEvent } from "react";
import {
  Building2,
  Save,
  Image as ImageIcon,
  FileBadge,
  MapPin,
} from "lucide-react";

import { companyService } from "../services/company.service";
import type { CompanySettings } from "../types/challan.types";
import Button from "../components/common/Button";
import LoadingState from "../components/common/LoadingState";

const emptySettings: CompanySettings = {
  companyName: "AMIGO TECHNO PARK PRIVATE LIMITED",
  operatingAs: "Eternal Infra Tech",
  logoUrl: "",
  certifications: "",
  registeredOffice: "",
  cin: "",
  udyam: "",
  startupIndia: "",
};

const inputClass =
  "mt-2 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-3 focus:ring-blue-100";

export default function CompanySettingsPage() {
  const [settings, setSettings] = useState<CompanySettings>(emptySettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadSettings() {
      try {
        const result = await companyService.getSettings();

        if (active) {
          setSettings({
            ...emptySettings,
            ...result,
            logoUrl: result.logoUrl ?? "",
            operatingAs: result.operatingAs ?? "",
            certifications: result.certifications ?? "",
            registeredOffice: result.registeredOffice ?? "",
            cin: result.cin ?? "",
            udyam: result.udyam ?? "",
            startupIndia: result.startupIndia ?? "",
          });
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load company settings",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadSettings();

    return () => {
      active = false;
    };
  }, []);

  function updateField(field: keyof CompanySettings, value: string) {
    setSettings((current) => ({ ...current, [field]: value }));
    setMessage("");
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!settings.companyName.trim()) {
      setError("Company name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const updated = await companyService.updateSettings({
        ...settings,
        companyName: settings.companyName.trim(),
        operatingAs: settings.operatingAs.trim(),
        logoUrl: settings.logoUrl.trim(),
        certifications: settings.certifications.trim(),
        registeredOffice: settings.registeredOffice.trim(),
        cin: settings.cin.trim(),
        udyam: settings.udyam.trim(),
        startupIndia: settings.startupIndia.trim(),
      });

      setSettings({ ...emptySettings, ...updated });
      setMessage("Company settings saved successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save company settings",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <LoadingState fullPage message="Loading company settings..." />;
  }

  return (
    <form onSubmit={handleSave} className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Company identity</h1>
          <p className="mt-1 text-sm text-slate-500">
            Configure the company details displayed on delivery documents.
          </p>
        </div>
        <Button type="submit" loading={saving} icon={<Save size={16} />}>
          Save Settings
        </Button>
      </div>

      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
            <Building2 size={19} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">Company details</h2>
            <p className="mt-1 text-xs text-slate-400">
              Official company name and brand identity
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6">
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-slate-600">
              Registered Company Name *
            </label>
            <input
              value={settings.companyName}
              onChange={(event) =>
                updateField("companyName", event.target.value)
              }
              placeholder="Enter registered company name"
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600">
              Operating As / Brand Name
            </label>
            <input
              value={settings.operatingAs}
              onChange={(event) =>
                updateField("operatingAs", event.target.value)
              }
              placeholder="Enter operating name"
              className={inputClass}
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
              <ImageIcon size={14} /> Company Logo URL
            </label>
            <input
              value={settings.logoUrl}
              onChange={(event) => updateField("logoUrl", event.target.value)}
              placeholder="https://example.com/logo.png"
              className={inputClass}
            />
          </div>

          {settings.logoUrl && (
            <div className="sm:col-span-2">
              <p className="mb-2 text-xs font-semibold text-slate-500">
                Logo preview
              </p>
              <div className="flex min-h-24 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4">
                <img
                  src={settings.logoUrl}
                  alt="Company logo preview"
                  className="max-h-20 max-w-full object-contain"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
              </div>
            </div>
          )}

          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-slate-600">
              Certifications / Registrations
            </label>
            <textarea
              value={settings.certifications}
              onChange={(event) =>
                updateField("certifications", event.target.value)
              }
              rows={3}
              placeholder="Enter certifications or registration details"
              className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-blue-400 focus:ring-3 focus:ring-blue-100"
            />
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="rounded-xl bg-violet-50 p-2.5 text-violet-600">
            <MapPin size={19} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">Registered office</h2>
            <p className="mt-1 text-xs text-slate-400">
              Company address and registration identifiers
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6">
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-slate-600">
              Registered Office Address
            </label>
            <textarea
              value={settings.registeredOffice}
              onChange={(event) =>
                updateField("registeredOffice", event.target.value)
              }
              rows={3}
              placeholder="Enter complete registered office address"
              className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-blue-400 focus:ring-3 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
              <FileBadge size={14} /> CIN
            </label>
            <input
              value={settings.cin}
              onChange={(event) => updateField("cin", event.target.value)}
              placeholder="Corporate Identification Number"
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600">
              UDYAM Registration
            </label>
            <input
              value={settings.udyam}
              onChange={(event) => updateField("udyam", event.target.value)}
              placeholder="UDYAM registration number"
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-slate-600">
              Startup India Recognition
            </label>
            <input
              value={settings.startupIndia}
              onChange={(event) =>
                updateField("startupIndia", event.target.value)
              }
              placeholder="Startup India recognition details"
              className={inputClass}
            />
          </div>
        </div>
      </section>

      <div className="flex justify-end">
        <Button type="submit" loading={saving} icon={<Save size={16} />}>
          Save Company Settings
        </Button>
      </div>
    </form>
  );
}
