import { Bot, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NewLeadForm } from "@/components/new-lead-form";
import { ManagerWorkspace } from "@/components/manager-workspace";
import { isDatabaseAvailable } from "@/lib/db";
import { getAllLeads, type Lead } from "@/lib/models";
import { mockLeads } from "@/lib/mock-data";

export const dynamic = "force-dynamic";

async function getLeads(): Promise<Lead[]> {
  if (await isDatabaseAvailable()) {
    try {
      return await getAllLeads();
    } catch {
      // fall through to mock data
    }
  }
  return mockLeads;
}

export default async function HomePage() {
  const leads = await getLeads();

  return (
    <div className="container mx-auto px-4 py-8 sm:py-12">
      <header className="mb-8 space-y-3 sm:mb-12">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10">
            <Bot className="h-4 w-4 text-primary" />
          </div>
          AI Lead Assistant
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          AI Lead Assistant
        </h1>
        <p className="max-w-2xl text-base text-muted-foreground sm:text-lg">
          Интеллектуальный помощник по обработке клиентских заявок.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] lg:items-start">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Plus className="h-5 w-5 text-primary" />
              Новая заявка
            </CardTitle>
          </CardHeader>
          <CardContent>
            <NewLeadForm />
          </CardContent>
        </Card>

        <ManagerWorkspace initialLeads={leads} />
      </div>
    </div>
  );
}
