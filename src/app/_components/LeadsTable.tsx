"use client";

import { useEffect, useState } from "react";
import { Row } from "../config/utils";

type Props = {
  cols: string[];
  rows: Row[];
  onRenameCol: (j: number, v: string) => void;
  onDeleteCol: (j: number) => void;
  onAddCol: () => void;
  onAddRow: () => void;
  onClear: () => void;
  onCell: (id: number, j: number, v: string) => void;
  onPreview: (id: number) => void;
  onDeleteRow: (id: number) => void;
};

export default function LeadsTable({
  cols,
  rows,
  onRenameCol,
  onDeleteCol,
  onAddCol,
  onAddRow,
  onClear,
  onCell,
  onPreview,
  onDeleteRow,
}: Props) {
  const [confirmClear, setConfirmClear] = useState(false);
  const sentCount = rows.filter((r) => r.sent).length;

  useEffect(() => {
    if (!confirmClear) return;
    const timer = setTimeout(() => setConfirmClear(false), 3000);
    return () => clearTimeout(timer);
  }, [confirmClear]);

  const handleClearClick = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    setConfirmClear(false);
    onClear();
  };

  return (
    <div className="flex h-full min-h-[540px] flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      {/* Pinned Toolbar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/60 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-sm font-semibold tracking-tight text-slate-900">
            Leads
          </h2>
          <span className="inline-flex items-center rounded-full bg-slate-200/70 px-2.5 py-0.5 text-xs font-medium tabular-nums text-slate-700">
            {rows.length} total
          </span>
          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium tabular-nums text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
            {sentCount} sent
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onAddRow}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]"
          >
            <svg className="h-3.5 w-3.5 text-slate-500" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M8 3v10M3 8h10" strokeLinecap="round" />
            </svg>
            Row
          </button>

          <button
            type="button"
            onClick={onAddCol}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]"
          >
            <svg className="h-3.5 w-3.5 text-slate-500" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M8 3v10M3 8h10" strokeLinecap="round" />
            </svg>
            Column
          </button>

          {rows.length > 0 && (
            <button
              type="button"
              onClick={handleClearClick}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition active:scale-[0.98] ${
                confirmClear
                  ? "bg-red-600 text-white shadow-2xs hover:bg-red-700"
                  : "text-slate-600 hover:bg-red-50 hover:text-red-600"
              }`}
            >
              {confirmClear ? "Confirm clear?" : "Clear all"}
            </button>
          )}
        </div>
      </div>

      {/* Full-Height 2D Scrollable Spreadsheet Canvas */}
      <div className="min-h-0 flex-1 overflow-auto bg-white">
        <table
          className={`w-full border-collapse text-left ${
            !rows.length ? "h-full" : ""
          }`}
        >
          <thead>
            <tr className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              {/* Top-Left Corner (Sticky Top + Left) */}
              <th className="sticky top-0 left-0 z-30 w-12 border-r border-b border-slate-200 bg-slate-50 px-2.5 py-2.5 text-center font-mono">
                #
              </th>

              {/* Column Headers (Sticky Top) */}
              {cols.map((c, j) => (
                <th
                  key={j}
                  className="group/col sticky top-0 z-20 min-w-36 border-r border-b border-slate-200 bg-slate-50 py-1.5 font-semibold text-slate-700"
                >
                  <div className="flex items-center gap-1">
                    <input
                      value={c}
                      placeholder={`Column ${j + 1}`}
                      onChange={(e) => onRenameCol(j, e.target.value)}
                      className="w-full rounded-md bg-transparent px-2 py-1 text-xs font-bold tracking-wide text-slate-800 uppercase placeholder:font-normal placeholder:normal-case placeholder:text-slate-400 outline-none transition focus:bg-white focus:ring-2 focus:ring-indigo-500/40"
                    />
                    <button
                      type="button"
                      onClick={() => onDeleteCol(j)}
                      title="Delete column"
                      aria-label={`Delete ${c || "column"}`}
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-400 opacity-0 transition hover:bg-red-50 hover:text-red-600 focus:opacity-100 group-hover/col:opacity-100"
                    >
                      <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75">
                        <path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" />
                      </svg>
                    </button>
                  </div>
                </th>
              ))}

              {/* Top-Right Corner (Sticky Top + Right) */}
              <th className="sticky top-0 right-0 z-30 w-36 border-b border-l border-slate-200 bg-slate-50 px-3.5 py-2.5 text-right">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {rows.map((r, i) => (
              <tr
                key={r.id}
                className="group transition-colors hover:bg-slate-50/80"
              >
                {/* Sticky Row Index */}
                <td
                  className={`sticky left-0 z-10 border-r border-b border-slate-100 bg-white px-2.5 py-2 text-center font-mono text-xs font-medium tabular-nums text-slate-500 transition-colors group-hover:bg-slate-50 ${
                    r.sent ? "border-l-3 border-l-emerald-500 text-emerald-700" : ""
                  }`}
                >
                  {i + 1}
                </td>

                {/* Editable Data Cells */}
                {cols.map((_, j) => (
                  <td
                    key={j}
                    className="border-r border-b border-slate-100 p-0"
                  >
                    <input
                      value={r.cells[j] || ""}
                      placeholder="—"
                      onChange={(e) => onCell(r.id, j, e.target.value)}
                      className={`w-full bg-transparent px-2 py-2 text-sm placeholder:text-slate-300 outline-none transition focus:bg-white focus:ring-2 focus:ring-inset focus:ring-indigo-500 ${
                        r.sent ? "text-slate-500" : "text-slate-900"
                      }`}
                    />
                  </td>
                ))}

                {/* Sticky Actions */}
                <td className="sticky right-0 z-10 border-b border-l border-slate-100 bg-white px-3.5 py-1.5 transition-colors group-hover:bg-slate-50">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onPreview(r.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition active:scale-95 ${
                        r.sent
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20 hover:bg-emerald-100"
                          : "bg-slate-900 text-white shadow-2xs hover:bg-indigo-600"
                      }`}
                    >
                      {r.sent ? (
                        <>
                          <svg className="h-3.5 w-3.5 text-emerald-600" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M3.5 8.5l3 3 6-6.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          Sent
                        </>
                      ) : (
                        <>
                          <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75">
                            <path d="M14 2L7 9M14 2l-4 12-3-5-5-3 12-4z" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          Send
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteRow(r.id)}
                      title="Delete row"
                      aria-label="Delete row"
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 active:scale-95"
                    >
                      <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75">
                        <path d="M2.5 4.5h11M6 4.5V3a1 1 0 011-1h2a1 1 0 011 1v1.5m2 0v8a1.5 1.5 0 01-1.5 1.5h-5A1.5 1.5 0 014 12.5v-8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {!rows.length && (
              <tr>
                <td colSpan={cols.length + 2} className="px-6 py-12 text-center align-middle">
                  <div className="mx-auto flex max-w-xs flex-col items-center gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                      <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M3 5h14M3 10h14M3 15h9" strokeLinecap="round" />
                      </svg>
                    </div>
                    <p className="text-sm font-semibold text-slate-800">No leads yet</p>
                    <p className="text-xs text-slate-500">
                      Paste your lead data on the left or add a blank row to start manually.
                    </p>
                    <button
                      type="button"
                      onClick={onAddRow}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
                    >
                      + Add first row
                    </button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}