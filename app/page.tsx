import { Card, CardContent } from "@/components/ui/card";
import { NewLeadForm } from "@/components/new-lead-form";
import {
  ArrowDown,
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  FileText,
  Inbox,
  Layers,
  ListChecks,
  RadioTower,
  Route,
  ShieldCheck,
  Signal,
  Tag,
  UserRoundCheck,
  Workflow,
} from "lucide-react";

const flowSteps = [
  {
    icon: Inbox,
    label: "Входящее обращение",
    description: "Клиент оставляет заявку на сайте",
  },
  {
    icon: Bot,
    label: "AI-анализ",
    description: "Разбор текста и структурирование данных",
  },
  {
    icon: UserRoundCheck,
    label: "Менеджер",
    description: "Готовая карточка и черновик ответа",
  },
];

const howItWorks = [
  {
    step: "01",
    icon: Inbox,
    title: "Клиент оставляет заявку",
    description:
      "Обращение приходит из формы на сайте в единый поток — без ручного переноса и потерянных писем.",
  },
  {
    step: "02",
    icon: Bot,
    title: "AI разбирает обращение",
    description:
      "Система извлекает из текста потребность, услугу, сроки и приоритет, приводя заявку к единому виду.",
  },
  {
    step: "03",
    icon: UserRoundCheck,
    title: "Менеджер действует",
    description:
      "Менеджер получает структурированную карточку и черновик ответа — и сразу приступает к работе.",
  },
];

const extractedFields = [
  {
    icon: ListChecks,
    title: "Потребность",
    description: "Что именно нужно клиенту и какую задачу он решает.",
  },
  {
    icon: Tag,
    title: "Услуга",
    description: "К какой услуге или направлению относится обращение.",
  },
  {
    icon: Clock,
    title: "Сроки",
    description: "Желаемые сроки и срочность, если клиент их указал.",
  },
  {
    icon: Signal,
    title: "Приоритет",
    description: "Насколько срочно и важно обработать заявку.",
  },
];

const managerBenefits = [
  {
    icon: FileText,
    title: "Структурированная карточка",
    description:
      "Вместо длинного письма — аккуратные поля: контакт, услуга, суть задачи, сроки и приоритет.",
  },
  {
    icon: Bot,
    title: "Черновик ответа",
    description:
      "Заготовка ответа клиенту, которую менеджер проверяет и отправляет от своего имени.",
  },
];

const productTasks = [
  {
    icon: Workflow,
    title: "Сокращение ручной обработки",
    description:
      "Меньше времени на чтение и разбор обращений — больше на работу с клиентом.",
  },
  {
    icon: Layers,
    title: "Единый поток заявок",
    description:
      "Все обращения в одном месте с одинаковой структурой и понятным статусом.",
  },
  {
    icon: ShieldCheck,
    title: "Меньше потерянных обращений",
    description:
      "Каждая заявка фиксируется и не теряется среди писем и мессенджеров.",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <section className="relative overflow-hidden bg-graphite text-graphite-foreground">
        <div className="absolute inset-0 pattern-grid-dark opacity-60" />
        <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-electric/20 blur-3xl" />
        <div className="container relative mx-auto px-4 py-16 sm:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)]">
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-electric text-electric-foreground">
                  <RadioTower className="h-5 w-5" />
                </span>
                <span className="text-sm font-semibold tracking-tight">
                  AI Lead Assistant
                </span>
              </div>

              <span className="mt-8 inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/70">
                <span className="h-1.5 w-1.5 rounded-full bg-signal" />
                Презентационная страница продукта
              </span>

              <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
                Заявки приходят.
                <br />
                AI разбирается.
                <br />
                <span className="text-electric">Менеджер действует</span>
              </h1>

              <p className="mt-6 max-w-xl text-base text-white/70 sm:text-lg">
                AI Lead Assistant превращает входящие обращения в понятные,
                структурированные заявки. Клиент оставляет заявку — система
                разбирает её, а менеджер получает готовую карточку и черновик
                ответа.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href="#request"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-electric px-6 text-sm font-semibold text-electric-foreground transition-colors hover:bg-electric/90"
                >
                  Оставить заявку
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#how"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-white/20 px-6 text-sm font-semibold text-white/90 transition-colors hover:bg-white/10"
                >
                  Как это работает
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-navy/70 p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-medium uppercase tracking-widest text-white/50">
                  Схема обработки заявки
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-signal/15 px-2.5 py-1 text-[11px] font-semibold text-signal">
                  <span className="h-1.5 w-1.5 rounded-full bg-signal" />
                  Демонстрация сценария
                </span>
              </div>

              <div className="mt-5 flex flex-col gap-3">
                {flowSteps.map((step, index) => (
                  <div key={step.label}>
                    <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/5 p-4">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-electric/15 text-electric">
                        <step.icon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white">
                          {step.label}
                        </p>
                        <p className="text-xs text-white/60">
                          {step.description}
                        </p>
                      </div>
                    </div>
                    {index < flowSteps.length - 1 && (
                      <div className="flex justify-center py-1.5">
                        <ArrowDown className="h-4 w-4 text-white/30" />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <p className="mt-5 text-xs leading-relaxed text-white/50">
                Это иллюстрация сценария работы продукта. AI-анализ и подготовка
                ответа станут доступны после подключения LLM.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="how" className="bg-background">
        <div className="container mx-auto px-4 py-16 sm:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">
              Как работает система
            </h2>
            <p className="mt-3 text-muted-foreground">
              Три понятных этапа от обращения клиента до работы менеджера.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {howItWorks.map((item) => (
              <div
                key={item.step}
                className="relative rounded-2xl border bg-card p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-electric/10 text-electric">
                    <item.icon className="h-5 w-5" />
                  </span>
                  <span className="text-3xl font-bold tabular-nums text-muted-foreground/30">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-navy text-navy-foreground">
        <div className="container mx-auto px-4 py-16 sm:py-24">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/70">
                <Bot className="h-3.5 w-3.5" />
                AI-анализ
              </span>
              <h2 className="mt-5 text-2xl font-bold tracking-tight sm:text-4xl">
                Что AI извлекает из обращения
              </h2>
              <p className="mt-4 text-white/70">
                Вместо свободного текста — набор понятных полей. Менеджер сразу
                видит суть обращения и понимает, что делать дальше.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {extractedFields.map((field) => (
                <div
                  key={field.title}
                  className="rounded-2xl border border-white/10 bg-white/5 p-5"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-electric/15 text-electric">
                    <field.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-white">
                    {field.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-white/60">
                    {field.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-background">
        <div className="container mx-auto px-4 py-16 sm:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">
              Что получает менеджер
            </h2>
            <p className="mt-3 text-muted-foreground">
              Обращение превращается в готовую к работе заявку.
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-center">
            <div className="grid gap-4 sm:grid-cols-2">
              {managerBenefits.map((benefit) => (
                <div
                  key={benefit.title}
                  className="rounded-2xl border bg-card p-6"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-electric/10 text-electric">
                    <benefit.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold">
                    {benefit.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {benefit.description}
                  </p>
                </div>
              ))}
            </div>

            <Card className="overflow-hidden">
              <div className="flex items-center justify-between border-b bg-muted/40 px-5 py-3">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <FileText className="h-4 w-4 text-electric" />
                  Карточка заявки
                </div>
                <span className="rounded-full bg-signal/20 px-2.5 py-1 text-[11px] font-semibold text-signal-foreground">
                  Пример
                </span>
              </div>
              <CardContent className="flex flex-col gap-4 py-5">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border bg-muted/30 p-3">
                    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                      Клиент
                    </p>
                    <p className="mt-1 text-sm font-medium">Анна Смирнова</p>
                  </div>
                  <div className="rounded-lg border bg-muted/30 p-3">
                    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                      Услуга
                    </p>
                    <p className="mt-1 text-sm font-medium">Интеграция с CRM</p>
                  </div>
                  <div className="rounded-lg border bg-muted/30 p-3">
                    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                      Сроки
                    </p>
                    <p className="mt-1 text-sm font-medium">2 недели</p>
                  </div>
                  <div className="rounded-lg border bg-muted/30 p-3">
                    <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                      Приоритет
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium">
                      <span className="h-2 w-2 rounded-full bg-signal" />
                      Высокий
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-dashed p-3">
                  <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-muted-foreground">
                    <Bot className="h-3.5 w-3.5" />
                    Черновик ответа
                  </p>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    «Анна, спасибо за заявку! Уточним детали интеграции с вашей
                    CRM и вернёмся с планом работ...»
                  </p>
                </div>

                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  Иллюстрация интерфейса. Реальные результаты AI-анализа
                  появятся после подключения LLM.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="border-y bg-muted/30">
        <div className="container mx-auto px-4 py-16 sm:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">
              Какие задачи решает продукт
            </h2>
            <p className="mt-3 text-muted-foreground">
              Порядок в обработке заявок вместо ручной рутины.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {productTasks.map((task) => (
              <div
                key={task.title}
                className="flex flex-col rounded-2xl border bg-card p-6"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-graphite text-graphite-foreground">
                  <task.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 text-lg font-semibold">{task.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {task.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="request" className="bg-background">
        <div className="container mx-auto px-4 py-16 sm:py-24">
          <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:items-start">
            <div className="flex flex-col gap-5">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border bg-muted/40 px-3 py-1 text-xs font-medium text-muted-foreground">
                <Route className="h-3.5 w-3.5" />
                Отправка заявки
              </span>
              <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">
                Оставить заявку
              </h2>
              <p className="text-muted-foreground">
                Заполните форму — заявка попадёт в единый поток обработки.
                Обязательные поля проверяются, а контакт — на корректность.
              </p>
              <ul className="flex flex-col gap-3 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-electric" />
                  Заявка сохраняется и остаётся доступной после перезагрузки.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-electric" />
                  После отправки вы увидите подтверждение.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-electric" />
                  Мы свяжемся с вами, чтобы обсудить задачу и сроки.
                </li>
              </ul>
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
