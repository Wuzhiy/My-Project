import { FilterPanel } from "@/components/page/filter-panel";
import { FormCanvas } from "@/components/page/form-canvas";
import { PageHeader } from "@/components/page/page-header";
import { SummaryCard } from "@/components/ui/summary-card";
import { Table } from "@/components/ui/table";
import { Tabs } from "@/components/ui/tabs";
import type { PageSchema } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PageRenderer({
  _schema: schema,
}: {
  _schema: PageSchema;
}) {
  if (schema.pattern === "placeholder") {
    return (
      <div className="space-y-4">
        <PageHeader
          actions={schema.actions}
          description={schema.description}
          title={schema.title}
        />
        <section className="rounded-[28px] border border-line bg-surface p-8 shadow-[var(--card-shadow)]">
          <div className="inline-flex rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary-hover">
            模块占位
          </div>
          <p className="mt-4 max-w-3xl text-base leading-7 text-text-secondary">
            {schema.highlight}
          </p>
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {schema.nextSteps.map((step, index) => (
              <div
                className="rounded-2xl border border-line bg-slate-50/80 px-4 py-3 text-sm text-text"
                key={step}
              >
                <span className="mr-2 text-text-secondary">0{index + 1}</span>
                {step}
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  if (schema.pattern === "detail") {
    return (
      <div className="space-y-4">
        <PageHeader
          actions={schema.actions}
          description={schema.description}
          title={schema.title}
        />
        {schema.summaryCards?.length ? (
          <section className="grid gap-4 md:grid-cols-3">
            {schema.summaryCards.map((card) => (
              <SummaryCard card={card} key={card.key} />
            ))}
          </section>
        ) : null}
        <section className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_360px]">
          <div className="space-y-4">
            {schema.sections.map((section) => (
              <article
                className="rounded-2xl border border-line bg-surface p-5 shadow-[var(--soft-shadow)]"
                key={section.key}
              >
                <h2 className="text-lg font-semibold text-text">{section.title}</h2>
                {section.description ? (
                  <p className="mt-1 text-sm text-text-secondary">{section.description}</p>
                ) : null}
                <dl
                  className={cn(
                    "mt-4 grid gap-4",
                    section.columns === 3
                      ? "md:grid-cols-3"
                      : section.columns === 2
                        ? "md:grid-cols-2"
                        : "md:grid-cols-2",
                  )}
                >
                  {section.fields.map((field) => (
                    <div
                      className="rounded-2xl border border-line bg-slate-50/70 px-4 py-3"
                      key={field.label}
                    >
                      <dt className="text-xs font-medium text-text-secondary">{field.label}</dt>
                      <dd
                        className={cn(
                          "mt-2 text-sm text-text",
                          field.emphasis && "text-base font-semibold",
                          field.mono && "font-mono",
                        )}
                      >
                        {field.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>
          <aside className="rounded-2xl border border-line bg-surface p-5 shadow-[var(--soft-shadow)]">
            <h2 className="text-lg font-semibold text-text">处理时间线</h2>
            <div className="mt-4 space-y-4">
              {schema.timeline?.map((item) => (
                <div className="relative pl-5" key={`${item.time}-${item.title}`}>
                  <span className="absolute left-0 top-1.5 h-2 w-2 rounded-full bg-primary" />
                  <div className="text-xs text-text-secondary">{item.time}</div>
                  <div className="mt-1 text-sm font-medium text-text">{item.title}</div>
                  <p className="mt-1 text-sm leading-6 text-text-secondary">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </aside>
        </section>
      </div>
    );
  }

  if (schema.pattern === "form") {
    return (
      <div className="space-y-4">
        <PageHeader
          actions={schema.actions}
          description={schema.description}
          title={schema.title}
        />
        <FormCanvas schema={schema} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageHeader
        actions={schema.actions}
        description={schema.description}
        title={schema.title}
      />
      {schema.summaryCards?.length ? (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {schema.summaryCards.map((card) => (
            <SummaryCard card={card} key={card.key} />
          ))}
        </section>
      ) : null}
      {schema.filters?.length ? <FilterPanel filters={schema.filters} /> : null}
      <section className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--card-shadow)]">
        {schema.tabs?.length ? <Tabs tabs={schema.tabs} /> : null}
        <Table
          columns={schema.table.columns}
          emptyMessage={schema.table.emptyMessage}
          rows={schema.table.rows}
        />
      </section>
      {schema.helperText ? (
        <p className="text-sm text-text-secondary">{schema.helperText}</p>
      ) : null}
    </div>
  );
}
