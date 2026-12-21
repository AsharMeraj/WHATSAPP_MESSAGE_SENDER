export type Row = { id: number; cells: string[]; sent: boolean };
export type Mode = "app" | "web";

export const DEFAULT_COLS = ["Business Name", "Given Phone", "Business Type For Copy", "Business Type", "Website", "Address"];

export const DEFAULT_TPL = `Asalam o Alaikum! Hope you are doing well.

Hum ek software development team hain. Humne note kiya hai ke [Business Type] owners ko customers ki bohat queries handle karni parti hain, har product aur category ke baare mein, aur sab kuch WhatsApp par bhejna parta hai. We can build a proper website for *[Business Name]* jahan customer khud search kar ke saari details dekh sakta hai, aap bas link share karein. 3 to 4 months mein aapki saari cheezein ek jagah manage ho jayengi.

*What we'll provide:*
• Product listing & online store
• Live online payments
• Full setup & management by us
• 3 months maintenance included

Aapko kuch handle karne ki zaroorat nahi, we will handle everything.

Should I share a short demo?`;

export const splitLine = (l: string) => {
  let p = l.split("\t");
  if (p.length < 2) p = l.split(/\s{2,}/);
  p = p.map((s) => s.trim());
  while (p.length && !p[p.length - 1]) p.pop();
  return p;
};

export const toNumber = (v: string) => {
  let d = v.replace(/\D/g, "").replace(/^0+/, "");
  if (!(d.startsWith("92") && d.length >= 12)) d = "92" + d;
  return d;
};

export const buildMessage = (tpl: string, cells: string[], cols: string[], nameCol: number, phoneCol: number) =>
  tpl.replace(/\[([^\]]+)\]/g, (m, k: string) => {
    const key = k.trim().toLowerCase();
    if (key === "business name" || key === "name") return cells[nameCol] || "";
    if (key === "phone") return cells[phoneCol] || "";
    const i = cols.findIndex((c) => c.trim().toLowerCase() === key);
    return i >= 0 ? cells[i] || "" : m;
  });