import { NextRequest, NextResponse } from "next/server";
import { isDatabaseAvailable } from "@/lib/db";
import {
  createLead,
  getAllLeads,
  saveLeadIntegrations,
  updateLead,
} from "@/lib/models";
import { mockLeads } from "@/lib/mock-data";
import { createLeadSchema, updateLeadSchema } from "@/lib/validation";
import {
  getManagerPanelUrl,
  syncLeadOnCreate,
} from "@/lib/server/integrations";

export async function GET() {
  const dbAvailable = await isDatabaseAvailable();

  if (dbAvailable) {
    try {
      const leads = await getAllLeads();
      return NextResponse.json(leads);
    } catch (error) {
      console.error("Ошибка получения заявок:", error);
      return NextResponse.json(
        { error: "Ошибка получения данных из DynamoDB" },
        { status: 500 }
      );
    }
  }

  return NextResponse.json(mockLeads);
}

export async function POST(request: NextRequest) {
  const dbAvailable = await isDatabaseAvailable();

  if (!dbAvailable) {
    return NextResponse.json(
      { error: "База данных недоступна в статическом режиме" },
      { status: 503 }
    );
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Некорректные данные" }, { status: 400 });
  }

  const parsed = createLeadSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Проверьте заполнение полей",
        details: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  try {
    const lead = await createLead({
      id: crypto.randomUUID(),
      ...parsed.data,
    });

    // Внешние интеграции не должны блокировать сохранение заявки.
    try {
      const integrations = await syncLeadOnCreate(lead, getManagerPanelUrl());
      if (integrations) {
        const updated = await saveLeadIntegrations(lead.id, integrations);
        return NextResponse.json(updated, { status: 201 });
      }
    } catch (integrationError) {
      console.error("Ошибка внешних интеграций заявки:", integrationError);
    }

    return NextResponse.json(lead, { status: 201 });
  } catch (error) {
    console.error("Ошибка создания заявки:", error);
    return NextResponse.json(
      { error: "Ошибка создания заявки" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const dbAvailable = await isDatabaseAvailable();

  if (!dbAvailable) {
    return NextResponse.json(
      { error: "База данных недоступна в статическом режиме" },
      { status: 503 }
    );
  }

  const id = request.nextUrl.searchParams.get("id");

  if (!id) {
    return NextResponse.json(
      { error: "Не указан идентификатор заявки" },
      { status: 400 }
    );
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Некорректные данные" }, { status: 400 });
  }

  const parsed = updateLeadSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Некорректные данные",
        details: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  try {
    const lead = await updateLead(id, parsed.data);
    return NextResponse.json(lead);
  } catch (error) {
    if (
      error instanceof Error &&
      error.name === "ConditionalCheckFailedException"
    ) {
      return NextResponse.json({ error: "Заявка не найдена" }, { status: 404 });
    }
    console.error("Ошибка обновления заявки:", error);
    return NextResponse.json(
      { error: "Ошибка обновления заявки" },
      { status: 500 }
    );
  }
}
