"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  Briefcase,
  CalendarClock,
  Inbox,
  Mail,
  MessageSquareText,
  Phone,
  Sparkles,
  User,
} from "lucide-react";
import {
  type Lead,
  type LeadPriority,
  type LeadStatus,
  priorityLabels,
  statusLabels,
} from "@/lib/models";

const statusStyles: Record<LeadStatus, string> = {
  new: "bg-blue-50 text-blue-700 border-blue-200",
  in_progress: "bg-violet-50 text-violet-700 border-violet-200",
  done: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

const priorityStyles: Record<LeadPriority, string> = {
  high: "bg-red-50 text-red-700 border-red-200",
  medium: "bg-amber-50 text-amber-700 border-amber-200",
  low: "bg-slate-50 text-slate-600 border-slate-200",
};

const statusOptions: LeadStatus[] = ["new", "in_progress", "done"];
const priorityOptions: LeadPriority[] = ["high", "medium", "low"];

const REFRESH_INTERVAL_MS = 10000;

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function isEmail(contact: string) {
  return contact.includes("@");
}

function sortLeads(leads: Lead[]) {
  return [...leads].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

function leadsEqual(a: Lead[], b: Lead[]) {
  if (a.length !== b.length) return false;
  return a.every(
    (lead, index) =>
      lead.id === b[index]?.id &&
      lead.status === b[index]?.status &&
      lead.priority === b[index]?.priority
  );
}

function LeadAiBlocks() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="rounded-md border border-dashed bg-muted/30 p-3">
        <div className="mb-1.5 flex items-center gap-1.5 text-sm font-medium">
          <Sparkles className="h-4 w-4 shrink-0 text-muted-foreground" />
          Результат AI-анализа
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Анализ ещё не выполнен. AI-обработка будет подключена на следующем
          этапе.
        </p>
      </div>
      <div className="rounded-md border border-dashed bg-muted/30 p-3">
        <div className="mb-1.5 flex items-center gap-1.5 text-sm font-medium">
          <MessageSquareText className="h-4 w-4 shrink-0 text-muted-foreground" />
          Подготовленный ответ клиенту
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Ответ ещё не подготовлен. Готовый ответ появится здесь после
          подключения AI.
        </p>
      </div>
    </div>
  );
}

interface LeadControlsProps {
  lead: Lead;
  isSaving: boolean;
  onUpdate: (
    id: string,
    changes: Partial<Pick<Lead, "status" | "priority">>
  ) => void;
}

function LeadControls({ lead, isSaving, onUpdate }: LeadControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1.5">
        <span className="text-xs text-muted-foreground">Статус</span>
        <Select
          items={statusLabels}
          value={lead.status}
          onValueChange={(value) =>
            onUpdate(lead.id, { status: value as LeadStatus })
          }
          disabled={isSaving}
        >
          <SelectTrigger
            size="sm"
            aria-label="Статус заявки"
            className={statusStyles[lead.status]}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {statusOptions.map((status) => (
              <SelectItem key={status} value={status}>
                {statusLabels[status]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center gap-1.5">
        <span className="text-xs text-muted-foreground">Приоритет</span>
        <Select
          items={priorityLabels}
          value={lead.priority}
          onValueChange={(value) =>
            onUpdate(lead.id, { priority: value as LeadPriority })
          }
          disabled={isSaving}
        >
          <SelectTrigger
            size="sm"
            aria-label="Приоритет заявки"
            className={priorityStyles[lead.priority]}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {priorityOptions.map((priority) => (
              <SelectItem key={priority} value={priority}>
                {priorityLabels[priority]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {isSaving && (
        <span className="text-xs text-muted-foreground">Сохранение...</span>
      )}
    </div>
  );
}

interface ManagerWorkspaceProps {
  initialLeads: Lead[];
}

export function ManagerWorkspace({ initialLeads }: ManagerWorkspaceProps) {
  const [leads, setLeads] = useState<Lead[]>(sortLeads(initialLeads));
  const [syncedInitial, setSyncedInitial] = useState(initialLeads);
  const [isInitialLoading, setIsInitialLoading] = useState(false);
  const [savingIds, setSavingIds] = useState<string[]>([]);
  const isMountedRef = useRef(true);

  if (initialLeads !== syncedInitial) {
    setSyncedInitial(initialLeads);
    const next = sortLeads(initialLeads);
    setLeads((current) => (leadsEqual(current, next) ? current : next));
  }

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const refreshLeads = useCallback(async () => {
    try {
      const response = await fetch("/api/leads", { cache: "no-store" });
      if (!response.ok) return;
      const data = (await response.json()) as Lead[];
      if (!isMountedRef.current) return;
      const next = sortLeads(data);
      setLeads((current) => (leadsEqual(current, next) ? current : next));
    } catch {
      // keep the current list if refresh fails
    }
  }, []);

  useEffect(() => {
    const interval = window.setInterval(refreshLeads, REFRESH_INTERVAL_MS);
    const handleFocus = () => {
      void refreshLeads();
    };
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleFocus);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleFocus);
    };
  }, [refreshLeads]);

  const handleManualRefresh = async () => {
    setIsInitialLoading(true);
    await refreshLeads();
    setIsInitialLoading(false);
  };

  const handleUpdate = async (
    id: string,
    changes: Partial<Pick<Lead, "status" | "priority">>
  ) => {
    const previous = leads.find((lead) => lead.id === id);
    if (!previous) return;

    setLeads((current) =>
      current.map((lead) => (lead.id === id ? { ...lead, ...changes } : lead))
    );
    setSavingIds((current) =>
      current.includes(id) ? current : [...current, id]
    );

    try {
      const response = await fetch(`/api/leads?id=${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });

      if (!response.ok) {
        throw new Error("update failed");
      }

      const updated = (await response.json()) as Lead;
      if (!isMountedRef.current) return;
      setLeads((current) =>
        current.map((lead) => (lead.id === id ? { ...lead, ...updated } : lead))
      );
      toast.success("Изменения сохранены");
    } catch {
      if (isMountedRef.current) {
        setLeads((current) =>
          current.map((lead) => (lead.id === id ? previous : lead))
        );
        toast.error("Не удалось сохранить изменения");
      }
    } finally {
      if (isMountedRef.current) {
        setSavingIds((current) => current.filter((savedId) => savedId !== id));
      }
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Inbox className="h-5 w-5 text-muted-foreground" />
          <h2 className="text-xl font-semibold tracking-tight">
            Рабочая область менеджера
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden text-xs text-muted-foreground sm:inline">
            Обновляется автоматически
          </span>
          <Badge variant="outline" className="text-sm">
            {leads.length}{" "}
            {leads.length === 1
              ? "заявка"
              : leads.length < 5
                ? "заявки"
                : "заявок"}
          </Badge>
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={isInitialLoading}
            aria-label="Обновить список заявок"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-input text-muted-foreground transition-colors hover:bg-muted disabled:opacity-50"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`h-4 w-4 ${isInitialLoading ? "animate-spin" : ""}`}
              aria-hidden="true"
            >
              <path d="M21 12a9 9 0 1 1-2.64-6.36" />
              <path d="M21 3v6h-6" />
            </svg>
          </button>
        </div>
      </div>

      {isInitialLoading && leads.length === 0 ? (
        <div className="space-y-3">
          {[0, 1].map((index) => (
            <Card key={index}>
              <CardHeader className="pb-3">
                <Skeleton className="h-5 w-40" />
              </CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : leads.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="space-y-3 py-16 text-center">
            <div className="flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <Inbox className="h-8 w-8 text-muted-foreground" />
              </div>
            </div>
            <p className="font-medium text-muted-foreground">Заявок пока нет</p>
            <p className="text-sm text-muted-foreground">
              Новые заявки появятся здесь автоматически.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {leads.map((lead) => (
            <Card key={lead.id} className="card-hover">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <User className="h-4 w-4 shrink-0 text-muted-foreground" />
                      <span className="truncate">{lead.clientName}</span>
                    </CardTitle>
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      {isEmail(lead.contact) ? (
                        <Mail className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <Phone className="h-3.5 w-3.5 shrink-0" />
                      )}
                      <span className="break-all">{lead.contact}</span>
                    </div>
                  </div>
                  <LeadControls
                    lead={lead}
                    isSaving={savingIds.includes(lead.id)}
                    onUpdate={handleUpdate}
                  />
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-1.5 text-sm">
                  <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="font-medium">{lead.service}</span>
                </div>
                <p className="text-sm leading-relaxed break-words text-foreground/90">
                  {lead.message}
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span>Получена {formatDate(lead.createdAt)}</span>
                  {lead.deadline && (
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarClock className="h-3.5 w-3.5 shrink-0" />
                      Желаемые сроки: {lead.deadline}
                    </span>
                  )}
                </div>
                <LeadAiBlocks />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
