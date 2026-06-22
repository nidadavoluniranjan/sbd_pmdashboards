import useSWR from "swr";
import { fetcher } from "../lib/api";
import TopBar from "../components/TopBar";
import { KpiCard, Panel } from "../components/KpiCard";
import { fmtNum, fmtMoney, fmtPct, STATUS_COLORS, PRIORITY_COLORS, CHART_COLORS } from "../lib/format";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend,
} from "recharts";

export default function Overview() {
  const { data: overview, mutate: m1 } = useSWR("/analytics/overview", fetcher);
  const { data: status, mutate: m2 } = useSWR("/analytics/status-distribution", fetcher);
  const { data: priority, mutate: m3 } = useSWR("/analytics/priority-distribution", fetcher);
  const { data: depts, mutate: m4 } = useSWR("/analytics/departments", fetcher);
  const { data: features, mutate: m5 } = useSWR("/analytics/features", fetcher);

  const refresh = () => { m1(); m2(); m3(); m4(); m5(); };

  const topFeatures = (features || []).slice(0, 6).map(f => ({ name: f.feature_name, completion: f.completion_pct, tasks: f.total_tasks }));

  return (
    <div data-testid="page-overview">
      <TopBar title="Executive Overview" subtitle="Q1 2026 / All projects" exportEntity="tasks" onRefresh={refresh} />

      <div className="px-8 py-8 max-w-[1600px] mx-auto">
        {/* KPI grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <KpiCard testid="kpi-total-tasks" label="Total Tasks" value={fmtNum(overview?.total_tasks)} hint={`${overview?.headcount ?? 0} employees`} />
          <KpiCard testid="kpi-completion" label="Completion" value={fmtPct(overview?.completion_pct)} hint={`${overview?.status_breakdown?.Done ?? 0} done`} />
          <KpiCard testid="kpi-story-points" label="Story Points" value={fmtNum(overview?.total_story_points)} hint="across all JIRA issues" />
          <KpiCard testid="kpi-project-cost" label="Project Cost" value={fmtMoney(overview?.total_project_cost)} hint="based on actual hours" />
          <KpiCard testid="kpi-annual-salary" label="Annual Salary" value={fmtMoney(overview?.total_annual_salary)} hint="total payroll" />
          <KpiCard testid="kpi-on-time" label="On-Time Delivery" value={fmtPct(overview?.on_time_delivery_pct)} hint="of done tasks" />
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
          <Panel title="Task Status" subtitle="Distribution" testid="panel-status" className="col-span-1">
            <div className="h-64">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={status || []} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={2}>
                    {(status || []).map((e) => (
                      <Cell key={e.name} fill={STATUS_COLORS[e.name] || "#6B7280"} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel title="Priority Mix" subtitle="Across all tasks" testid="panel-priority" className="col-span-1">
            <div className="h-64">
              <ResponsiveContainer>
                <BarChart data={priority || []} margin={{ left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                  <XAxis dataKey="name" stroke="#6B7280" fontSize={11} />
                  <YAxis stroke="#6B7280" fontSize={11} />
                  <Tooltip />
                  <Bar dataKey="value" radius={[2, 2, 0, 0]}>
                    {(priority || []).map((e) => (
                      <Cell key={e.name} fill={PRIORITY_COLORS[e.name] || "#6B7280"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel title="Department Workload" subtitle="Tasks per department" testid="panel-departments" className="col-span-1">
            <div className="h-64">
              <ResponsiveContainer>
                <BarChart data={depts || []} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" horizontal={false} />
                  <XAxis type="number" stroke="#6B7280" fontSize={11} />
                  <YAxis dataKey="department" type="category" stroke="#6B7280" fontSize={11} width={80} />
                  <Tooltip />
                  <Bar dataKey="total_tasks" fill="#002FA7" radius={[0, 2, 2, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>

        {/* Feature completion */}
        <Panel title="Top Features by Volume" subtitle="Completion progress" testid="panel-top-features">
          <div className="h-72">
            <ResponsiveContainer>
              <BarChart data={topFeatures} margin={{ left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="name" stroke="#6B7280" fontSize={11} interval={0} angle={-15} textAnchor="end" height={70} />
                <YAxis stroke="#6B7280" fontSize={11} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="tasks" name="Total Tasks" fill="#0A0A0A" radius={[2, 2, 0, 0]} />
                <Bar dataKey="completion" name="Completion %" fill="#16A34A" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>
    </div>
  );
}
