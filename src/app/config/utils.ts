export type Row = { id: number; cells: string[]; sent: boolean };
export type Mode = "app" | "web";

export const DEFAULT_COLS = ["Business Name", "Given Phone", "Business Type For Copy", "Business Type", "Website", "Address"];

export const DEFAULT_TPL = `Assalam o Alaikum! Hope you are doing well.

Hum ne [Business Type] ke liye ek management system launch kiya hai. *[Business Name]* ke sessions, billing aur roz ki income aap apne phone par dekh sakte hain, you don't need to depend on the staff's calculation.

Key features:
• Live status and automatic session timers
• Instant billing, discounts and receipts
• Customer records and cashier shift management
• Daily/monthly revenue reports
• Activity log and role-based access (Owner/Manager/Cashier)

Launch offer: 6 months completely free, badle mein bas feedback aur ek testimonial. Agar samajh aaye to hi monthly charges, otherwise no payment.

Should I share the short demo?`;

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