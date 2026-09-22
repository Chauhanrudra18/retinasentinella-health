import { createFileRoute } from "@tanstack/react-router";
import { CloudUpload, Cpu, Database, Loader2, WifiOff } from "lucide-react";
import { useApp } from "@/state/AppStore";
import {
  Badge,
  Button,
  Card,
  CardHeader,
  Field,
  PageHeader,
  inputClass,
} from "@/components/ui/primitives";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — RetinaSentinella" },
      {
        name: "description",
        content: "Model configuration, offline mode and local data synchronisation settings.",
      },
      { property: "og:title", content: "Settings — RetinaSentinella" },
      {
        property: "og:description",
        content: "Model configuration, offline mode and local data synchronisation settings.",
      },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { settings, updateSettings, offline, setOffline, sync, syncNow, syncing } = useApp();

  return (
    <div>
      <PageHeader title="Settings" subtitle="Workstation configuration for this screening unit" />

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="AI Model Configuration"
            subtitle="Applies to new screenings on this workstation"
            icon={<Cpu className="h-4 w-4" />}
          />
          <div className="space-y-4 p-5">
            <Field label="Model Version">
              <select
                className={inputClass}
                value={settings.modelVersion}
                onChange={(e) => updateSettings({ modelVersion: e.target.value })}
              >
                <option>RetinaSentinella v2.4</option>
                <option>RetinaSentinella v2.3</option>
                <option>RetinaSentinella v2.2 (legacy)</option>
              </select>
            </Field>
            <Field label={`Confidence Threshold — ${Math.round(settings.threshold * 100)}%`}>
              <input
                type="range"
                min={50}
                max={95}
                step={1}
                value={settings.threshold * 100}
                onChange={(e) => updateSettings({ threshold: Number(e.target.value) / 100 })}
                className="w-full accent-[var(--color-accent)]"
              />
            </Field>
            <Field label="Re-check Policy">
              <select
                className={inputClass}
                value={settings.recheckPolicy}
                onChange={(e) => updateSettings({ recheckPolicy: e.target.value })}
              >
                <option>Single controlled re-check</option>
                <option>No automatic re-check</option>
              </select>
            </Field>
            <p className="text-[11px] text-muted-foreground">
              Demo configuration only — no real model weights are loaded in this prototype.
            </p>
          </div>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader
              title="Offline Mode"
              subtitle="Screening continues without network connectivity"
              icon={<WifiOff className="h-4 w-4" />}
              action={
                offline ? <Badge tone="warning">Offline</Badge> : <Badge tone="success">Connected</Badge>
              }
            />
            <div className="space-y-3 p-5 text-sm">
              <p className="text-muted-foreground">
                In offline mode, image quality checks, grading, lesion analysis and report generation all run
                locally. New records are queued for synchronisation.
              </p>
              <Button variant={offline ? "success" : "outline"} onClick={() => setOffline(!offline)}>
                {offline ? "Return Online" : "Simulate Offline Mode"}
              </Button>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Local Data & Sync"
              subtitle="Records stored on this workstation"
              icon={<Database className="h-4 w-4" />}
            />
            <div className="space-y-4 p-5">
              <div className="grid grid-cols-3 gap-3 text-center">
                {[
                  ["Local Records", String(sync.localRecords)],
                  ["Pending Sync", String(sync.pendingSync)],
                  ["Last Sync", sync.lastSync],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-lg border border-border bg-muted/40 p-3">
                    <p className="text-[11px] text-muted-foreground">{k}</p>
                    <p className="mt-1 text-sm font-semibold text-foreground">{v}</p>
                  </div>
                ))}
              </div>
              <Button disabled={syncing || offline} onClick={() => void syncNow()}>
                {syncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <CloudUpload className="h-4 w-4" />}
                {syncing ? "Synchronising…" : "Sync Now"}
              </Button>
              {offline ? (
                <p className="text-[11px] text-warning-foreground">
                  Synchronisation is unavailable while offline mode is active.
                </p>
              ) : null}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
