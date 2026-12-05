import { Menu } from "lucide-react";
import { useLocation } from "react-router-dom";

interface HeaderProps {
  onMenuClick: () => void;
}

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  "/": {
    title: "Dashboard",
    subtitle: "Your delivery operations at a glance",
  },
  "/challans": {
    title: "Delivery Challans",
    subtitle: "Create, manage and track delivery challans",
  },
  "/settings/company": {
    title: "Company Settings",
    subtitle: "Manage your company information and document identity",
  },
};

export default function Header({ onMenuClick }: HeaderProps) {
  const location = useLocation();
  const page = pageTitles[location.pathname] ?? {
    title: "Delivery Challan",
    subtitle: "Manage your delivery operations",
  };

  return (
    <header className="sticky top-0 z-30 flex min-h-[52px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-5 lg:px-6">
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>
        <h2 className="text-base font-bold tracking-tight text-slate-900">
          {page.title}
        </h2>
      </div>
    </header>
  );
}
