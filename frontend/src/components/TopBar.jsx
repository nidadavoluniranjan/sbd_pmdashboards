import { Download, RefreshCw } from "lucide-react";
import { Button } from "../components/ui/button";
import { downloadCsv, api } from "../lib/api";
import { toast } from "sonner";

export default function TopBar({ title, subtitle, exportEntity, onRefresh }) {
  const handleReseed = async () => {
    try {
      await api.post("/seed?force=true");
      toast.success("Database reseeded");
      onRefresh?.();
    } catch {
      toast.error("Reseed failed");
    }
  };

  return (
    <header
      data-testid="top-bar"
      className="sticky top-0 z-30 backdrop-blur-xl bg-white/70 border-b border-gray-200"
    >
      <div className="px-8 py-5 flex items-center justify-between">
        <div>
          <div className="eyebrow mb-1">{subtitle || "Report"}</div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-gray-900" data-testid="page-title">
            {title}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {exportEntity && (
            <Button
              variant="outline"
              size="sm"
              data-testid="export-csv-btn"
              className="h-9 rounded-sm border-gray-300"
              onClick={() => downloadCsv(exportEntity)}
            >
              <Download className="h-4 w-4 mr-2" /> Export CSV
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            data-testid="reseed-btn"
            className="h-9 rounded-sm border-gray-300"
            onClick={handleReseed}
          >
            <RefreshCw className="h-4 w-4 mr-2" /> Reseed
          </Button>
        </div>
      </div>
    </header>
  );
}
