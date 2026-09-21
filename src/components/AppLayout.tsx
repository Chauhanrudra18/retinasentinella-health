import { Link, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  Bell,
  CircleUser,
  ClipboardList,
  Eye,
  FileText,
  History,
  LayoutDashboard,
  ScanEye,
  Settings,
  ShieldCheck,
  Users,
  WifiOff,
  Wifi,
} from "lucide-react";
import type { ReactNode } from "react";
import { useApp } from "@/state/AppStore";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, title: "Screening Dashboard" },
  { to: "/new-screening", label: "New Screening", icon: ScanEye, title: "New Screening" },
  { to: "/patients", label: "Patients", icon: Users, title: "Patients" },
  { to: "/history", label: "Screening History", icon: History, title: "Screening History" },
  { to: "/review", label: "Review Queue", icon: ClipboardList, title: "Clinical Review Queue" },
  { to: "/reports", label: "Reports", icon: FileText, title: "Reports" },
  { to: "/settings", label: "Settings", icon: Settings, title: "Settings" },
] as const;

function pageTitle(pathname: string) {
  if (pathname.startsWith("/review/")) return "Clinical Review";
  if (pathname.startsWith("/patients/")) return "Patient History";
  if (pathname.startsWith("/reports/")) return "Screening Report";
  return NAV.find((n) => n.to === pathname)?.title ?? "RetinaSentinella";
}

export function AppLayout({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { offline, setOffline, sync, screenings } = useApp();
  const pending = screenings.filter((s) => s.reviewStatus === "pending").length;

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="no-print sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        <div className="flex items-center gap-2.5 px-5 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
            <Eye className="h-5 w-5 text-primary-foreground" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight text-sidebar-foreground">
              RetinaSentinella
            </p>
            <p className="text-[10px] tracking-wide text-muted-foreground uppercase">
              Explainable AI Screening
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-0.5 px-3 py-2">
          {NAV.map(({ to, label, icon: Icon }) => {
            const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-sidebar-accent text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
                {to === "/review" && pending > 0 ? (
                  <span className="ml-auto rounded-full bg-destructive/10 px-1.5 py-0.5 text-[10px] font-semibold text-destructive">
                    {pending}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-sidebar-border px-4 py-4">
          <div className="rounded-lg border border-border bg-muted/50 p-3">
            <p className="mb-2 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
              System Status
            </p>
            <div className="space-y-1.5 text-xs">
              <Row label="Local AI" value="Ready" tone="success" />
              <Row label="Local Storage" value="Available" tone="success" />
              <Row
                label="Pending Sync"
                value={String(sync.pendingSync)}
                tone={sync.pendingSync ? "warning" : "success"}
              />
            </div>
          </div>

          <button
            onClick={() => setOffline(!offline)}
            className={cn(
              "flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
              offline
                ? "border-warning/40 bg-warning/10 text-warning-foreground"
                : "border-border bg-card text-muted-foreground hover:bg-muted",
            )}
          >
            {offline ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5" />}
            {offline ? "Offline Mode" : "Simulate Offline"}
          </button>

          <div className="flex items-center gap-2.5 rounded-lg px-1 py-1">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/15 text-accent">
              <CircleUser className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <p className="text-xs font-semibold text-foreground">Dr. A. Sharma</p>
              <p className="text-[10px] text-muted-foreground">Screening Clinician</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card/90 px-5 py-3 backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary lg:hidden">
              <Eye className="h-4 w-4 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-foreground">{pageTitle(pathname)}</h2>
              <p className="text-[11px] text-muted-foreground">
                Mumbai Central Screening Centre · Unit 04
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
                offline
                  ? "border-warning/30 bg-warning/10 text-warning-foreground"
                  : "border-success/25 bg-success/10 text-success",
              )}
            >
              <span
                className={cn("h-1.5 w-1.5 rounded-full", offline ? "bg-warning" : "bg-success")}
              />
              {offline ? "Offline Mode" : "Connected"}
            </span>
            <button className="relative rounded-lg p-2 text-muted-foreground hover:bg-muted">
              <Bell className="h-4 w-4" />
              {pending > 0 ? (
                <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-destructive" />
              ) : null}
            </button>
            <div className="hidden items-center gap-2 border-l border-border pl-3 sm:flex">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-accent/15 text-accent">
                <CircleUser className="h-4 w-4" />
              </div>
              <span className="text-xs font-medium text-foreground">Dr. A. Sharma</span>
            </div>
          </div>
        </header>

        {offline ? (
          <div className="no-print flex items-center gap-2 border-b border-warning/25 bg-warning/10 px-5 py-2 text-xs text-warning-foreground">
            <Activity className="h-3.5 w-3.5" />
            Core screening functions available locally. {sync.pendingSync} record(s) pending
            synchronisation.
          </div>
        ) : null}

        <main className="flex-1 px-5 py-6 lg:px-8">{children}</main>

        <footer className="no-print flex items-center gap-2 border-t border-border px-5 py-3 text-[11px] text-muted-foreground lg:px-8">
          <ShieldCheck className="h-3.5 w-3.5" />
          AI-assisted diabetic retinopathy screening support system — not a standalone diagnosis.
        </footer>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "success" | "warning";
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn("font-medium", tone === "success" ? "text-success" : "text-warning-foreground")}>
        {value}
      </span>
    </div>
  );
}
