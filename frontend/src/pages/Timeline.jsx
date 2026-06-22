import useSWR from "swr";
import { fetcher } from "../lib/api";
import TopBar from "../components/TopBar";
import { Panel } from "../components/KpiCard";
import { STATUS_COLORS } from "../lib/format";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from "recharts";

function GanttRow({ t, minDate, maxDate }) {
  const span = Math.max(1, (maxDate - minDate));
  const start = new Date(t.start).getTime();
  const end = new Date(t.end).getTime();
  const left = ((start - minDate) / span) * 100;
  const width = Math.max(0.5, ((end - start) / span) * 100);
  const color = STATUS_COLORS[t.status] || "#6B7280";

  return (
    <div className="flex items-center gap-3 py-1.5 border-b border-gray-100 last:border-b-0" data-testid={`gantt-row-${t.task_id}`}>
      <div className="w-56 shrink-0 text-xs text-gray-700 truncate" title={t.task_name}>{t.task_name}</div>
      <div className="w-28 shrink-0 text-[10px] font-mono text-gray-500">{t.feature}</div>
      <div className="flex-1 relative h-5 bg-gray-50 rounded-sm">
        <div
          className="absolute top-0 h-full rounded-sm flex items-center justify-end pr-1.5"
          style={{ left: `${left}%`, width: `${width}%`, background: color, opacity: 0.85 }}
          title={`${t.start} → ${t.end}`}
        >
          <span className="text-[9px] text-white font-mono">{t.priority?.[0]}</span>
        </div>
      </div>
    </div>
  );
}

export default function Timeline() {
  const { data, mutate } = useSWR("/analytics/timeline", fetcher);
  const monthly = data?.monthly || [];
  const gantt = data?.gantt || [];

  let minDate = Infinity, maxDate = -Infinity;
  for (const t of gantt) {
    const s = new Date(t.start).getTime();
    const e = new Date(t.end).getTime();
    if (s < minDate) minDate = s;
    if (e > maxDate) maxDate = e;
  }

  return (
    <div data-testid="page-timeline">
      <TopBar title="Schedule & Timeline" subtitle="Gantt · Trends" onRefresh={mutate} />
      <div className="px-8 py-8 max-w-[1600px] mx-auto">
        <Panel title="Monthly Activity" subtitle="Started vs Completed" testid="panel-monthly" className="mb-8">
          <div className="h-72">
            <ResponsiveContainer>
              <LineChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="month" stroke="#6B7280" fontSize={11} />
                <YAxis stroke="#6B7280" fontSize={11} />
                <Tooltip /><Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="started" stroke="#0A0A0A" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="completed" stroke="#16A34A" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Gantt View" subtitle={`${gantt.length} earliest tasks`} testid="panel-gantt">
          <div className="overflow-auto max-h-[600px]">
            <div className="flex items-center gap-3 pb-2 border-b border-gray-200 text-[10px] tracking-[0.18em] uppercase text-gray-500 font-bold">
              <div className="w-56 shrink-0">Task</div>
              <div className="w-28 shrink-0">Feature</div>
              <div className="flex-1">Timeline</div>
            </div>
            {gantt.map((t) => (
              <GanttRow key={t.task_id} t={t} minDate={minDate} maxDate={maxDate} />
            ))}
          </div>
          <div className="flex items-center gap-4 mt-4 text-[11px] text-gray-600">
            {Object.entries(STATUS_COLORS).map(([k, v]) => (
              <span key={k} className="inline-flex items-center gap-1.5"><span className="h-2 w-3 rounded-sm" style={{ background: v }} />{k}</span>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
