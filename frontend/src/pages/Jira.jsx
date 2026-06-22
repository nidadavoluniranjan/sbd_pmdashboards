import useSWR from "swr";
import { useState } from "react";
import { fetcher } from "../lib/api";
import TopBar from "../components/TopBar";
import { Panel } from "../components/KpiCard";
import { fmtNum, STATUS_COLORS, CHART_COLORS } from "../lib/format";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend,
} from "recharts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";

export default function Jira() {
  const { data: stats, mutate: m1 } = useSWR("/analytics/jira", fetcher);
  const { data: pt = [], mutate: m2 } = useSWR("/project-tracker", fetcher);
  const [q, setQ] = useState("");
  const refresh = () => { m1(); m2(); };

  const filtered = pt.filter(
    (p) =>
      !q ||
      p.issue_key.toLowerCase().includes(q.toLowerCase()) ||
      p.summary.toLowerCase().includes(q.toLowerCase()) ||
      p.assignee.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <div data-testid="page-jira">
      <TopBar title="JIRA Project Tracker" subtitle="Issues · Stories · Bugs" exportEntity="project_tracker" onRefresh={refresh} />
      <div className="px-8 py-8 max-w-[1600px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
          <Panel title="By Project" subtitle="Issues & story points" testid="panel-jira-project">
            <div className="h-64">
              <ResponsiveContainer>
                <BarChart data={stats?.by_project || []} margin={{ left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                  <XAxis dataKey="project_name" stroke="#6B7280" fontSize={11} />
                  <YAxis stroke="#6B7280" fontSize={11} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="issues" fill="#0A0A0A" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="story_points" fill="#002FA7" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel title="Issue Types" subtitle="Distribution" testid="panel-jira-types">
            <div className="h-64">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={stats?.by_issue_type || []} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80}>
                    {(stats?.by_issue_type || []).map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                  </Pie>
                  <Tooltip /><Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <Panel title="Status" subtitle="Flow" testid="panel-jira-status">
            <div className="h-64">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={stats?.by_status || []} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80}>
                    {(stats?.by_status || []).map((e) => <Cell key={e.name} fill={STATUS_COLORS[e.name] || "#6B7280"} />)}
                  </Pie>
                  <Tooltip /><Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Panel>
        </div>

        <Panel title="Top Assignees" subtitle="Leaderboard" testid="panel-assignees" className="mb-8">
          <div className="h-72">
            <ResponsiveContainer>
              <BarChart data={stats?.by_assignee || []} layout="vertical" margin={{ left: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" horizontal={false} />
                <XAxis type="number" stroke="#6B7280" fontSize={11} />
                <YAxis dataKey="assignee" type="category" stroke="#6B7280" fontSize={11} width={120} />
                <Tooltip /><Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="issues" fill="#0A0A0A" />
                <Bar dataKey="done" fill="#16A34A" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel
          title="All Issues"
          subtitle={`${filtered.length} of ${pt.length}`}
          action={
            <Input
              data-testid="jira-search"
              placeholder="Search key, summary, assignee…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="h-9 w-64 rounded-sm"
            />
          }
          testid="panel-jira-table"
        >
          <div className="overflow-auto -mx-5 max-h-[600px]">
            <Table>
              <TableHeader className="sticky top-0 bg-white">
                <TableRow>
                  <TableHead>Key</TableHead>
                  <TableHead>Project</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Summary</TableHead>
                  <TableHead>Assignee</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Points</TableHead>
                  <TableHead className="text-right">Requests</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((p) => (
                  <TableRow key={p.task_id} data-testid={`jira-row-${p.task_id}`}>
                    <TableCell className="font-mono text-xs">{p.issue_key}</TableCell>
                    <TableCell className="text-gray-600 text-xs">{p.project_name}</TableCell>
                    <TableCell><Badge variant="outline" className="rounded-sm">{p.issue_type}</Badge></TableCell>
                    <TableCell className="max-w-[320px] truncate">{p.summary}</TableCell>
                    <TableCell className="text-gray-700">{p.assignee}</TableCell>
                    <TableCell>
                      <span style={{ color: STATUS_COLORS[p.status] }} className="text-xs font-medium">{p.status}</span>
                    </TableCell>
                    <TableCell className="text-right font-mono-num">{p.story_points}</TableCell>
                    <TableCell className="text-right font-mono-num">{p.request_count}</TableCell>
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
