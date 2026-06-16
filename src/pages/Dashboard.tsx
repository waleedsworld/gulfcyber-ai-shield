import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import Header from "@/components/Header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RTooltip,
  ResponsiveContainer,
  Cell,
} from "recharts"
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  ChevronDown,
  Download,
  FileJson,
  FileSpreadsheet,
  Globe,
  Printer,
  ShieldCheck,
  Trash2,
  TrendingDown,
  TrendingUp,
} from "lucide-react"
import {
  ScanRecord,
  clearHistory,
  computeStats,
  deleteScan,
  exportScanCsv,
  exportScanJson,
  loadHistory,
  scoreGrade,
} from "@/lib/scanHistory"

const toneClasses: Record<string, string> = {
  good: "bg-cyber-teal/15 text-cyber-teal border-cyber-teal/40",
  warn: "bg-yellow-500/15 text-yellow-400 border-yellow-500/40",
  bad: "bg-destructive/15 text-destructive border-destructive/40",
}

const ScoreRing = ({ score, size = 72 }: { score: number; size?: number }) => {
  const grade = scoreGrade(score)
  const stroke = grade.tone === "good" ? "hsl(var(--cyber-teal))" : grade.tone === "warn" ? "#eab308" : "hsl(var(--destructive))"
  const r = (size - 10) / 2
  const c = 2 * Math.PI * r
  const offset = c - (score / 100) * c
  return (
    <svg width={size} height={size} className="shrink-0 -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={6} className="stroke-muted" fill="none" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        strokeWidth={6}
        stroke={stroke}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
        style={{ transition: "stroke-dashoffset 0.6s ease" }}
      />
      <text
        x="50%"
        y="50%"
        dominantBaseline="central"
        textAnchor="middle"
        className="fill-foreground font-bold"
        style={{ transform: "rotate(90deg)", transformOrigin: "center", fontSize: size * 0.28 }}
      >
        {score}
      </text>
    </svg>
  )
}

const Kpi = ({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: typeof Activity
  label: string
  value: string
  sub?: React.ReactNode
}) => (
  <Card>
    <CardContent className="p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <Icon className="w-4 h-4 text-cyber-teal" />
      </div>
      <div className="mt-2 text-3xl font-bold text-foreground">{value}</div>
      {sub && <div className="mt-1 text-xs">{sub}</div>}
    </CardContent>
  </Card>
)

const statusBadge = (status: string) => {
  if (status === "pass")
    return <Badge className="bg-cyber-teal/15 text-cyber-teal border-cyber-teal/40">PASS</Badge>
  if (status === "warning")
    return <Badge className="bg-yellow-500/15 text-yellow-400 border-yellow-500/40">WARNING</Badge>
  if (status === "fail") return <Badge variant="destructive">FAIL</Badge>
  return <Badge variant="secondary">UNKNOWN</Badge>
}

const ScanCard = ({ record, onDelete }: { record: ScanRecord; onDelete: (id: string) => void }) => {
  const [open, setOpen] = useState(false)
  const grade = scoreGrade(record.score)
  const date = new Date(record.createdAt)

  const printReport = () => {
    const win = window.open("", "_blank", "width=900,height=1000")
    if (!win) return
    const rows = record.pages
      .map(
        (page) => `
        <h3>${page.url} <span class="pscore">${page.score}%</span></h3>
        <table>
          <thead><tr><th>Requirement</th><th>Status</th><th>Details</th></tr></thead>
          <tbody>
            ${page.findings
              .map(
                (f) => `<tr class="${f.status}">
                  <td>${escapeHtml(f.law)}</td>
                  <td class="st">${f.status.toUpperCase()}</td>
                  <td>${escapeHtml(f.details)}${
                  f.evidence ? `<div class="ev">Evidence: ${escapeHtml(f.evidence)}</div>` : ""
                }</td>
                </tr>`
              )
              .join("")}
          </tbody>
        </table>`
      )
      .join("")
    win.document.write(`<!doctype html><html><head><title>Compliance Report — ${escapeHtml(
      record.regionName
    )}</title><style>
      body{font-family:-apple-system,Segoe UI,Roboto,sans-serif;color:#111;margin:40px;}
      h1{margin:0 0 4px;} .meta{color:#555;margin-bottom:24px;font-size:14px;}
      .big{font-size:48px;font-weight:800;} .grade{font-size:14px;color:#555;}
      table{width:100%;border-collapse:collapse;margin:8px 0 24px;font-size:13px;}
      th,td{border:1px solid #ddd;padding:8px;text-align:left;vertical-align:top;}
      th{background:#f5f5f5;} .st{font-weight:700;} tr.fail .st{color:#c0392b;} tr.pass .st{color:#0a8f6e;}
      tr.warning .st{color:#b7791f;} .ev{color:#666;font-size:12px;margin-top:4px;}
      .pscore{color:#888;font-size:15px;font-weight:600;}
      @media print{body{margin:16px;}}
    </style></head><body>
      <h1>Website Compliance Report</h1>
      <div class="meta">${escapeHtml(record.regionName)} &bull; ${date.toLocaleString()} &bull; ${
      record.urls.length
    } URL(s)${record.jobId ? ` &bull; Job ${escapeHtml(record.jobId)}` : ""}</div>
      <div class="big">${record.score}%</div>
      <div class="grade">${grade.label} — ${record.passCount} passed, ${record.failCount} failed, ${
      record.warningCount
    } warnings</div>
      <hr style="margin:24px 0;border:none;border-top:1px solid #eee;"/>
      ${rows || "<p>No detailed findings recorded.</p>"}
      <p style="margin-top:32px;color:#999;font-size:12px;">Generated by Cyber AI Shield</p>
    </body></html>`)
    win.document.close()
    win.focus()
    setTimeout(() => win.print(), 300)
  }

  return (
    <Card className="overflow-hidden">
      <Collapsible open={open} onOpenChange={setOpen}>
        <CardContent className="p-5">
          <div className="flex items-center gap-4">
            <ScoreRing score={record.score} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-foreground truncate">{record.regionName}</span>
                <Badge variant="outline" className={toneClasses[grade.tone]}>
                  {grade.label}
                </Badge>
              </div>
              <div className="mt-1 text-sm text-muted-foreground truncate">
                {record.urls.join(", ")}
              </div>
              <div className="mt-1 text-xs text-muted-foreground">
                {date.toLocaleString()} &bull;{" "}
                <span className="text-cyber-teal">{record.passCount} passed</span> &bull;{" "}
                <span className="text-destructive">{record.failCount} failed</span>
                {record.warningCount > 0 && (
                  <>
                    {" "}
                    &bull; <span className="text-yellow-400">{record.warningCount} warnings</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <CollapsibleTrigger asChild>
              <Button variant="outline" size="sm">
                <ChevronDown
                  className={`w-4 h-4 mr-1 transition-transform ${open ? "rotate-180" : ""}`}
                />
                {open ? "Hide" : "View"} findings
              </Button>
            </CollapsibleTrigger>
            <Button variant="outline" size="sm" onClick={printReport}>
              <Printer className="w-4 h-4 mr-1" /> Print / PDF
            </Button>
            <Button variant="outline" size="sm" onClick={() => exportScanJson(record)}>
              <FileJson className="w-4 h-4 mr-1" /> JSON
            </Button>
            <Button variant="outline" size="sm" onClick={() => exportScanCsv(record)}>
              <FileSpreadsheet className="w-4 h-4 mr-1" /> CSV
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive hover:text-destructive ml-auto"
              onClick={() => onDelete(record.id)}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>

        <CollapsibleContent>
          <Separator />
          <CardContent className="p-5 space-y-5">
            {record.pages.length === 0 && (
              <p className="text-sm text-muted-foreground">No detailed findings recorded for this scan.</p>
            )}
            {record.pages.map((page, pi) => (
              <div key={pi}>
                <div className="flex items-center gap-2 mb-2">
                  <Globe className="w-4 h-4 text-cyber-teal shrink-0" />
                  <span className="font-medium text-sm text-foreground truncate">{page.url}</span>
                  <span className="text-xs text-muted-foreground ml-auto shrink-0">{page.score}%</span>
                </div>
                <div className="space-y-2">
                  {page.findings.map((f, fi) => (
                    <div key={fi} className="rounded-lg border border-border p-3">
                      <div className="flex items-start gap-2">
                        {f.status === "pass" ? (
                          <CheckCircle className="w-4 h-4 text-cyber-teal mt-0.5 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="font-medium text-sm text-foreground">{f.law}</div>
                          {f.details && (
                            <p className="text-xs text-muted-foreground mt-1">{f.details}</p>
                          )}
                          {f.evidence && (
                            <div className="mt-2 p-2 bg-muted rounded text-xs text-muted-foreground">
                              <strong>Evidence:</strong> {f.evidence}
                            </div>
                          )}
                        </div>
                        {statusBadge(f.status)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  )
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

const Dashboard = () => {
  const [history, setHistory] = useState<ScanRecord[]>([])

  const refresh = () => setHistory(loadHistory())

  useEffect(() => {
    refresh()
    const onChange = () => refresh()
    window.addEventListener("cyberai:history-changed", onChange)
    window.addEventListener("storage", onChange)
    return () => {
      window.removeEventListener("cyberai:history-changed", onChange)
      window.removeEventListener("storage", onChange)
    }
  }, [])

  const stats = useMemo(() => computeStats(history), [history])

  const trendData = useMemo(
    () =>
      [...history]
        .reverse()
        .map((r, i) => ({
          name: `#${i + 1}`,
          score: r.score,
          date: new Date(r.createdAt).toLocaleDateString(),
        })),
    [history]
  )

  const breakdown = useMemo(
    () => [
      { name: "Passed", value: history.reduce((s, r) => s + r.passCount, 0), fill: "hsl(var(--cyber-teal))" },
      { name: "Warnings", value: history.reduce((s, r) => s + r.warningCount, 0), fill: "#eab308" },
      { name: "Failed", value: history.reduce((s, r) => s + r.failCount, 0), fill: "hsl(var(--destructive))" },
    ],
    [history]
  )

  const handleDelete = (id: string) => {
    deleteScan(id)
    refresh()
  }

  const handleClear = () => {
    if (window.confirm("Delete all saved compliance scans? This cannot be undone.")) {
      clearHistory()
      refresh()
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="max-w-7xl mx-auto px-6 pt-24 pb-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <Badge
              variant="secondary"
              className="mb-3 bg-cyber-teal/20 text-cyber-teal border-cyber-teal/50"
            >
              <Activity className="w-4 h-4 mr-2" /> Compliance Dashboard
            </Badge>
            <h1 className="text-4xl font-bold text-foreground">Your Compliance Overview</h1>
            <p className="text-muted-foreground mt-2">
              Track compliance scores over time and export audit-ready reports.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="cyber" asChild>
              <Link to="/compliance-check">New Scan</Link>
            </Button>
            {history.length > 0 && (
              <Button variant="outline" onClick={handleClear}>
                <Trash2 className="w-4 h-4 mr-2" /> Clear all
              </Button>
            )}
          </div>
        </div>

        {history.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-20 text-center">
              <ShieldCheck className="w-16 h-16 text-cyber-teal/60 mx-auto mb-6" />
              <h2 className="text-2xl font-bold text-foreground mb-2">No scans yet</h2>
              <p className="text-muted-foreground max-w-md mx-auto mb-8">
                Run your first compliance check and it will be saved here automatically — with
                scoring, trend charts, and one-click report export.
              </p>
              <Button variant="cyber" size="lg" asChild>
                <Link to="/compliance-check">Run a Compliance Check</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <Kpi
                icon={Activity}
                label="Total scans"
                value={String(stats.totalScans)}
                sub={<span className="text-muted-foreground">{stats.sitesTracked} site(s) tracked</span>}
              />
              <Kpi
                icon={ShieldCheck}
                label="Latest score"
                value={`${stats.latestScore ?? 0}%`}
                sub={
                  stats.trend == null ? undefined : (
                    <span
                      className={`inline-flex items-center gap-1 ${
                        stats.trend >= 0 ? "text-cyber-teal" : "text-destructive"
                      }`}
                    >
                      {stats.trend >= 0 ? (
                        <TrendingUp className="w-3 h-3" />
                      ) : (
                        <TrendingDown className="w-3 h-3" />
                      )}
                      {stats.trend >= 0 ? "+" : ""}
                      {stats.trend} vs previous
                    </span>
                  )
                }
              />
              <Kpi
                icon={CheckCircle}
                label="Average score"
                value={`${stats.averageScore}%`}
                sub={<span className="text-muted-foreground">across all scans</span>}
              />
              <Kpi
                icon={AlertTriangle}
                label="Open issues"
                value={String(stats.openIssues)}
                sub={<span className="text-muted-foreground">failed checks total</span>}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-10">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-lg">Compliance score trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={240}>
                    <AreaChart data={trendData} margin={{ left: -20, right: 8, top: 4 }}>
                      <defs>
                        <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="hsl(var(--cyber-teal))" stopOpacity={0.5} />
                          <stop offset="100%" stopColor="hsl(var(--cyber-teal))" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <YAxis domain={[0, 100]} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <RTooltip
                        contentStyle={{
                          background: "hsl(var(--popover))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: 8,
                          color: "hsl(var(--popover-foreground))",
                        }}
                        formatter={(v: number) => [`${v}%`, "Score"]}
                        labelFormatter={(l, p) =>
                          p && p[0] ? (p[0].payload as { date: string }).date : String(l)
                        }
                      />
                      <Area
                        type="monotone"
                        dataKey="score"
                        stroke="hsl(var(--cyber-teal))"
                        strokeWidth={2}
                        fill="url(#scoreFill)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Findings breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={breakdown} margin={{ left: -20, right: 8, top: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} allowDecimals={false} />
                      <RTooltip
                        contentStyle={{
                          background: "hsl(var(--popover))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: 8,
                          color: "hsl(var(--popover-foreground))",
                        }}
                        cursor={{ fill: "hsl(var(--muted))", opacity: 0.3 }}
                      />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {breakdown.map((entry, i) => (
                          <Cell key={i} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <div className="flex items-center gap-2 mb-4">
              <Download className="w-5 h-5 text-cyber-teal" />
              <h2 className="text-xl font-bold text-foreground">Scan history</h2>
              <span className="text-sm text-muted-foreground">({history.length})</span>
            </div>
            <div className="space-y-4">
              {history.map((record) => (
                <ScanCard key={record.id} record={record} onDelete={handleDelete} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default Dashboard
