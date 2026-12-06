"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Send } from "lucide-react";

export function NewLeadForm() {
  const [clientName, setClientName] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast("Сохранение заявок появится на следующем этапе");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="clientName" className="text-sm font-medium">
          Имя клиента
        </label>
        <Input
          id="clientName"
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
          placeholder="Например: Анна Смирнова"
          className="h-11"
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="contact" className="text-sm font-medium">
          Email или телефон
        </label>
        <Input
          id="contact"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder="client@example.com или +7 900 000-00-00"
          className="h-11"
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="message" className="text-sm font-medium">
          Текст обращения
        </label>
        <textarea
          id="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Опишите вопрос или задачу клиента"
          rows={4}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        />
      </div>
      <Button type="submit" className="h-11 w-full px-6">
        <Send className="mr-2 h-4 w-4" />
        Отправить заявку
      </Button>
    </form>
  );
}
