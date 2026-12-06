import { z } from "zod";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^[+]?[\d\s()-]{7,20}$/;

export const createLeadSchema = z.object({
  clientName: z
    .string()
    .trim()
    .min(1, "Укажите имя клиента")
    .max(200, "Имя слишком длинное"),
  contact: z
    .string()
    .trim()
    .min(1, "Укажите email или телефон")
    .max(200, "Контакт слишком длинный")
    .refine(
      (value) => emailPattern.test(value) || phonePattern.test(value),
      "Укажите корректный email или телефон"
    ),
  message: z
    .string()
    .trim()
    .min(1, "Введите текст обращения")
    .max(5000, "Текст обращения слишком длинный"),
});

export type CreateLeadInput = z.infer<typeof createLeadSchema>;

export const analyzeLeadSchema = z.object({
  leadId: z.string().trim().min(1, "Укажите идентификатор заявки"),
  clientName: z.string().trim().min(1, "Укажите имя клиента").max(200),
  contact: z.string().trim().min(1, "Укажите контакт").max(200),
  message: z.string().trim().min(1, "Введите текст обращения").max(5000),
});

export type AnalyzeLeadInput = z.infer<typeof analyzeLeadSchema>;
