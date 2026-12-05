import { LoaderCircle } from "lucide-react";

interface LoadingStateProps {
  message?: string;
  fullPage?: boolean;
}

export default function LoadingState({
  message = "Loading your data...",
  fullPage = false,
}: LoadingStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 ${
        fullPage ? "min-h-[60vh]" : "py-16"
      }`}
    >
      <LoaderCircle size={30} className="animate-spin text-blue-600" />
      <p className="text-sm font-medium text-slate-500">{message}</p>
    </div>
  );
}
