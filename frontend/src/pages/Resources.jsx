import useSWR from "swr";
import { fetcher } from "../lib/api";
import TopBar from "../components/TopBar";
import { Panel, KpiCard } from "../components/KpiCard";
import { fmtMoney, fmtNum, fmtPct, CHART_COLORS } from "../lib/format";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ScatterChart, Scatter, ZAxis,
} from "recharts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";

export default function Resources() {
  const { data: rows = [], mutate } = useSWR("/analytics/resources", fetcher);

  const totalCost = rows.reduce((s, r) => s + (r.cost || 0), 0);
  const totalSalary = rows.reduce((s, r) => s + (r.salary || 0), 0);
  const avgUtil = rows.length ? rows.reduce((s, r) => s + (r.utilization_pct || 0), 0) / rows.length : 0;

  const top = rows.slice(0, 10).map(r => ({ name: r.employee_name.split(" ")[0], cost: r.cost, hours: r.actual_hours }));

  return (
    <div data-testid="page-resources">
      <TopBar title="Resources & Cost" subtitle="Utilization · Salary · Spend" exportEntity="resources" onRefresh={mutate} />
      <div className="px-8 py-8 max-w-[1600px] mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <KpiCard testid="kpi-headcount" label="Headcount" value={fmtNum(rows.length)} />
          <KpiCard testid="kpi-total-salary" label="Annual Salary" value={fmtMoney(totalSalary)} />
          <KpiCard testid="kpi-project-spend" label="Project Spend" value={fmtMoney(totalCost)} hint="actual hours × hourly rate" />
          <KpiCard testid="kpi-avg-util" label="Avg Utilization" value={fmtPct(avgUtil)} hint="actual vs estimated" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
          <Panel title="Top 10 Contributors by Cost" subtitle="Project spend" testid="panel-top-cost">
            <div className="h-72">
              <ResponsiveContainer>
                <BarChart data={top} margin={{ left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                  <XAxis dataKey="name" stroke="#6B7280" fontSize={11} />
                  <YAxis stroke="#6B7280" fontSize={11} />
                  <Tooltip formatter={(v) => fmtMoney(v)} />
                  <Bar dataKey="cost" fill="#002FA7" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel title="Salary vs Actual Hours" subtitle="Effort/Cost map" testid="panel-scatter">
            <div className="h-72">
              <ResponsiveContainer>
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="salary" name="Salary" stroke="#6B7280" fontSize={11} tickFormatter={(v) => fmtMoney(v)} />
                  <YAxis dataKey="actual_hours" name="Hours" stroke="#6B7280" fontSize={11} />
                  <ZAxis dataKey="assigned_tasks" range={[60, 400]} name="Tasks" />
                  <Tooltip cursor={{ strokeDasharray: "3 3" }} formatter={(v, n) => n === "Salary" ? fmtMoney(v) : v} />
                  <Scatter data={rows} fill="#0A0A0A" fillOpacity={0.7} />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>

        <Panel title="Resource Breakdown" subtitle="All employees" testid="panel-resource-table">
          <div className="overflow-auto -mx-5">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="text-right">Salary</TableHead>
                  <TableHead className="text-right">Tasks</TableHead>
                  <TableHead className="text-right">Done</TableHead>
                  <TableHead className="text-right">Est Hrs</TableHead>
                  <TableHead className="text-right">Actual Hrs</TableHead>
                  <TableHead className="text-right">Utilization</TableHead>
                  <TableHead className="text-right">Cost</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.employee_id} data-testid={`resource-row-${r.employee_id}`}>
                    <TableCell className="font-medium">{r.employee_name}</TableCell>
                    <TableCell className="text-gray-600">{r.role}</TableCell>
                    <TableCell className="text-right font-mono-num">{fmtMoney(r.salary)}</TableCell>
                    <TableCell className="text-right font-mono-num">{r.assigned_tasks}</TableCell>
                    <TableCell className="text-right font-mono-num">{r.done_tasks}</TableCell>
                    <TableCell className="text-right font-mono-num">{r.estimated_hours}</TableCell>
                    <TableCell className="text-right font-mono-num">{r.actual_hours}</TableCell>
                    <TableCell className="text-right font-mono-num">{fmtPct(r.utilization_pct)}</TableCell>
                    <TableCell className="text-right font-mono-num font-semibold">{fmtMoney(r.cost)}</TableCell>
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
