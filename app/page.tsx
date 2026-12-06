import { Card, CardContent } from "@/components/ui/card";
import { NewLeadForm } from "@/components/new-lead-form";
import { ArrowRight, Boxes, LineChart, Sparkles, Workflow } from "lucide-react";

const services = [
  {
    icon: Workflow,
    title: "Автоматизация процессов",
    description:
      "Настроим обработку заявок, документов и внутренних задач без ручной работы.",
  },
  {
    icon: Boxes,
    title: "Интеграции с CRM и сервисами",
    description: "Свяжем вашу CRM, сайт и мессенджеры в единый поток данных.",
  },
  {
    icon: LineChart,
    title: "Аналитика и отчётность",
    description:
      "Соберём понятные отчёты и дашборды, чтобы видеть картину бизнеса целиком.",
  },
  {
    icon: Sparkles,
    title: "Внедрение AI-помощников",
    description:
      "Подключим интеллектуальную обработку обращений и подготовку ответов клиентам.",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <section className="border-b bg-gradient-hero-light">
        <div className="container mx-auto px-4 py-16 sm:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center rounded-full border bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground">
              Услуги для роста вашего бизнеса
            </span>
            <h1 className="mt-6 text-3xl font-bold tracking-tight sm:text-5xl">
              Автоматизируем рутину, чтобы вы занимались развитием
            </h1>
            <p className="mt-4 text-base text-muted-foreground sm:text-lg">
              Мы помогаем компаниям навести порядок в обработке обращений,
              интеграциях и аналитике. Оставьте заявку — обсудим вашу задачу и
              предложим решение.
            </p>
            <a
              href="#request"
              className="mt-8 inline-flex h-11 items-center gap-2 rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Оставить заявку
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Чем мы можем помочь
          </h2>
          <p className="mt-3 text-muted-foreground">
            Подберём услугу под вашу задачу — от точечной настройки до
            комплексного внедрения.
          </p>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service) => (
            <Card key={service.title} className="card-hover">
              <CardContent className="flex flex-col gap-3 py-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10">
                  <service.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold">{service.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {service.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section id="request" className="border-t bg-muted/30">
        <div className="container mx-auto px-4 py-16 sm:py-20">
          <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:items-start">
            <div className="flex flex-col gap-4">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Оставьте заявку
              </h2>
              <p className="text-muted-foreground">
                Заполните форму, и мы свяжемся с вами, чтобы обсудить задачу,
                сроки и стоимость. Это займёт не больше пары минут.
              </p>
            </div>
            <Card>
              <CardContent className="py-6">
                <NewLeadForm />
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
