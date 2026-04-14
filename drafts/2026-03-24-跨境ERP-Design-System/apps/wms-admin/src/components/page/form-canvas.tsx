"use client";

import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { FormPageSchema } from "@/lib/types";

export function FormCanvas({
  schema,
}: {
  schema: FormPageSchema;
}) {
  const [values, setValues] = useState(schema.initialValues);
  const [message, setMessage] = useState("");

  return (
    <div className="space-y-4">
      {schema.notice ? (
        <div className="rounded-2xl border border-blue-200 bg-primary-soft px-4 py-3 text-sm text-primary-hover">
          {schema.notice}
        </div>
      ) : null}
      {schema.sections.map((section) => (
        <section
          className="rounded-2xl border border-line bg-surface p-5 shadow-[var(--soft-shadow)]"
          key={section.key}
        >
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-text">{section.title}</h2>
            {section.description ? (
              <p className="mt-1 text-sm text-text-secondary">{section.description}</p>
            ) : null}
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {section.fields.map((field) => {
              const fieldValue = values[field.key];
              return (
                <div className="grid gap-2" key={field.key}>
                  <label
                    className="text-xs font-medium text-text-secondary"
                    htmlFor={`field-${field.key}`}
                  >
                    {field.label}
                    {field.required ? <span className="ml-1 text-danger">*</span> : null}
                  </label>
                  {field.type === "select" ? (
                    <Select
                      defaultValue={String(fieldValue ?? "")}
                      id={`field-${field.key}`}
                      onChange={(event) =>
                        setValues((current) => ({
                          ...current,
                          [field.key]: event.target.value,
                        }))
                      }
                    >
                      {field.options?.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </Select>
                  ) : field.type === "textarea" ? (
                    <textarea
                      className="min-h-28 rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-text outline-none transition focus:border-primary focus:ring-4 focus:ring-[var(--focus-ring)]"
                      defaultValue={String(fieldValue ?? "")}
                      id={`field-${field.key}`}
                      onChange={(event) =>
                        setValues((current) => ({
                          ...current,
                          [field.key]: event.target.value,
                        }))
                      }
                      rows={field.minRows ?? 4}
                    />
                  ) : (
                    <Input
                      defaultValue={String(fieldValue ?? "")}
                      id={`field-${field.key}`}
                      onChange={(event) =>
                        setValues((current) => ({
                          ...current,
                          [field.key]:
                            field.type === "number"
                              ? Number(event.target.value || 0)
                              : event.target.value,
                        }))
                      }
                      placeholder={field.placeholder}
                      type={field.type === "number" ? "number" : field.type}
                    />
                  )}
                  {field.helpText ? (
                    <p className="text-xs leading-5 text-text-secondary">{field.helpText}</p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>
      ))}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 shadow-[var(--soft-shadow)]">
        <div className="text-sm text-text-secondary">
          {message || "当前为模拟表单，保存与提交不会写入后端，仅用于验证页面框架与交互。"}
        </div>
        <div className="flex flex-wrap gap-2">
          {schema.secondaryActions?.map((action) =>
            action.href ? (
              <Link href={action.href} key={action.key}>
                <Button>{action.label}</Button>
              </Link>
            ) : (
              <Button key={action.key}>{action.label}</Button>
            ),
          )}
          <Button onClick={() => setMessage("已保存草稿，模拟数据已保留在当前表单状态。")}>
            保存草稿
          </Button>
          <Button
            onClick={() =>
              setMessage(`已执行模拟提交：${schema.submitLabel}。当前表单值已通过前端状态更新。`)
            }
            tone="primary"
          >
            {schema.submitLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
