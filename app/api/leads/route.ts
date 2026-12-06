import { NextRequest, NextResponse } from "next/server";
import { isDatabaseAvailable } from "@/lib/db";
import { createLead, getAllLeads } from "@/lib/models";
import { mockLeads } from "@/lib/mock-data";
import { createLeadSchema } from "@/lib/validation";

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

    return NextResponse.json(lead, { status: 201 });
  } catch (error) {
    console.error("Ошибка создания заявки:", error);
    return NextResponse.json(
      { error: "Ошибка создания заявки" },
      { status: 500 }
    );
  }
}
