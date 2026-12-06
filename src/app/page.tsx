"use client";

import { useEffect, useState } from "react";
import PasteLeads from "./_components/PasteLeads";
import TemplateSettings from "./_components/TemplateSettings";
import LeadsTable from "./_components/LeadsTable";
import PreviewModal from "./_components/PreviewModal";
import {
  buildMessage,
  DEFAULT_COLS,
  DEFAULT_TPL,
  Mode,
  Row,
  splitLine,
  toNumber,
} from "./config/utils";

export default function Page() {
  const [cols, setCols] = useState<string[]>(DEFAULT_COLS);
  const [rows, setRows] = useState<Row[]>([]);
  const [tpl, setTpl] = useState(DEFAULT_TPL);
  const [nameCol, setNameCol] = useState(0);
  const [phoneCol, setPhoneCol] = useState(1);
  const [mode, setMode] = useState<Mode>("app");
  const [previewId, setPreviewId] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem("wa-state") || "null");
      if (s) {
        setCols(s.cols);
        setRows(s.rows);
        setTpl(s.tpl);
        setNameCol(s.nameCol);
        setPhoneCol(s.phoneCol);
        setMode(s.mode);
      }
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(
        "wa-state",
        JSON.stringify({ cols, rows, tpl, nameCol, phoneCol, mode })
      );
    } catch {}
  }, [cols, rows, tpl, nameCol, phoneCol, mode, loaded]);

  const addRows = (text: string) => {
    const lines = text
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .map(splitLine);
    if (!lines.length) return;
    const isHeader = (p: string[]) =>
      !p.some((c) => c.replace(/\s/g, "").match(/\d{8,}/));
    let newCols = cols;
    let data = lines;
    if (isHeader(lines[0])) {
      if (rows.length === 0) {
        newCols = lines[0];
        setCols(newCols);
        const pi = newCols.findIndex((c) => /phone|number|contact/i.test(c));
        const ni = newCols.findIndex((c) => /name/i.test(c));
        setPhoneCol(pi >= 0 ? pi : 1);
        setNameCol(ni >= 0 ? ni : 0);
      }
      data = lines.slice(1);
    }
    const start = Date.now();
    setRows((r) => [
      ...r,
      ...data.map((p, i) => ({
        id: start + i,
        sent: false,
        cells: newCols.map((_, j) => p[j] || ""),
      })),
    ]);
  };

  const updateCell = (id: number, j: number, v: string) =>
    setRows((r) =>
      r.map((x) =>
        x.id === id
          ? { ...x, cells: x.cells.map((c, k) => (k === j ? v : c)) }
          : x
      )
    );

  const renameCol = (j: number, v: string) =>
    setCols((cs) => cs.map((x, k) => (k === j ? v : x)));

  const deleteCol = (j: number) => {
    setCols((c) => c.filter((_, k) => k !== j));
    setRows((r) =>
      r.map((x) => ({ ...x, cells: x.cells.filter((_, k) => k !== j) }))
    );
    const fix = (s: number) => (j < s ? s - 1 : j === s ? 0 : s);
    setNameCol(fix(nameCol));
    setPhoneCol(fix(phoneCol));
  };

  const addCol = () => {
    setCols((c) => [...c, "New Column"]);
    setRows((r) => r.map((x) => ({ ...x, cells: [...x.cells, ""] })));
  };

  const addEmptyRow = () =>
    setRows((r) => [
      ...r,
      { id: Date.now(), sent: false, cells: cols.map(() => "") },
    ]);

  const preview = rows.find((r) => r.id === previewId) || null;
  const previewMsg = preview
    ? buildMessage(tpl, preview.cells, cols, nameCol, phoneCol)
    : "";
  const previewNum = preview ? toNumber(preview.cells[phoneCol] || "") : "";
  const previewUrl = preview
    ? mode === "app"
      ? `whatsapp://send?phone=${previewNum}&text=${encodeURIComponent(previewMsg)}`
      : `https://web.whatsapp.com/send?phone=${previewNum}&text=${encodeURIComponent(previewMsg)}`
    : "";

  const send = () => {
    if (!preview) return;
    setRows((r) =>
      r.map((x) => (x.id === preview.id ? { ...x, sent: true } : x))
    );
    if (mode === "app") window.location.href = previewUrl;
    else window.open(previewUrl, "wa");
    setPreviewId(null);
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-100/80 text-slate-800 lg:h-screen lg:overflow-hidden">
      {/* Blue Top Header Bar */}
      <header className="shrink-0 bg-blue-600 px-4 py-3.5 text-white shadow-sm sm:px-6">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 ring-1 ring-inset ring-white/25">
              <svg
                className="h-5 w-5 text-white"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path
                  d="M17.5 2.5L9 11M17.5 2.5l-5 15-3.5-6.5L2.5 7.5l15-5z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              WhatsApp Lead Sender
            </h1>
          </div>

          <p className="text-sm font-medium text-blue-100">
            1. Paste leads · 2. Configure template · 3. Send row by row
          </p>
        </div>
      </header>

      {/* Main 35% / 65% Full-Height Workspace */}
      <main className="mx-auto flex min-h-0 w-full max-w-[1600px] flex-1 flex-col px-4 py-4 sm:px-6">
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-5 lg:grid-cols-[minmax(360px,30%)_minmax(0,1fr)]">
          {/* Left Column (35%) */}
          <div className="flex flex-col gap-5 lg:h-full lg:overflow-y-auto lg:pr-1">
            <PasteLeads onAdd={addRows} />
            <TemplateSettings
              tpl={tpl}
              onTpl={setTpl}
              cols={cols}
              nameCol={nameCol}
              onNameCol={setNameCol}
              phoneCol={phoneCol}
              onPhoneCol={setPhoneCol}
              mode={mode}
              onMode={setMode}
            />
          </div>

          {/* Right Column (65%): Full-Height Spreadsheet */}
          <div className="flex min-h-0 min-w-0 flex-col lg:h-full">
            <LeadsTable
              cols={cols}
              rows={rows}
              onRenameCol={renameCol}
              onDeleteCol={deleteCol}
              onAddCol={addCol}
              onAddRow={addEmptyRow}
              onClear={() => setRows([])}
              onCell={updateCell}
              onPreview={setPreviewId}
              onDeleteRow={(id) => setRows((x) => x.filter((y) => y.id !== id))}
            />
          </div>
        </div>
      </main>

      {preview && (
        <PreviewModal
          name={preview.cells[nameCol]}
          number={previewNum}
          message={previewMsg}
          onCancel={() => setPreviewId(null)}
          onSend={send}
        />
      )}
    </div>
  );
}