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
  service: z
    .string()
    .trim()
    .min(1, "Укажите, какая услуга интересует")
    .max(200, "Название услуги слишком длинное"),
  message: z
    .string()
    .trim()
    .min(1, "Опишите задачу или потребность")
    .max(5000, "Описание слишком длинное"),
  deadline: z.string().trim().max(200, "Срок слишком длинный").optional(),
});

export type CreateLeadInput = z.infer<typeof createLeadSchema>;

export const updateLeadSchema = z
  .object({
    status: z.enum(["new", "in_progress", "done"]).optional(),
    priority: z.enum(["high", "medium", "low"]).optional(),
  })
  .refine((data) => data.status !== undefined || data.priority !== undefined, {
    message: "Укажите статус или приоритет",
  });

export type UpdateLeadInput = z.infer<typeof updateLeadSchema>;

export const analyzeLeadSchema = z.object({
  leadId: z.string().trim().min(1, "Укажите идентификатор заявки"),
  clientName: z.string().trim().min(1, "Укажите имя клиента").max(200),
  contact: z.string().trim().min(1, "Укажите контакт").max(200),
  service: z.string().trim().max(200).optional(),
  deadline: z.string().trim().max(200).optional(),
  message: z.string().trim().min(1, "Введите текст обращения").max(5000),
  force: z.boolean().optional(),
});

export type AnalyzeLeadInput = z.infer<typeof analyzeLeadSchema>;

export const aiAnalysisSchema = z.object({
  summary: z.string().trim().min(1).max(2000),
  need: z.string().trim().min(1).max(2000),
  priority: z.enum(["high", "medium", "low"]),
  priorityReason: z.string().trim().max(2000).default(""),
  nextStep: z.string().trim().min(1).max(2000),
  draftReply: z.string().trim().min(1).max(5000),
});

export type AiAnalysisOutput = z.infer<typeof aiAnalysisSchema>;
