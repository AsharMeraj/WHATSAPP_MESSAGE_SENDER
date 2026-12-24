export type Row = {
  id: number;
  cells: string[];
  sent: boolean;
};

export type Mode = "app" | "web";

export const DEFAULT_COLS = [
  "Business Name",
  "Given Phone",
  "Business Type",
  "Address",
];

export const DEFAULT_TPL = `Asalam o Alaikum! Hope you are doing well.

Hum ek software development team hain. Humne notice kiya hai ke [Business Type] owners ko products aur categories ki queries WhatsApp par handle karni parti hain.

Hum *[Business Name]* ke liye ek website bana sakte hain jahan customers khud products aur details search kar sakein, aur aap sirf link share karein.

What we'll provide:
• Product listing & online store
• Online payments
• Complete setup & management
• 3 months maintenance included

Aapko kuch handle nahi karna, everything managed by us.

Should I share a short demo?`;

export const splitLine = (line: string) => {
  let parts = line.split("\t");

  if (parts.length < 2) {
    parts = line.split(/\s{2,}/);
  }

  parts = parts.map((part) => part.trim());

  while (parts.length && !parts[parts.length - 1]) {
    parts.pop();
  }

  return parts;
};

export const toNumber = (value: string) => {
  let digits = value.replace(/\D/g, "").replace(/^0+/, "");

  if (!(digits.startsWith("92") && digits.length >= 12)) {
    digits = "92" + digits;
  }

  return digits;
};

export const buildMessage = (
  tpl: string,
  cells: string[],
  cols: string[],
  nameCol: number,
  phoneCol: number
) =>
  tpl.replace(/\[([^\]]+)\]/g, (match, variable: string) => {
    const key = variable.trim().toLowerCase();

    if (key === "business name" || key === "name") {
      return cells[nameCol] || "";
    }

    if (key === "given phone" || key === "phone") {
      return cells[phoneCol] || "";
    }

    const index = cols.findIndex(
      (column) => column.trim().toLowerCase() === key
    );

    return index >= 0 ? cells[index] || "" : match;
  });