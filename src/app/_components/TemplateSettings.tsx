"use client";

import { useRef } from "react";
import { Mode } from "../config/utils";

type Props = {
  tpl: string;
  onTpl: (v: string) => void;
  cols: string[];
  nameCol: number;
  onNameCol: (v: number) => void;
  phoneCol: number;
  onPhoneCol: (v: number) => void;
  mode: Mode;
  onMode: (v: Mode) => void;
};

export default function TemplateSettings({
  tpl,
  onTpl,
  cols,
  nameCol,
  onNameCol,
  phoneCol,
  onPhoneCol,
  mode,
  onMode,
}: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const dynamicVars = cols
    .map((c) => c.trim())
    .filter((c) => c.length > 0);

  const builtInVars = ["Business Name", "Phone"].filter(
    (builtin) =>
      !dynamicVars.some((col) => col.toLowerCase() === builtin.toLowerCase())
  );

  const allVariables = [...dynamicVars, ...builtInVars];

  const insertVariable = (variable: string) => {
    const token = `[${variable}]`;
    const el = textareaRef.current;

    if (!el) {
      onTpl(tpl + token);
      return;
    }

    const start = el.selectionStart ?? tpl.length;
    const end = el.selectionEnd ?? tpl.length;
    const nextValue = tpl.slice(0, start) + token + tpl.slice(end);

    onTpl(nextValue);

    requestAnimationFrame(() => {
      el.focus();
      const cursorPos = start + token.length;
      el.setSelectionRange(cursorPos, cursorPos);
    });
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/60 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <label
            htmlFor="message-template-input"
            className="cursor-pointer text-base font-semibold tracking-tight text-slate-900"
          >
            Message Template
          </label>
          <span className="inline-flex items-center rounded-full bg-slate-200/70 px-2.5 py-0.5 text-sm font-medium tabular-nums text-slate-700">
            {tpl.length} chars
          </span>
        </div>

        <span className="text-sm text-slate-500">Click chip to insert</span>
      </div>

      {/* Body: Variable Pills + Template Textarea */}
      <div className="flex flex-col gap-3.5 p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {allVariables.map((variable) => (
            <button
              key={variable}
              type="button"
              onClick={() => insertVariable(variable)}
              className="inline-flex items-center rounded-lg border border-indigo-200/80 bg-indigo-50/70 px-2.5 py-1 font-mono text-sm font-medium text-indigo-700 transition hover:border-indigo-300 hover:bg-indigo-100 active:scale-95"
            >
              [{variable}]
            </button>
          ))}
        </div>

        <textarea
          id="message-template-input"
          ref={textareaRef}
          value={tpl}
          onChange={(e) => onTpl(e.target.value)}
          rows={5}
          placeholder="Hi [Name], reaching out regarding [Business Name]..."
          className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-3 text-base leading-relaxed text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20"
        />
      </div>

      {/* Footer Mapping & Delivery Settings (2-up + Full-width row for 35% sidebar) */}
      <div className="grid grid-cols-1 gap-3.5 border-t border-slate-100 bg-slate-50/40 px-4 py-3.5 sm:grid-cols-2">
        {/* Name Column */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="name-col-select"
            className="text-sm font-semibold text-slate-700"
          >
            Name column
          </label>
          <div className="relative">
            <select
              id="name-col-select"
              value={nameCol}
              onChange={(e) => onNameCol(Number(e.target.value))}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2 pr-9 pl-3 text-base font-medium text-slate-900 shadow-2xs outline-none transition hover:border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            >
              {cols.map((c, i) => (
                <option key={i} value={i}>
                  {c.trim() || `Column ${i + 1}`}
                </option>
              ))}
            </select>
            <svg
              className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        {/* Phone Column */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="phone-col-select"
            className="text-sm font-semibold text-slate-700"
          >
            Phone column
          </label>
          <div className="relative">
            <select
              id="phone-col-select"
              value={phoneCol}
              onChange={(e) => onPhoneCol(Number(e.target.value))}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2 pr-9 pl-3 text-base font-medium text-slate-900 shadow-2xs outline-none transition hover:border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            >
              {cols.map((c, i) => (
                <option key={i} value={i}>
                  {c.trim() || `Column ${i + 1}`}
                </option>
              ))}
            </select>
            <svg
              className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        {/* Delivery Mode (Full width on row 2 so label never truncates) */}
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label
            htmlFor="delivery-mode-select"
            className="text-sm font-semibold text-slate-700"
          >
            Open in
          </label>
          <div className="relative">
            <select
              id="delivery-mode-select"
              value={mode}
              onChange={(e) => onMode(e.target.value as Mode)}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2 pr-9 pl-3 text-base font-medium text-slate-900 shadow-2xs outline-none transition hover:border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="app">WhatsApp Desktop app</option>
              <option value="web">WhatsApp Web</option>
            </select>
            <svg
              className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}