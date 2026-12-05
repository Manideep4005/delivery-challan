import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import AppLayout from "./components/layout/AppLayout";
import DashboardPage from "./pages/DashboardPage";
import ChallanListPage from "./pages/ChallanListPage";
import ChallanFormPage from "./pages/ChallanFormPage";
import ChallanDetailsPage from "./pages/ChallanDetailsPage";
import CompanySettingsPage from "./pages/CompanySettingsPage";
import ChallanPrintPage from "./pages/ChallanPrintPage";

function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <h1 className="text-6xl font-extrabold tracking-tight text-slate-200">
        404
      </h1>
      <h2 className="mt-4 text-xl font-bold text-slate-900">Page not found</h2>
      <p className="mt-2 text-sm text-slate-500">
        The page you are looking for doesn't exist.
      </p>
      <a
        href="/"
        className="mt-6 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
      >
        Back to dashboard
      </a>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />

          <Route path="challans" element={<ChallanListPage />} />
          <Route path="challans/new" element={<ChallanFormPage />} />
          <Route path="challans/:id" element={<ChallanDetailsPage />} />
          <Route path="challans/:id/edit" element={<ChallanFormPage />} />

          <Route path="settings/company" element={<CompanySettingsPage />} />
          <Route path="challans/:id/print" element={<ChallanPrintPage />} />

          <Route path="404" element={<NotFoundPage />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
