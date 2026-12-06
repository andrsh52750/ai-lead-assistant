import type { Metadata } from "next";
import { ManagerWorkspace } from "@/components/manager-workspace";
import { isDatabaseAvailable } from "@/lib/db";
import { getAllLeads, type Lead } from "@/lib/models";
import { mockLeads } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Рабочая область менеджера — Нова Услуги",
};

export const dynamic = "force-dynamic";

async function getInitialLeads(): Promise<Lead[]> {
  if (await isDatabaseAvailable()) {
    try {
      return await getAllLeads();
    } catch (error) {
      console.error("Ошибка получения заявок:", error);
      return [];
    }
  }

  return mockLeads;
}

export default async function ManagerPage() {
  const leads = await getInitialLeads();

  return (
    <div className="container mx-auto px-4 py-10 sm:py-14">
      <ManagerWorkspace initialLeads={leads} />
    </div>
  );
}
