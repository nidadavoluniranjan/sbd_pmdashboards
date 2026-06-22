import { useParams, Link } from "react-router-dom";
import useSWR from "swr";
import { fetcher } from "../lib/api";
import TopBar from "../components/TopBar";
import { Panel, KpiCard } from "../components/KpiCard";
import { fmtMoney, fmtNum, fmtPct, STATUS_COLORS, PRIORITY_COLORS } from "../lib/format";
import { Badge } from "../components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { ArrowLeft } from "lucide-react";

export default function FeatureDrilldown() {
  const { featureId } = useParams();
  const { data, mutate } = useSWR(`/analytics/feature/${featureId}/drilldown`, fetcher);
  const feature = data?.feature;
  const tasks = data?.tasks || [];

  const totalCost = tasks.reduce((s, t) => s + (t.cost || 0), 0);
  const totalPts = tasks.reduce((s, t) => s + (t.story_points || 0), 0);
  const done = tasks.filter((t) => t.status === "Done").length;
  const completion = tasks.length ? (done / tasks.length) * 100 : 0;

  return (
    <div data-testid="page-feature-drilldown">
      <TopBar title={feature?.feature_name || "Feature"} subtitle="Feature drill-down" onRefresh={mutate} />
      <div className="px-8 py-8 max-w-[1600px] mx-auto">
        <Link to="/features" className="inline-flex items-center text-xs text-gray-600 hover:text-black mb-4" data-testid="back-to-features">
          <ArrowLeft className="h-3 w-3 mr-1" /> Back to features
        </Link>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <KpiCard testid="dd-kpi-tasks" label="Tasks" value={fmtNum(tasks.length)} />
          <KpiCard testid="dd-kpi-completion" label="Completion" value={fmtPct(completion)} hint={`${done} done`} />
          <KpiCard testid="dd-kpi-points" label="Story Points" value={fmtNum(totalPts)} />
          <KpiCard testid="dd-kpi-cost" label="Cost" value={fmtMoney(totalCost)} />
        </div>

        <Panel title="Tasks in this feature" subtitle="Drill-down: Feature → Task → Employee" testid="panel-feature-tasks">
          <div className="overflow-auto -mx-5">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Issue</TableHead>
                  <TableHead>Task</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Assignee</TableHead>
                  <TableHead>Stakeholder</TableHead>
                  <TableHead className="text-right">Points</TableHead>
                  <TableHead className="text-right">Est</TableHead>
                  <TableHead className="text-right">Actual</TableHead>
                  <TableHead className="text-right">Cost</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tasks.map((t) => (
                  <TableRow key={t.task_id} data-testid={`task-row-${t.task_id}`}>
                    <TableCell className="font-mono-num text-xs">{t.issue_key}</TableCell>
                    <TableCell className="max-w-[280px] truncate text-gray-700">{t.task_name}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="rounded-sm border-gray-300" style={{ color: STATUS_COLORS[t.status] }}>
                        {t.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-xs" style={{ color: PRIORITY_COLORS[t.priority] }}>{t.priority}</span>
                    </TableCell>
                    <TableCell className="text-gray-700">{t.employee_name}</TableCell>
                    <TableCell className="text-gray-600">{t.stakeholder_name}<span className="text-gray-400"> · {t.department}</span></TableCell>
                    <TableCell className="text-right font-mono-num">{t.story_points}</TableCell>
                    <TableCell className="text-right font-mono-num">{t.estimated_hours}</TableCell>
                    <TableCell className="text-right font-mono-num">{t.actual_hours}</TableCell>
                    <TableCell className="text-right font-mono-num font-semibold">{fmtMoney(t.cost)}</TableCell>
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
