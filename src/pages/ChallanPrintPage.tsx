import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, FileText, Printer } from "lucide-react";
import { renderAsync } from "docx-preview";

import { challanService } from "../services/challan.service";
import { companyService } from "../services/company.service";
import type { Challan, CompanySettings } from "../types/challan.types";
import { generateChallanWordBlob } from "../utils/exportChallanWord";

import "../components/challan-document/word-preview.css";
import LoadingState from "../components/common/LoadingState";
import Button from "../components/common/Button";

export default function ChallanPrintPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const previewRef = useRef<HTMLDivElement>(null);

  const [challan, setChallan] = useState<Challan | null>(null);
  const [company, setCompany] = useState<CompanySettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;

    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError("");

        const [challanData, companyData] = await Promise.all([
          challanService.getById(id!),
          companyService.getSettings(),
        ]);

        if (cancelled) return;

        setChallan(challanData);
        setCompany(companyData);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to load challan",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (!challan || !company || !previewRef.current) return;

    let cancelled = false;

    async function renderPreview() {
      try {
        setRendering(true);
        setError("");

        const blob = await generateChallanWordBlob(challan!, company!);

        if (cancelled || !previewRef.current) return;

        previewRef.current.innerHTML = "";

        await renderAsync(blob, previewRef.current, undefined, {
          className: "docx-preview",
          inWrapper: true,
          ignoreWidth: false,
          ignoreHeight: false,
          ignoreFonts: false,
          breakPages: true,
          renderHeaders: true,
          renderFooters: true,
          renderFootnotes: true,
          renderEndnotes: true,
          useBase64URL: true,
          experimental: true,
        });
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to generate document preview",
          );
        }
      } finally {
        if (!cancelled) setRendering(false);
      }
    }

    renderPreview();

    return () => {
      cancelled = true;
    };
  }, [challan, company]);

  if (loading) {
    return <LoadingState fullPage message="Loading challan..." />;
  }

  if (error && !challan) {
    return (
      <div className="p-8 text-center">
        <p className="text-sm text-red-600">{error}</p>
        <Button onClick={() => navigate("/challans")}>Back to challans</Button>
      </div>
    );
  }

  return (
    <div className="word-preview-page min-h-screen bg-slate-100">
      <div className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white px-4 py-3 shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              onClick={() => navigate(`/challans/${id}`)}
            >
              <ArrowLeft size={16} />
              Back
            </Button>

            <div>
              <h1 className="text-sm font-bold text-slate-900">
                Delivery Challan Preview
              </h1>
              <p className="text-xs text-slate-500">
                DC Number: {challan?.dcNumber}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              variant="secondary"
              disabled={!challan || !company || rendering}
              onClick={async () => {
                if (!challan || !company) return;

                const { exportChallanWord } =
                  await import("../utils/exportChallanWord");

                await exportChallanWord(challan, company);
              }}
            >
              <FileText size={16} />
              Export Word
            </Button>

            <Button disabled={rendering} onClick={() => window.print()}>
              <Printer size={16} />
              Print / Save PDF
            </Button>
          </div>
        </div>
      </div>

      {error && (
        <div className="no-print mx-auto mt-4 max-w-5xl rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {rendering && (
        <div className="no-print py-3 text-center text-sm text-slate-500">
          Preparing document preview...
        </div>
      )}

      <main className="word-preview-container">
        <div ref={previewRef} />
      </main>
    </div>
  );
}
