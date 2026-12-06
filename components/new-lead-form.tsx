"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { CheckCircle2, Send } from "lucide-react";
import { createLeadSchema } from "@/lib/validation";

type FieldErrors = Partial<
  Record<"clientName" | "contact" | "service" | "message" | "deadline", string>
>;

export function NewLeadForm() {
  const [clientName, setClientName] = useState("");
  const [contact, setContact] = useState("");
  const [service, setService] = useState("");
  const [message, setMessage] = useState("");
  const [deadline, setDeadline] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsed = createLeadSchema.safeParse({
      clientName,
      contact,
      service,
      message,
      deadline,
    });

    if (!parsed.success) {
      const fieldErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof FieldErrors;
        if (field && !fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      }
      setErrors(fieldErrors);
      setIsSent(false);
      toast.error("Проверьте заполнение полей");
      return;
    }

    setErrors({});
    setIsLoading(true);

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        toast.error(data?.error || "Не удалось отправить заявку");
        return;
      }

      setClientName("");
      setContact("");
      setService("");
      setMessage("");
      setDeadline("");
      setIsSent(true);
      toast.success("Заявка отправлена");
    } catch {
      toast.error("Не удалось отправить заявку");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      {isSent && (
        <div className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          <p>
            Спасибо! Ваша заявка отправлена. Мы свяжемся с вами в ближайшее
            время.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <label htmlFor="clientName" className="text-sm font-medium">
          Имя клиента
        </label>
        <Input
          id="clientName"
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
          placeholder="Например: Анна Смирнова"
          className="h-11"
          aria-invalid={Boolean(errors.clientName)}
        />
        {errors.clientName && (
          <p className="text-sm text-destructive">{errors.clientName}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="contact" className="text-sm font-medium">
          Email или телефон
        </label>
        <Input
          id="contact"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder="client@example.com или +7 900 000-00-00"
          className="h-11"
          aria-invalid={Boolean(errors.contact)}
        />
        {errors.contact && (
          <p className="text-sm text-destructive">{errors.contact}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="service" className="text-sm font-medium">
          Какая услуга интересует
        </label>
        <Input
          id="service"
          value={service}
          onChange={(e) => setService(e.target.value)}
          placeholder="Например: интеграция с CRM"
          className="h-11"
          aria-invalid={Boolean(errors.service)}
        />
        {errors.service && (
          <p className="text-sm text-destructive">{errors.service}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="message" className="text-sm font-medium">
          Описание задачи или потребности
        </label>
        <textarea
          id="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Расскажите, что нужно сделать и какие есть требования"
          rows={4}
          aria-invalid={Boolean(errors.message)}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        />
        {errors.message && (
          <p className="text-sm text-destructive">{errors.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="deadline" className="text-sm font-medium">
          Желаемые сроки{" "}
          <span className="font-normal text-muted-foreground">
            (необязательно)
          </span>
        </label>
        <Input
          id="deadline"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          placeholder="Например: в течение двух недель"
          className="h-11"
          aria-invalid={Boolean(errors.deadline)}
        />
        {errors.deadline && (
          <p className="text-sm text-destructive">{errors.deadline}</p>
        )}
      </div>

      <Button type="submit" className="h-11 w-full px-6" disabled={isLoading}>
        <Send className="mr-2 h-4 w-4" />
        {isLoading ? "Отправка..." : "Отправить заявку"}
      </Button>
    </form>
  );
}
