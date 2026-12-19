export type Row = { id: number; cells: string[]; sent: boolean };
export type Mode = "app" | "web";

export const DEFAULT_COLS = ["Business Name", "Given Phone", "Business Type For Copy", "Business Type", "Website", "Address"];

export const DEFAULT_TPL = `Assalam o Alaikum! Hope you are doing well.

Hum ek software development team hain. Humne note kiya hai ke [Business Type] business owners ko apne products manage karne mein masla hota hai. We can build a custom system for *[Business Name]* as well, and next 3 to 4 months mein aapko saari cheezein ek jagah manage mil jayengi.

*What we'll provide:*
• Complete product listing of your inventory
• All products added to your online store (with photos, prices, details)
• Professional website where customers can browse products themselves
• Live online payment system
• Setup, product uploading and ongoing management, all handled by us
• 3 months of maintenance included after delivery

Is se aapko apne products manage karne ki zaroorat nahi, we will handle everything.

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