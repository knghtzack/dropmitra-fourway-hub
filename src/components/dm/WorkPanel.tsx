import type { LucideIcon } from "lucide-react";
import { Check, CloudOff, LoaderCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useDM } from "@/lib/store";

export function SyncControl() {
  const { syncStatus, refresh, lastSyncedAt } = useDM();
  const busy = syncStatus === "connecting" || syncStatus === "saving";
  const offline = syncStatus === "offline";
  const label = offline ? "Offline — retry" : busy ? "Syncing" : "Live sync";
  return (
    <Button
      variant="ghost"
      size="sm"
      className={cn("h-8 gap-1.5 px-2 text-xs", offline && "text-destructive")}
      onClick={() => void refresh()}
      disabled={busy}
      aria-label={offline ? "Retry backend sync" : "Refresh panel data"}
      title={
        lastSyncedAt ? `Last synced ${new Date(lastSyncedAt).toLocaleTimeString("en-IN")}` : label
      }
    >
      {busy ? (
        <LoaderCircle className="size-4 animate-spin" />
      ) : offline ? (
        <CloudOff className="size-4" />
      ) : (
        <Check className="size-4 text-success" />
      )}
      <span className="hidden min-[420px]:inline">{label}</span>
      {!busy && <RefreshCw className="size-3 opacity-60" />}
    </Button>
  );
}

export function PanelMetric({
  icon: Icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint?: string;
  tone?: "good" | "bad" | "primary" | undefined;
}) {
  return (
    <div className="min-w-0 rounded-2xl border bg-card p-3 shadow-sm sm:p-4">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground sm:text-sm">
        <Icon className="size-4 shrink-0" />
        <span className="truncate">{label}</span>
      </div>
      <div
        className={cn(
          "mt-1 truncate font-display text-xl font-bold sm:text-2xl",
          tone === "good" && "text-success",
          tone === "bad" && "text-destructive",
          tone === "primary" && "text-primary",
        )}
      >
        {value}
      </div>
      {hint && <div className="mt-0.5 truncate text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}

export function EmptyPanel({
  icon: Icon,
  title,
  text,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed bg-card px-5 py-10 text-center">
      <div className="mx-auto grid size-12 place-items-center rounded-full bg-muted">
        <Icon className="size-6 text-muted-foreground" />
      </div>
      <h3 className="mt-3 font-display text-lg font-bold">{title}</h3>
      <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

export const formatDayTime = (time: number) =>
  new Date(time).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
export const formatTime = (time: number) =>
  new Date(time).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
