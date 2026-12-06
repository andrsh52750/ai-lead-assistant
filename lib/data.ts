// Статические данные-заглушки для визуального прототипа главной страницы.
// Реальное сохранение заявок появится на следующих этапах.

export type LeadStatus = "new" | "in_progress" | "done";
export type LeadPriority = "high" | "medium" | "low";

export interface Lead {
  id: string;
  clientName: string;
  contact: string;
  message: string;
  status: LeadStatus;
  priority: LeadPriority;
  createdAt: string;
}

export const statusLabels: Record<LeadStatus, string> = {
  new: "Новая",
  in_progress: "В работе",
  done: "Обработана",
};

export const priorityLabels: Record<LeadPriority, string> = {
  high: "Высокий",
  medium: "Средний",
  low: "Низкий",
};

export const mockLeads: Lead[] = [
  {
    id: "lead-1",
    clientName: "Анна Смирнова",
    contact: "anna.smirnova@example.com",
    message:
      "Здравствуйте! Интересует подключение тарифа для небольшой команды из 8 человек. Подскажите стоимость и сроки подключения.",
    status: "new",
    priority: "high",
    createdAt: "2026-12-06T09:15:00.000Z",
  },
  {
    id: "lead-2",
    clientName: "Игорь Петров",
    contact: "+7 912 345-67-89",
    message:
      "Нужна консультация по интеграции с нашей CRM. Работаем в Битрикс24, хотим автоматически получать заявки.",
    status: "in_progress",
    priority: "medium",
    createdAt: "2026-12-05T14:40:00.000Z",
  },
  {
    id: "lead-3",
    clientName: "Мария Ковалёва",
    contact: "m.kovaleva@example.com",
    message:
      "Спасибо за быстрый ответ! Уточните, пожалуйста, есть ли скидка при оплате за год вперёд.",
    status: "done",
    priority: "low",
    createdAt: "2026-12-04T11:05:00.000Z",
  },
];
