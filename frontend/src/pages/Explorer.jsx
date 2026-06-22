import useSWR from "swr";
import { useMemo, useState } from "react";
import { fetcher } from "../lib/api";
import TopBar from "../components/TopBar";
import { Panel } from "../components/KpiCard";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../components/ui/tabs";
import { Input } from "../components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { downloadCsv } from "../lib/api";
import { Button } from "../components/ui/button";
import { Download } from "lucide-react";

const TABS = [
  { key: "tasks", label: "Tasks" },
  { key: "resources", label: "Resources" },
  { key: "stakeholders", label: "Stakeholders" },
  { key: "features", label: "Features" },
  { key: "project_tracker", label: "JIRA" },
  { key: "task_resources", label: "Task ↔ Resource" },
];

function DataTable({ rows, q }) {
  const cols = rows.length ? Object.keys(rows[0]) : [];
  const filtered = useMemo(() => {
    if (!q) return rows;
    const lq = q.toLowerCase();
    return rows.filter((r) => Object.values(r).some((v) => String(v ?? "").toLowerCase().includes(lq)));
  }, [rows, q]);

  return (
    <div className="overflow-auto -mx-5 max-h-[640px]">
      <Table>
        <TableHeader className="sticky top-0 bg-white">
          <TableRow>
            {cols.map((c) => <TableHead key={c} className="whitespace-nowrap">{c}</TableHead>)}
          </TableRow>
        </TableHeader>
        <TableBody>
          {filtered.slice(0, 500).map((r, i) => (
            <TableRow key={i} data-testid={`explorer-row-${i}`}>
              {cols.map((c) => (
                <TableCell key={c} className="font-mono text-xs whitespace-nowrap max-w-[260px] truncate">
                  {typeof r[c] === "number" ? Number(r[c]).toLocaleString() : String(r[c] ?? "")}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <div className="text-[11px] text-gray-500 mt-2 px-5">Showing {Math.min(filtered.length, 500)} of {filtered.length}</div>
    </div>
  );
}

function TabPanel({ entity, q }) {
  const endpoint = entity === "project_tracker" ? "/project-tracker" : entity === "task_resources" ? "/task-resources" : `/${entity}`;
  const { data = [] } = useSWR(endpoint, fetcher);
  return <DataTable rows={data} q={q} />;
}

export default function Explorer() {
  const [tab, setTab] = useState("tasks");
  const [q, setQ] = useState("");
  return (
    <div data-testid="page-explorer">
      <TopBar title="Data Explorer" subtitle="Raw tables · Search · Export" onRefresh={() => {}} />
      <div className="px-8 py-8 max-w-[1600px] mx-auto">
        <Panel
          title="Browse all tables"
          subtitle="From your ER diagram"
          action={
            <div className="flex items-center gap-2">
              <Input
                data-testid="explorer-search"
                placeholder="Search any field…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="h-9 w-64 rounded-sm"
              />
              <Button
                size="sm"
                variant="outline"
                data-testid={`explorer-export-${tab}`}
                onClick={() => downloadCsv(tab)}
                className="h-9 rounded-sm border-gray-300"
              >
                <Download className="h-4 w-4 mr-2" /> Export
              </Button>
            </div>
          }
          testid="panel-explorer"
        >
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="bg-gray-100 rounded-sm">
              {TABS.map((t) => (
                <TabsTrigger key={t.key} value={t.key} data-testid={`tab-${t.key}`} className="rounded-sm data-[state=active]:bg-white">
                  {t.label}
                </TabsTrigger>
              ))}
            </TabsList>
            {TABS.map((t) => (
              <TabsContent key={t.key} value={t.key} className="mt-4">
                <TabPanel entity={t.key} q={q} />
              </TabsContent>
            ))}
          </Tabs>
        </Panel>
      </div>
    </div>
  );
}
