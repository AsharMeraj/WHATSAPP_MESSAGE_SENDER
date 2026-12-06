"use client";

import { useEffect } from "react";

type Props = {
  name: string;
  number: string;
  message: string;
  onCancel: () => void;
  onSend: () => void;
};

export default function PreviewModal({
  name,
  number,
  message,
  onCancel,
  onSend,
}: Props) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCancel]);

  const cleanNumber = number.trim();
  const formattedNumber = cleanNumber
    ? cleanNumber.startsWith("+")
      ? cleanNumber
      : `+${cleanNumber}`
    : "No number";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-modal-title"
      onClick={onCancel}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xl"
      >
        {/* Pinned Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-slate-50/60 px-6 py-4">
          <div className="flex flex-col gap-1.5">
            <h2
              id="preview-modal-title"
              className="text-lg font-bold tracking-tight text-slate-900"
            >
              {name.trim() || "(No name)"}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-0.5 font-mono text-sm font-semibold tabular-nums text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
                {formattedNumber}
              </span>
              <span className="text-sm text-slate-500">
                WhatsApp Preview
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Close preview"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
            >
              <path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold uppercase tracking-wider text-slate-500">
              Message
            </span>
            <span className="text-sm tabular-nums text-slate-400">
              {message.length} chars
            </span>
          </div>

          <pre className="whitespace-pre-wrap break-words rounded-2xl rounded-tl-sm border border-emerald-200/90 bg-emerald-50/70 px-5 py-4 font-sans text-base leading-relaxed text-slate-900">
            {message || "(Empty message)"}
          </pre>

          <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-600">
            <svg
              className="mt-0.5 h-5 w-5 shrink-0 text-slate-400"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
            >
              <circle cx="10" cy="10" r="7.5" />
              <path d="M10 9v4.5M10 6.5h.01" strokeLinecap="round" />
            </svg>
            <p>
              If this number isn&apos;t registered on WhatsApp, WhatsApp will alert
              you after opening—come back and delete that row.
            </p>
          </div>
        </div>

        {/* Pinned Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/40 px-6 py-4">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSend}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98]"
          >
            <span>Open WhatsApp</span>
            <svg
              className="h-4 w-4"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                d="M5 11L11 5M6 5h5v5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}