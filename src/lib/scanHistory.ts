// Compliance scan history store.
//
// The compliance-check flow produces rich results but keeps them only in React
// state, so they vanish on reload and can never be revisited, compared, or
// exported. This module persists every completed scan to localStorage and
// derives an objective compliance score from the raw API report, powering the
// Compliance Dashboard.

export type FindingStatus = "pass" | "fail" | "warning" | "unknown"

export interface NormalizedFinding {
  law: string
  status: FindingStatus
  details: string
  evidence?: string
}

export interface NormalizedPage {
  url: string
  findings: NormalizedFinding[]
  passCount: number
  failCount: number
  score: number // 0-100 for this page
}

export interface ScanRecord {
  id: string
  createdAt: number // epoch ms
  regionName: string
  regionId: string
  urls: string[]
  jobId?: string
  pages: NormalizedPage[]
  totalFindings: number
  passCount: number
  failCount: number
  warningCount: number
  score: number // 0-100 overall
  raw?: unknown // original report payload, kept for export fidelity
}

const STORAGE_KEY = "cyberai.scanHistory.v1"
const MAX_RECORDS = 100

const isFail = (s: string) => /fail|non[-_ ]?compliant|violation|missing/i.test(s)
const isWarn = (s: string) => /warn|partial|review|caution/i.test(s)
const isPass = (s: string) => /pass|compliant|ok|met|satisf/i.test(s)

function normalizeStatus(value: unknown): FindingStatus {
  const s = String(value ?? "").trim().toLowerCase()
  if (!s) return "unknown"
  if (isPass(s) && !isFail(s)) return "pass"
  if (isFail(s)) return "fail"
  if (isWarn(s)) return "warning"
  return "unknown"
}

function asArray<T = unknown>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[]
  return []
}

function str(value: unknown, fallback = ""): string {
  if (value == null) return fallback
  if (typeof value === "string") return value
  return String(value)
}

// The backend report shape is not strictly typed and has drifted over time, so
// we defensively pull findings from whatever page structure is present.
function extractFindings(page: Record<string, unknown>): NormalizedFinding[] {
  const rawFindings =
    asArray(page.findings).length > 0
      ? asArray(page.findings)
      : asArray((page as Record<string, unknown>).results)

  return rawFindings.map((f) => {
    const finding = (f ?? {}) as Record<string, unknown>
    return {
      law: str(finding.law ?? finding.title ?? finding.name ?? finding.rule, "Requirement"),
      status: normalizeStatus(finding.status ?? finding.result ?? finding.compliant),
      details: str(finding.details ?? finding.description ?? finding.message ?? finding.reason),
      evidence: str(finding.evidence_snippet ?? finding.evidence ?? finding.snippet) || undefined,
    }
  })
}

function scoreFromCounts(pass: number, fail: number, warning: number): number {
  const weighted = pass + warning * 0.5
  const denom = pass + fail + warning
  if (denom === 0) return 0
  return Math.round((weighted / denom) * 100)
}

export interface BuildScanInput {
  regionName: string
  regionId: string
  urls: string[]
  jobId?: string
  report: unknown
}

// Turn a raw compliance report into a normalized, scored ScanRecord.
export function buildScanRecord(input: BuildScanInput): ScanRecord {
  const report = (input.report ?? {}) as Record<string, unknown>
  const rawPages = asArray<Record<string, unknown>>(report.pages)

  let passCount = 0
  let failCount = 0
  let warningCount = 0

  const pages: NormalizedPage[] = rawPages.map((p, i) => {
    const findings = extractFindings(p)
    const pPass = findings.filter((f) => f.status === "pass").length
    const pFail = findings.filter((f) => f.status === "fail").length
    const pWarn = findings.filter((f) => f.status === "warning").length
    passCount += pPass
    failCount += pFail
    warningCount += pWarn
    return {
      url: str(p.url ?? p.page_url ?? input.urls[i], input.urls[i] ?? "Unknown page"),
      findings,
      passCount: pPass,
      failCount: pFail,
      score: scoreFromCounts(pPass, pFail, pWarn),
    }
  })

  const totalFindings = passCount + failCount + warningCount

  return {
    id: `scan_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: Date.now(),
    regionName: input.regionName || "Unknown region",
    regionId: input.regionId || "",
    urls: input.urls,
    jobId: input.jobId,
    pages,
    totalFindings,
    passCount,
    failCount,
    warningCount,
    score: scoreFromCounts(passCount, failCount, warningCount),
    raw: input.report,
  }
}

export function loadHistory(): ScanRecord[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed as ScanRecord[]
  } catch {
    return []
  }
}

function persist(records: ScanRecord[]) {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records.slice(0, MAX_RECORDS)))
    window.dispatchEvent(new Event("cyberai:history-changed"))
  } catch {
    // storage full / unavailable — non-fatal
  }
}

export function saveScan(record: ScanRecord): ScanRecord {
  const history = loadHistory()
  const next = [record, ...history].slice(0, MAX_RECORDS)
  persist(next)
  return record
}

export function deleteScan(id: string) {
  persist(loadHistory().filter((r) => r.id !== id))
}

export function clearHistory() {
  persist([])
}

export function getScan(id: string): ScanRecord | undefined {
  return loadHistory().find((r) => r.id === id)
}

export interface HistoryStats {
  totalScans: number
  sitesTracked: number
  averageScore: number
  openIssues: number
  latestScore: number | null
  trend: number | null // latest - previous
}

export function computeStats(history: ScanRecord[]): HistoryStats {
  if (history.length === 0) {
    return {
      totalScans: 0,
      sitesTracked: 0,
      averageScore: 0,
      openIssues: 0,
      latestScore: null,
      trend: null,
    }
  }
  const domains = new Set<string>()
  history.forEach((r) =>
    r.urls.forEach((u) => {
      try {
        domains.add(new URL(u.startsWith("http") ? u : `https://${u}`).hostname)
      } catch {
        domains.add(u)
      }
    })
  )
  const averageScore = Math.round(
    history.reduce((sum, r) => sum + r.score, 0) / history.length
  )
  const openIssues = history.reduce((sum, r) => sum + r.failCount, 0)
  // history is newest-first
  const latestScore = history[0].score
  const previousScore = history.length > 1 ? history[1].score : null
  return {
    totalScans: history.length,
    sitesTracked: domains.size,
    averageScore,
    openIssues,
    latestScore,
    trend: previousScore == null ? null : latestScore - previousScore,
  }
}

export function scoreGrade(score: number): { label: string; tone: "good" | "warn" | "bad" } {
  if (score >= 85) return { label: "Compliant", tone: "good" }
  if (score >= 60) return { label: "Needs Attention", tone: "warn" }
  return { label: "At Risk", tone: "bad" }
}

// ---- Exporters -------------------------------------------------------------

function download(filename: string, mime: string, content: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function safeName(record: ScanRecord): string {
  const d = new Date(record.createdAt)
  const stamp = d.toISOString().slice(0, 10)
  const host = record.regionName.toLowerCase().replace(/[^a-z0-9]+/g, "-")
  return `compliance-${host}-${stamp}`
}

export function exportScanJson(record: ScanRecord) {
  download(`${safeName(record)}.json`, "application/json", JSON.stringify(record, null, 2))
}

function csvCell(value: string): string {
  const v = value.replace(/"/g, '""')
  return /[",\n]/.test(v) ? `"${v}"` : v
}

export function exportScanCsv(record: ScanRecord) {
  const rows: string[] = ["Page URL,Requirement,Status,Details,Evidence"]
  record.pages.forEach((page) => {
    page.findings.forEach((f) => {
      rows.push(
        [page.url, f.law, f.status, f.details, f.evidence ?? ""].map(csvCell).join(",")
      )
    })
  })
  download(`${safeName(record)}.csv`, "text/csv", rows.join("\n"))
}
