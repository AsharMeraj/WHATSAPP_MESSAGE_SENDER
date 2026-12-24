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

const STORAGE_KEY = "wa-state-v2";

const normalizeHeader = (value: string) =>
  value.trim().toLowerCase().replace(/[^a-z0-9]/g, "");

const isHeaderRow = (cells: string[]) => {
  const normalized = cells.map(normalizeHeader);

  const hasName = normalized.some((cell) =>
    ["businessname", "name", "business"].includes(cell)
  );

  const hasPhone = normalized.some((cell) =>
    ["givenphone", "phone", "phonenumber", "contact", "contactnumber"].includes(
      cell
    )
  );

  const hasBusinessType = normalized.some((cell) =>
    ["businesstype", "businesstypeforcopy", "category", "type"].includes(cell)
  );

  const hasAddress = normalized.some((cell) =>
    ["address", "location"].includes(cell)
  );

  return hasName && hasPhone && (hasBusinessType || hasAddress);
};

const getColumnIndex = (
  cols: string[],
  patterns: RegExp[],
  fallback: number
) => {
  const index = cols.findIndex((column) =>
    patterns.some((pattern) => pattern.test(column.trim()))
  );

  return index >= 0 ? index : fallback;
};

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
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");

      if (saved) {
        setCols(Array.isArray(saved.cols) ? saved.cols : DEFAULT_COLS);
        setRows(Array.isArray(saved.rows) ? saved.rows : []);
        setTpl(typeof saved.tpl === "string" ? saved.tpl : DEFAULT_TPL);
        setNameCol(typeof saved.nameCol === "number" ? saved.nameCol : 0);
        setPhoneCol(typeof saved.phoneCol === "number" ? saved.phoneCol : 1);
        setMode(saved.mode === "web" ? "web" : "app");
      }
    } catch {
      // Ignore invalid saved state and use defaults.
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          cols,
          rows,
          tpl,
          nameCol,
          phoneCol,
          mode,
        })
      );
    } catch {
      // Ignore localStorage errors.
    }
  }, [cols, rows, tpl, nameCol, phoneCol, mode, loaded]);

  const addRows = (text: string) => {
    const lines = text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map(splitLine);

    if (!lines.length) return;

    let newCols = cols;
    let data = lines;

    if (isHeaderRow(lines[0])) {
      if (rows.length === 0) {
        newCols = lines[0];
        setCols(newCols);

        const nameIndex = getColumnIndex(
          newCols,
          [/business\s*name/i, /^name$/i],
          0
        );

        const phoneIndex = getColumnIndex(
          newCols,
          [/phone/i, /number/i, /contact/i],
          1
        );

        setNameCol(nameIndex);
        setPhoneCol(phoneIndex);
      }

      data = lines.slice(1);
    }

    if (!data.length) return;

    const start = Date.now();

    setRows((currentRows) => [
      ...currentRows,
      ...data.map((cells, index) => ({
        id: start + index,
        sent: false,
        cells: newCols.map((_, columnIndex) => cells[columnIndex] || ""),
      })),
    ]);
  };

  const updateCell = (id: number, columnIndex: number, value: string) =>
    setRows((currentRows) =>
      currentRows.map((row) =>
        row.id === id
          ? {
              ...row,
              cells: row.cells.map((cell, index) =>
                index === columnIndex ? value : cell
              ),
            }
          : row
      )
    );

  const renameCol = (columnIndex: number, value: string) =>
    setCols((currentCols) =>
      currentCols.map((column, index) =>
        index === columnIndex ? value : column
      )
    );

  const deleteCol = (columnIndex: number) => {
    setCols((currentCols) =>
      currentCols.filter((_, index) => index !== columnIndex)
    );

    setRows((currentRows) =>
      currentRows.map((row) => ({
        ...row,
        cells: row.cells.filter((_, index) => index !== columnIndex),
      }))
    );

    const fixIndex = (index: number) =>
      columnIndex < index
        ? index - 1
        : columnIndex === index
          ? 0
          : index;

    setNameCol(fixIndex(nameCol));
    setPhoneCol(fixIndex(phoneCol));
  };

  const addCol = () => {
    setCols((currentCols) => [...currentCols, "New Column"]);

    setRows((currentRows) =>
      currentRows.map((row) => ({
        ...row,
        cells: [...row.cells, ""],
      }))
    );
  };

  const addEmptyRow = () =>
    setRows((currentRows) => [
      ...currentRows,
      {
        id: Date.now(),
        sent: false,
        cells: cols.map(() => ""),
      },
    ]);

  const preview = rows.find((row) => row.id === previewId) || null;

  const previewMsg = preview
    ? buildMessage(tpl, preview.cells, cols, nameCol, phoneCol)
    : "";

  const previewNum = preview
    ? toNumber(preview.cells[phoneCol] || "")
    : "";

  const previewUrl = preview
    ? mode === "app"
      ? `whatsapp://send?phone=${previewNum}&text=${encodeURIComponent(previewMsg)}`
      : `https://web.whatsapp.com/send?phone=${previewNum}&text=${encodeURIComponent(previewMsg)}`
    : "";

  const send = () => {
    if (!preview) return;

    setRows((currentRows) =>
      currentRows.map((row) =>
        row.id === preview.id ? { ...row, sent: true } : row
      )
    );

    if (mode === "app") {
      window.location.href = previewUrl;
    } else {
      window.open(previewUrl, "wa");
    }

    setPreviewId(null);
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-100/80 text-slate-800 lg:h-screen lg:overflow-hidden">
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

      <main className="mx-auto flex min-h-0 w-full max-w-[1600px] flex-1 flex-col px-4 py-4 sm:px-6">
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-5 lg:grid-cols-[minmax(360px,30%)_minmax(0,1fr)]">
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
              onDeleteRow={(id) =>
                setRows((currentRows) =>
                  currentRows.filter((row) => row.id !== id)
                )
              }
            />
          </div>
        </div>
      </main>

      {preview && (
        <PreviewModal
          name={preview.cells[nameCol] || ""}
          number={previewNum}
          message={previewMsg}
          onCancel={() => setPreviewId(null)}
          onSend={send}
        />
      )}
    </div>
  );
}