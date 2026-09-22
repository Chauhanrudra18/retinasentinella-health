import { useMemo, useState } from "react";
import { Maximize2, Minus, Plus, RotateCcw, X } from "lucide-react";
import type { ExplainabilityResult, Lesion } from "@/lib/types";
import { LESION_META } from "@/lib/types";
import { cn } from "@/lib/utils";

export type ViewerLayer = "lesions" | "segmentation" | "gradcam" | "labels";

function blobPath(l: Lesion) {
  const pts = 9;
  let d = "";
  for (let i = 0; i < pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const wobble = 0.72 + ((Math.sin(i * 3.1 + l.cx) + 1) / 2) * 0.6;
    const rr = l.r * 1.55 * wobble;
    const x = l.cx + Math.cos(a) * rr;
    const y = l.cy + Math.sin(a) * rr;
    d += `${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)} `;
  }
  return `${d}Z`;
}

interface Props {
  src: string;
  alt?: string | undefined;
  lesions?: Lesion[] | undefined;
  explainability?: ExplainabilityResult | undefined;
  layers: Record<ViewerLayer, boolean>;
  className?: string | undefined;
  /** hide zoom / fullscreen chrome (used for small side-by-side panels) */
  compact?: boolean | undefined;
  caption?: string | undefined;
}

export function FundusViewer({
  src,
  alt = "Fundus image",
  lesions = [],
  explainability,
  layers,
  className,
  compact,
  caption,
}: Props) {
  const [zoom, setZoom] = useState(1);
  const [full, setFull] = useState(false);
  const gradId = useMemo(() => `heat-${Math.random().toString(36).slice(2, 8)}`, []);

  const body = (
    <div className={cn("relative aspect-square w-full overflow-hidden rounded-lg bg-black", className)}>
      <div
        className="absolute inset-0 origin-center transition-transform duration-200"
        style={{ transform: `scale(${zoom})` }}
      >
        <img src={src} alt={alt} className="h-full w-full object-cover" />
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <radialGradient id={gradId}>
              <stop offset="0%" stopColor="#ff1f1f" stopOpacity="0.72" />
              <stop offset="45%" stopColor="#ffb300" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#ffe600" stopOpacity="0" />
            </radialGradient>
          </defs>

          {layers.gradcam && explainability
            ? explainability.gradcam.map((g, i) => (
                <circle key={i} cx={g.cx} cy={g.cy} r={g.r} fill={`url(#${gradId})`} opacity={g.intensity} />
              ))
            : null}

          {layers.segmentation
            ? lesions.map((l) => (
                <path
                  key={`seg-${l.id}`}
                  d={blobPath(l)}
                  fill={LESION_META[l.type].color}
                  fillOpacity={0.45}
                  stroke={LESION_META[l.type].color}
                  strokeWidth={0.3}
                  strokeOpacity={0.9}
                />
              ))
            : null}

          {layers.lesions
            ? lesions.map((l) => (
                <g key={`les-${l.id}`}>
                  <circle
                    cx={l.cx}
                    cy={l.cy}
                    r={l.r + 1.1}
                    fill="none"
                    stroke={LESION_META[l.type].color}
                    strokeWidth={0.45}
                    opacity={0.85}
                  />
                  <circle
                    cx={l.cx}
                    cy={l.cy}
                    r={l.r}
                    fill={LESION_META[l.type].color}
                    fillOpacity={l.type === "microaneurysm" ? 0.85 : 0.35}
                    stroke={LESION_META[l.type].color}
                    strokeWidth={0.35}
                  />
                  {layers.labels ? (
                    <text
                      x={l.cx + l.r + 1.4}
                      y={l.cy + 0.8}
                      fontSize={1.9}
                      fill="#ffffff"
                      stroke="#000000"
                      strokeWidth={0.25}
                      paintOrder="stroke"
                    >
                      {LESION_META[l.type].label}
                    </text>
                  ) : null}
                </g>
              ))
            : null}
        </svg>
      </div>

      {caption ? (
        <span className="absolute top-2 left-2 rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-medium tracking-wide text-white uppercase">
          {caption}
        </span>
      ) : null}

      {!compact ? (
        <div className="no-print absolute right-2 bottom-2 flex items-center gap-1 rounded-lg bg-black/55 p-1 backdrop-blur">
          <button
            onClick={() => setZoom((z) => Math.max(1, +(z - 0.25).toFixed(2)))}
            className="rounded p-1.5 text-white/90 hover:bg-white/15"
            aria-label="Zoom out"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="px-1 text-[11px] text-white/90 tabular-nums">{zoom.toFixed(2)}×</span>
          <button
            onClick={() => setZoom((z) => Math.min(3, +(z + 0.25).toFixed(2)))}
            className="rounded p-1.5 text-white/90 hover:bg-white/15"
            aria-label="Zoom in"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setZoom(1)}
            className="rounded p-1.5 text-white/90 hover:bg-white/15"
            aria-label="Reset zoom"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setFull(true)}
            className="rounded p-1.5 text-white/90 hover:bg-white/15"
            aria-label="Fullscreen"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}
    </div>
  );

  return (
    <>
      {body}
      {full ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-6">
          <div className="relative max-h-full w-full max-w-3xl">
            <button
              onClick={() => setFull(false)}
              className="absolute -top-10 right-0 flex items-center gap-1 text-sm text-white/90 hover:text-white"
            >
              <X className="h-4 w-4" /> Close
            </button>
            <FundusViewer
              src={src}
              alt={alt}
              lesions={lesions}
              explainability={explainability}
              layers={layers}
              compact
              caption={caption}
            />
          </div>
        </div>
      ) : null}
    </>
  );
}

export function LesionLegend({ types }: { types?: (keyof typeof LESION_META)[] }) {
  const list = types ?? (Object.keys(LESION_META) as (keyof typeof LESION_META)[]);
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      {list.map((t) => (
        <span key={t} className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span
            className="h-2.5 w-2.5 rounded-full border border-black/20"
            style={{ backgroundColor: LESION_META[t].color }}
          />
          {LESION_META[t].label}
        </span>
      ))}
    </div>
  );
}

export function LayerToggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded border-input accent-[var(--color-accent)]"
      />
      {label}
    </label>
  );
}
