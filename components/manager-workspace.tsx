import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Inbox, Mail, Phone, User } from "lucide-react";
import {
  type Lead,
  type LeadPriority,
  type LeadStatus,
  priorityLabels,
  statusLabels,
} from "@/lib/models";

const statusStyles: Record<LeadStatus, string> = {
  new: "bg-blue-50 text-blue-700 border-blue-200",
  in_progress: "bg-amber-50 text-amber-700 border-amber-200",
  done: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

const priorityStyles: Record<LeadPriority, string> = {
  high: "bg-red-50 text-red-700 border-red-200",
  medium: "bg-slate-100 text-slate-700 border-slate-200",
  low: "bg-slate-50 text-slate-500 border-slate-200",
};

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

interface ManagerWorkspaceProps {
  leads: Lead[];
}

export function ManagerWorkspace({ leads }: ManagerWorkspaceProps) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Inbox className="h-5 w-5 text-muted-foreground" />
          <h2 className="text-xl font-semibold tracking-tight">
            Рабочая область менеджера
          </h2>
        </div>
        <Badge variant="outline" className="text-sm">
          {leads.length}{" "}
          {leads.length === 1
            ? "заявка"
            : leads.length < 5
              ? "заявки"
              : "заявок"}
        </Badge>
      </div>

      {leads.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-16 text-center space-y-3">
            <div className="flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <Inbox className="h-8 w-8 text-muted-foreground" />
              </div>
            </div>
            <p className="font-medium text-muted-foreground">Заявок пока нет</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {leads.map((lead) => (
            <Card key={lead.id}>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <User className="h-4 w-4 text-muted-foreground" />
                      {lead.clientName}
                    </CardTitle>
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      {isEmail(lead.contact) ? (
                        <Mail className="h-3.5 w-3.5" />
                      ) : (
                        <Phone className="h-3.5 w-3.5" />
                      )}
                      <span>{lead.contact}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className={statusStyles[lead.status]}>
                      {statusLabels[lead.status]}
                    </Badge>
                    <Badge
                      variant="outline"
                      className={priorityStyles[lead.priority]}
                    >
                      {priorityLabels[lead.priority]}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm leading-relaxed text-foreground/90">
                  {lead.message}
                </p>
                <p className="text-xs text-muted-foreground">
                  Получена {formatDate(lead.createdAt)}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
