// Мок-данные для статического режима (без БД)
// Используются когда USE_DATABASE=false или БД недоступна

import { Lead, Service } from "./models";

export const mockLeads: Lead[] = [
  {
    id: "lead-1",
    clientName: "Анна Смирнова",
    contact: "anna.smirnova@example.com",
    service: "Подключение тарифа для команды",
    message:
      "Здравствуйте! Интересует подключение тарифа для небольшой команды из 8 человек. Подскажите стоимость и сроки подключения.",
    deadline: "До конца месяца",
    status: "new",
    priority: "high",
    createdAt: "2026-12-06T09:15:00.000Z",
  },
  {
    id: "lead-2",
    clientName: "Игорь Петров",
    contact: "+7 912 345-67-89",
    service: "Интеграция с CRM",
    message:
      "Нужна консультация по интеграции с нашей CRM. Работаем в Битрикс24, хотим автоматически получать заявки.",
    deadline: "В течение двух недель",
    status: "in_progress",
    priority: "medium",
    createdAt: "2026-12-05T14:40:00.000Z",
  },
  {
    id: "lead-3",
    clientName: "Мария Ковалёва",
    contact: "m.kovaleva@example.com",
    service: "Консультация по тарифам",
    message:
      "Спасибо за быстрый ответ! Уточните, пожалуйста, есть ли скидка при оплате за год вперёд.",
    status: "done",
    priority: "low",
    createdAt: "2026-12-04T11:05:00.000Z",
  },
];

export const mockServices: Service[] = [
  {
    id: "mock-service-1",
    name: "API Gateway",
    description: "Шлюз для микросервисной архитектуры",
    status: "active",
    url: "https://api.example.com",
    createdAt: new Date("2024-01-15").toISOString(),
    updatedAt: new Date("2024-01-15").toISOString(),
  },
  {
    id: "mock-service-2",
    name: "Auth Service",
    description: "Сервис аутентификации и авторизации",
    status: "active",
    url: "https://auth.example.com",
    createdAt: new Date("2024-02-01").toISOString(),
    updatedAt: new Date("2024-02-01").toISOString(),
  },
  {
    id: "mock-service-3",
    name: "ML Pipeline",
    description: "Пайплайн для обработки данных с AI",
    status: "deploying",
    url: undefined,
    createdAt: new Date("2024-03-10").toISOString(),
    updatedAt: new Date("2024-03-10").toISOString(),
  },
];
