import useSWR from "swr";
import { useNavigate } from "react-router-dom";
import { fetcher } from "../lib/api";
import TopBar from "../components/TopBar";
import { Panel } from "../components/KpiCard";
import { fmtNum, fmtPct } from "../lib/format";
import { Progress } from "../components/ui/progress";
import { ChevronRight } from "lucide-react";

export default function Features() {
  const { data: rows = [], mutate } = useSWR("/analytics/features", fetcher);
  const navigate = useNavigate();

  return (
    <div data-testid="page-features">
      <TopBar title="Feature Progress" subtitle="Modules · Story points · Completion" exportEntity="features" onRefresh={mutate} />
      <div className="px-8 py-8 max-w-[1600px] mx-auto">
        <Panel title="All Features" subtitle="Click a row for drill-down" testid="panel-features">
          <div className="divide-y divide-gray-200 -mx-5">
            {rows.map((f) => (
              <button
                key={f.feature_id}
                data-testid={`feature-row-${f.feature_id}`}
                onClick={() => navigate(`/features/${f.feature_id}`)}
                className="w-full text-left px-5 py-4 hover:bg-gray-50 transition-colors group flex items-center gap-6"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-display font-semibold text-[15px] text-gray-900 group-hover:text-black">
                      {f.feature_name}
                    </div>
                    <div className="flex items-center gap-6 text-xs text-gray-600">
                      <span className="font-mono-num">{f.total_tasks} tasks</span>
                      <span className="font-mono-num">{f.story_points} pts</span>
                      <span className="font-mono-num text-emerald-600 font-semibold">{fmtPct(f.completion_pct)}</span>
                      <ChevronRight className="h-4 w-4 text-gray-400 group-hover:text-gray-900" />
                    </div>
                  </div>
                  <Progress value={f.completion_pct} className="h-1.5" />
                  <div className="flex items-center gap-4 mt-2 text-[11px] text-gray-500 font-mono-num">
                    <span>est {fmtNum(f.estimated_hours, 1)}h</span>
                    <span>actual {fmtNum(f.actual_hours, 1)}h</span>
                    <span>{f.done_tasks}/{f.total_tasks} done</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
