"use client";

import { useState } from "react";

type Props = {
  onAdd: (text: string) => void;
};

export default function PasteLeads({ onAdd }: Props) {
  const [text, setText] = useState("");

  const lineCount = text
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0).length;

  const hasContent = lineCount > 0;

  const handleSubmit = () => {
    if (!hasContent) return;
    onAdd(text);
    setText("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      {/* Compact Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/60 px-4 py-3">
        <div className="flex items-center gap-2">
          <label
            htmlFor="paste-leads-input"
            className="cursor-pointer text-base font-semibold tracking-tight text-slate-900"
          >
            Paste Leads
          </label>
          {hasContent && (
            <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-sm font-medium tabular-nums text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
              {lineCount} {lineCount === 1 ? "line" : "lines"}
            </span>
          )}
        </div>

        {text.length > 0 && (
          <button
            type="button"
            onClick={() => setText("")}
            className="rounded-lg px-2.5 py-1 text-sm font-medium text-slate-600 transition hover:bg-slate-200/60 hover:text-slate-800"
          >
            Clear
          </button>
        )}
      </div>

      {/* Compact Textarea */}
      <div className="p-3.5">
        <textarea
          id="paste-leads-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={3}
          spellCheck={false}
          placeholder={"Paste from Excel / Sheets...\nName\tPhone"}
          className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 font-mono text-base leading-snug text-slate-900 placeholder:font-sans placeholder:text-slate-400 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20"
        />
      </div>

      {/* Compact Footer */}
      <div className="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/40 px-4 py-2.5">
        <span className="text-sm text-slate-500">
          <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-xs font-medium text-slate-600">
            Ctrl/⌘+↵
          </kbd>
        </span>

        <button
          type="button"
          disabled={!hasContent}
          onClick={handleSubmit}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none disabled:active:scale-100"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M8 3v10M3 8h10" strokeLinecap="round" />
          </svg>
          Add to table
        </button>
      </div>
    </div>
  );
}