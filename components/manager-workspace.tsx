"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  Briefcase,
  CalendarClock,
  ChevronRight,
  CircleDot,
  Inbox,
  LayoutGrid,
  Mail,
  MessageSquareText,
  Phone,
  RadioTower,
  RefreshCw,
  Search,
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

const statusDotStyles: Record<LeadStatus, string> = {
  new: "bg-blue-500",
  in_progress: "bg-violet-500",
  done: "bg-emerald-500",
};

const priorityDotStyles: Record<LeadPriority, string> = {
  high: "bg-red-500",
  medium: "bg-amber-500",
  low: "bg-slate-400",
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

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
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
      lead.priority === b[index]?.priority &&
      lead.aiAnalysis?.analyzedAt === b[index]?.aiAnalysis?.analyzedAt
  );
}

function pluralize(count: number, one: string, few: string, many: string) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few;
  return many;
}

interface MetricCardProps {
  label: string;
  value: number;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}

function MetricCard({
  label,
  value,
  hint,
  icon: Icon,
  accent,
}: MetricCardProps) {
  return (
    <Card
      size="sm"
      className="gap-2 px-4 py-4 ring-foreground/5 transition-colors hover:ring-foreground/15"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">
          {label}
        </span>
        <span
          className={`flex h-7 w-7 items-center justify-center rounded-md ${accent}`}
        >
          <Icon className="h-3.5 w-3.5" />
        </span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-semibold tabular-nums tracking-tight">
          {value}
        </span>
        <span className="text-xs text-muted-foreground">{hint}</span>
      </div>
    </Card>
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
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex flex-col gap-1">
        <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          Статус
        </span>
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
            className={`min-w-32 ${statusStyles[lead.status]}`}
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
      <div className="flex flex-col gap-1">
        <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          Приоритет
        </span>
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
            className={`min-w-32 ${priorityStyles[lead.priority]}`}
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
      <span className="text-xs text-muted-foreground">
        {isSaving ? "Сохранение..." : "Изменения сохраняются автоматически"}
      </span>
    </div>
  );
}

interface LeadAiBlocksProps {
  lead: Lead;
  isAnalyzing: boolean;
  onAnalyze: (lead: Lead, force?: boolean) => void;
}

function LeadAiBlocks({ lead, isAnalyzing, onAnalyze }: LeadAiBlocksProps) {
  const analysis = lead.aiAnalysis;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          size="sm"
          onClick={() => onAnalyze(lead, Boolean(analysis))}
          disabled={isAnalyzing}
        >
          <Sparkles className="h-4 w-4" />
          {isAnalyzing
            ? "AI анализирует..."
            : analysis
              ? "Запустить анализ заново"
              : "Запустить AI-анализ"}
        </Button>
        {analysis ? (
          <span className="text-xs text-muted-foreground">
            Проанализировано {formatDateTime(analysis.analyzedAt)}
          </span>
        ) : null}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border bg-muted/30 p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium">
            <Sparkles className="h-4 w-4 shrink-0 text-electric" />
            Результат AI-анализа
          </div>
          {analysis ? (
            <div className="space-y-3">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                  Краткая суть обращения
                </p>
                <p className="mt-1 text-sm leading-relaxed text-foreground/90">
                  {analysis.summary}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                  Потребность клиента
                </p>
                <p className="mt-1 text-sm leading-relaxed text-foreground/90">
                  {analysis.need}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                  Рекомендуемый приоритет
                </p>
                <p className="mt-1 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${priorityStyles[analysis.priority]}`}
                  >
                    {priorityLabels[analysis.priority]}
                  </span>
                  {analysis.priorityReason ? (
                    <span className="text-xs text-muted-foreground">
                      {analysis.priorityReason}
                    </span>
                  ) : null}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                  Следующий шаг менеджера
                </p>
                <p className="mt-1 text-sm leading-relaxed text-foreground/90">
                  {analysis.nextStep}
                </p>
              </div>
            </div>
          ) : (
            <>
              <p className="text-sm font-medium text-foreground">
                {isAnalyzing
                  ? "AI анализирует обращение..."
                  : "AI-анализ ещё не выполнен"}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Нажмите «Запустить AI-анализ», чтобы получить структурированный
                разбор обращения.
              </p>
            </>
          )}
        </div>

        <div className="rounded-lg border bg-muted/30 p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium">
            <MessageSquareText className="h-4 w-4 shrink-0 text-electric" />
            Подготовленный ответ клиенту
          </div>
          {analysis ? (
            <p className="rounded-md border bg-background p-3 text-sm leading-relaxed break-words whitespace-pre-wrap text-foreground/90">
              {analysis.draftReply}
            </p>
          ) : (
            <>
              <p className="text-sm font-medium text-foreground">
                {isAnalyzing
                  ? "Готовим черновик ответа..."
                  : "Ответ ещё не подготовлен"}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Черновик ответа появится здесь после AI-анализа заявки.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

interface LeadListItemProps {
  lead: Lead;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

function LeadListItem({ lead, isSelected, onSelect }: LeadListItemProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(lead.id)}
      aria-current={isSelected}
      className={`w-full rounded-lg border p-3 text-left transition-colors ${
        isSelected
          ? "border-electric/40 bg-electric/5 ring-1 ring-electric/20"
          : "border-transparent bg-card hover:bg-muted/50"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{lead.clientName}</p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {lead.service}
          </p>
        </div>
        <ChevronRight
          className={`h-4 w-4 shrink-0 ${
            isSelected ? "text-electric" : "text-muted-foreground/50"
          }`}
        />
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium">
          <span
            className={`h-1.5 w-1.5 rounded-full ${statusDotStyles[lead.status]}`}
          />
          {statusLabels[lead.status]}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium">
          <span
            className={`h-1.5 w-1.5 rounded-full ${priorityDotStyles[lead.priority]}`}
          />
          {priorityLabels[lead.priority]}
        </span>
        <span className="ml-auto text-[11px] text-muted-foreground">
          {formatDate(lead.createdAt)}
        </span>
      </div>
    </button>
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
  const [analyzingIds, setAnalyzingIds] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(
    sortLeads(initialLeads)[0]?.id ?? null
  );
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<LeadPriority | "all">(
    "all"
  );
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

  const metrics = useMemo(
    () => ({
      total: leads.length,
      newCount: leads.filter((lead) => lead.status === "new").length,
      inProgressCount: leads.filter((lead) => lead.status === "in_progress")
        .length,
      doneCount: leads.filter((lead) => lead.status === "done").length,
      highPriorityCount: leads.filter((lead) => lead.priority === "high")
        .length,
    }),
    [leads]
  );

  const filteredLeads = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return leads.filter((lead) => {
      if (statusFilter !== "all" && lead.status !== statusFilter) return false;
      if (priorityFilter !== "all" && lead.priority !== priorityFilter)
        return false;
      if (!normalizedQuery) return true;
      return (
        lead.clientName.toLowerCase().includes(normalizedQuery) ||
        lead.contact.toLowerCase().includes(normalizedQuery) ||
        lead.service.toLowerCase().includes(normalizedQuery) ||
        lead.message.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [leads, query, statusFilter, priorityFilter]);

  const selectedLead =
    leads.find((lead) => lead.id === selectedId) ?? filteredLeads[0] ?? null;

  useEffect(() => {
    if (selectedId && leads.some((lead) => lead.id === selectedId)) return;
    setSelectedId(filteredLeads[0]?.id ?? leads[0]?.id ?? null);
  }, [leads, filteredLeads, selectedId]);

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

  const isSavingSelected = selectedLead
    ? savingIds.includes(selectedLead.id)
    : false;

  const handleAnalyze = async (lead: Lead, force = false) => {
    setAnalyzingIds((current) =>
      current.includes(lead.id) ? current : [...current, lead.id]
    );
    const toastId = toast.loading("AI анализирует заявку...");

    try {
      const response = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId: lead.id,
          clientName: lead.clientName,
          contact: lead.contact,
          service: lead.service,
          deadline: lead.deadline,
          message: lead.message,
          force,
        }),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
          reason?: string;
        } | null;
        if (response.status === 503) {
          throw new Error(
            data?.reason === "missing_credentials"
              ? "AI не настроен: не заданы переменные окружения"
              : "AI-анализ временно недоступен"
          );
        }
        throw new Error(data?.error ?? "Не удалось выполнить AI-анализ");
      }

      const data = (await response.json()) as { lead: Lead };
      if (!isMountedRef.current) return;
      setLeads((current) =>
        current.map((item) =>
          item.id === lead.id ? { ...item, ...data.lead } : item
        )
      );
      toast.success("AI-анализ готов", { id: toastId });
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Не удалось выполнить AI-анализ",
        { id: toastId }
      );
    } finally {
      if (isMountedRef.current) {
        setAnalyzingIds((current) =>
          current.filter((analyzedId) => analyzedId !== lead.id)
        );
      }
    }
  };

  const isAnalyzingSelected = selectedLead
    ? analyzingIds.includes(selectedLead.id)
    : false;

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-2xl bg-graphite text-graphite-foreground">
        <div className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-electric text-electric-foreground">
              <RadioTower className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold tracking-tight">
                AI Lead Assistant
              </p>
              <p className="text-xs text-white/60">Рабочая область менеджера</p>
            </div>
          </div>
          <nav
            aria-label="Навигация"
            className="flex items-center gap-1 text-sm"
          >
            <span className="rounded-md bg-white/10 px-3 py-1.5 font-medium text-white">
              Заявки
            </span>
            <Link
              href="/"
              className="rounded-md px-3 py-1.5 font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              Клиентский сайт
            </Link>
          </nav>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <MetricCard
          label="Всего заявок"
          value={metrics.total}
          hint={pluralize(metrics.total, "заявка", "заявки", "заявок")}
          icon={LayoutGrid}
          accent="bg-graphite/10 text-graphite"
        />
        <MetricCard
          label="Новые"
          value={metrics.newCount}
          hint="ожидают"
          icon={Inbox}
          accent="bg-blue-100 text-blue-700"
        />
        <MetricCard
          label="В работе"
          value={metrics.inProgressCount}
          hint="в процессе"
          icon={CircleDot}
          accent="bg-violet-100 text-violet-700"
        />
        <MetricCard
          label="Обработаны"
          value={metrics.doneCount}
          hint="закрыты"
          icon={MessageSquareText}
          accent="bg-emerald-100 text-emerald-700"
        />
        <MetricCard
          label="Высокий приоритет"
          value={metrics.highPriorityCount}
          hint="требуют внимания"
          icon={Sparkles}
          accent="bg-red-100 text-red-700"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:items-start">
        <Card className="gap-3 p-3">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Поиск по имени, контакту, услуге"
                aria-label="Поиск заявок"
                className="pl-8"
              />
            </div>
            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={isInitialLoading}
              aria-label="Обновить список заявок"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-input text-muted-foreground transition-colors hover:bg-muted disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${isInitialLoading ? "animate-spin" : ""}`}
              />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Select
              items={{ all: "Все статусы", ...statusLabels }}
              value={statusFilter}
              onValueChange={(value) =>
                setStatusFilter(value as LeadStatus | "all")
              }
            >
              <SelectTrigger aria-label="Фильтр по статусу" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все статусы</SelectItem>
                {statusOptions.map((status) => (
                  <SelectItem key={status} value={status}>
                    {statusLabels[status]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              items={{ all: "Все приоритеты", ...priorityLabels }}
              value={priorityFilter}
              onValueChange={(value) =>
                setPriorityFilter(value as LeadPriority | "all")
              }
            >
              <SelectTrigger
                aria-label="Фильтр по приоритету"
                className="w-full"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Все приоритеты</SelectItem>
                {priorityOptions.map((priority) => (
                  <SelectItem key={priority} value={priority}>
                    {priorityLabels[priority]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Separator />

          <div className="flex items-center justify-between px-1 text-xs text-muted-foreground">
            <span>
              {filteredLeads.length}{" "}
              {pluralize(filteredLeads.length, "заявка", "заявки", "заявок")}
            </span>
            <span>Обновляется автоматически</span>
          </div>

          {isInitialLoading && leads.length === 0 ? (
            <div className="space-y-2">
              {[0, 1, 2].map((index) => (
                <div key={index} className="space-y-2 rounded-lg border p-3">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-24" />
                </div>
              ))}
            </div>
          ) : leads.length === 0 ? (
            <div className="space-y-3 py-12 text-center">
              <div className="flex justify-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                  <Inbox className="h-7 w-7 text-muted-foreground" />
                </div>
              </div>
              <p className="font-medium text-muted-foreground">
                Заявок пока нет
              </p>
              <p className="text-sm text-muted-foreground">
                Новые заявки появятся здесь автоматически.
              </p>
            </div>
          ) : filteredLeads.length === 0 ? (
            <div className="space-y-2 py-10 text-center">
              <Search className="mx-auto h-6 w-6 text-muted-foreground" />
              <p className="text-sm font-medium text-muted-foreground">
                Ничего не найдено
              </p>
              <p className="text-xs text-muted-foreground">
                Измените поиск или сбросьте фильтры.
              </p>
            </div>
          ) : (
            <div className="flex max-h-[560px] flex-col gap-1 overflow-y-auto lg:max-h-[calc(100vh-22rem)]">
              {filteredLeads.map((lead) => (
                <LeadListItem
                  key={lead.id}
                  lead={lead}
                  isSelected={selectedLead?.id === lead.id}
                  onSelect={setSelectedId}
                />
              ))}
            </div>
          )}
        </Card>

        <Card className="gap-0 p-0">
          {selectedLead ? (
            <div className="flex flex-col">
              <div className="border-b px-4 py-4 sm:px-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight">
                      <User className="h-4 w-4 shrink-0 text-muted-foreground" />
                      <span className="break-words">
                        {selectedLead.clientName}
                      </span>
                    </h2>
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      {isEmail(selectedLead.contact) ? (
                        <Mail className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <Phone className="h-3.5 w-3.5 shrink-0" />
                      )}
                      <span className="break-all">{selectedLead.contact}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-start gap-1 text-xs text-muted-foreground sm:items-end">
                    <span>
                      Получена {formatDateTime(selectedLead.createdAt)}
                    </span>
                    <span className="font-mono text-[11px]">
                      ID: {selectedLead.id}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-5 px-4 py-5 sm:px-5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border bg-muted/30 p-3">
                    <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                      <Briefcase className="h-3.5 w-3.5" />
                      Интересующая услуга
                    </p>
                    <p className="mt-1.5 text-sm font-medium">
                      {selectedLead.service}
                    </p>
                  </div>
                  <div className="rounded-lg border bg-muted/30 p-3">
                    <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                      <CalendarClock className="h-3.5 w-3.5" />
                      Желаемые сроки
                    </p>
                    <p className="mt-1.5 text-sm font-medium">
                      {selectedLead.deadline?.trim()
                        ? selectedLead.deadline
                        : "Не указаны"}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                    Текст обращения
                  </p>
                  <p className="rounded-lg border bg-background p-4 text-sm leading-relaxed break-words whitespace-pre-wrap text-foreground/90">
                    {selectedLead.message}
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                    Статус и приоритет
                  </p>
                  <LeadControls
                    lead={selectedLead}
                    isSaving={isSavingSelected}
                    onUpdate={handleUpdate}
                  />
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                    Обработка AI
                  </p>
                  <LeadAiBlocks
                    lead={selectedLead}
                    isAnalyzing={isAnalyzingSelected}
                    onAnalyze={handleAnalyze}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 px-6 py-20 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <Inbox className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="font-medium text-muted-foreground">
                Заявка не выбрана
              </p>
              <p className="max-w-sm text-sm text-muted-foreground">
                Выберите заявку из списка слева, чтобы увидеть подробную
                информацию, статус, приоритет и результаты обработки.
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
