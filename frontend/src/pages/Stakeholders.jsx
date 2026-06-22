import useSWR from "swr";
import { fetcher } from "../lib/api";
import TopBar from "../components/TopBar";
import { Panel } from "../components/KpiCard";
import { fmtNum, fmtPct, CHART_COLORS } from "../lib/format";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend,
} from "recharts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";

export default function Stakeholders() {
  const { data: rows = [], mutate: m1 } = useSWR("/analytics/stakeholders", fetcher);
  const { data: depts = [], mutate: m2 } = useSWR("/analytics/departments", fetcher);

  const refresh = () => { m1(); m2(); };

  return (
    <div data-testid="page-stakeholders">
      <TopBar title="Stakeholders & Departments" subtitle="Workload distribution" exportEntity="stakeholders" onRefresh={refresh} />
      <div className="px-8 py-8 max-w-[1600px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
          <Panel title="Tasks by Department" subtitle="Workload" testid="panel-dept-pie">
            <div className="h-72">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={depts} dataKey="total_tasks" nameKey="department" outerRadius={90}>
                    {depts.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel title="Hours by Department" subtitle="Actual hours" testid="panel-dept-hours">
            <div className="h-72">
              <ResponsiveContainer>
                <BarChart data={depts} margin={{ left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                  <XAxis dataKey="department" stroke="#6B7280" fontSize={11} />
                  <YAxis stroke="#6B7280" fontSize={11} />
                  <Tooltip />
                  <Bar dataKey="actual_hours" fill="#002FA7" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>

        <Panel title="Stakeholder Breakdown" subtitle="All stakeholders" testid="panel-stakeholder-table">
          <div className="overflow-auto -mx-5">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Stakeholder</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead className="text-right">Tasks</TableHead>
                  <TableHead className="text-right">Done</TableHead>
                  <TableHead className="text-right">Completion</TableHead>
                  <TableHead className="text-right">Est Hrs</TableHead>
                  <TableHead className="text-right">Actual Hrs</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((s) => (
                  <TableRow key={s.stakeholder_id} data-testid={`stakeholder-row-${s.stakeholder_id}`}>
                    <TableCell className="font-medium">{s.stakeholder_name}</TableCell>
                    <TableCell className="text-gray-600">{s.department}</TableCell>
                    <TableCell className="text-gray-600 text-xs font-mono">{s.email}</TableCell>
                    <TableCell className="text-right font-mono-num">{s.total_tasks}</TableCell>
                    <TableCell className="text-right font-mono-num">{s.done_tasks}</TableCell>
                    <TableCell className="text-right font-mono-num">{fmtPct(s.completion_pct)}</TableCell>
                    <TableCell className="text-right font-mono-num">{fmtNum(s.estimated_hours, 1)}</TableCell>
                    <TableCell className="text-right font-mono-num">{fmtNum(s.actual_hours, 1)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Panel>
      </div>
    </div>
  );
}
