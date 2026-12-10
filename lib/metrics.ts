import type { OrderLine } from "./types";
function inRange(value: string | null | undefined, startDate: string, endDate: string): boolean {
  return Boolean(value) && value! >= startDate && value! <= endDate;
}
/** Product with the highest total ordered quantity, filtered by order_date. */
export function getMostSoldItem(rows: OrderLine[], startDate: string, endDate: string) {
  const totals = new Map<string, number>();
  rows.filter(r => inRange(r.order_date, startDate, endDate)).forEach(r => totals.set(r.product_title, (totals.get(r.product_title) ?? 0) + r.quantity));
  return [...totals.entries()].map(([product, quantity]) => ({ product, quantity }))
    .sort((a, b) => b.quantity - a.quantity || a.product.localeCompare(b.product))[0] ?? null;
}
/** Sales channel with the most distinct orders, filtered by order_date. */
export function getMostActiveSalesChannel(rows: OrderLine[], startDate: string, endDate: string) {
  const ordersByChannel = new Map<string, Set<string>>();
  rows.filter(r => inRange(r.order_date, startDate, endDate)).forEach(r => {
    if (!ordersByChannel.has(r.sales_channel)) ordersByChannel.set(r.sales_channel, new Set());
    ordersByChannel.get(r.sales_channel)!.add(r.order_id);
  });
  return [...ordersByChannel.entries()].map(([channel, orders]) => ({ channel, orders: orders.size }))
    .sort((a, b) => b.orders - a.orders || a.channel.localeCompare(b.channel))[0] ?? null;
}
/** Product with the fewest returned line items by return_date. Products with no returns are included. */
export function getLeastReturnedItem(rows: OrderLine[], startDate: string, endDate: string) {
  const returnedCounts = new Map<string, number>();
  rows.forEach(r => { if (r.returned && inRange(r.return_date, startDate, endDate)) returnedCounts.set(r.product_title, (returnedCounts.get(r.product_title) ?? 0) + 1); });
  return [...new Set(rows.map(r => r.product_title))]
    .map(product => ({ product, returns: returnedCounts.get(product) ?? 0 }))
    .sort((a, b) => a.returns - b.returns || a.product.localeCompare(b.product))[0] ?? null;
}
/** Sum of quantity on order lines by order_date. Returned lines remain included. */
export function getQuantitySold(rows: OrderLine[], startDate: string, endDate: string): number {
  return rows.filter(r => inRange(r.order_date, startDate, endDate)).reduce((sum, r) => sum + r.quantity, 0);
}
/** Revenue by Sunday-starting week; returned lines are excluded from line_total. */
export function getWeeklySales(rows: OrderLine[], startDate: string, endDate: string) {
  const totals = new Map<string, number>();
  rows.filter(r => !r.returned && inRange(r.order_date, startDate, endDate)).forEach(r => {
    const date = new Date(`${r.order_date}T12:00:00`); const sunday = new Date(date);
    sunday.setDate(date.getDate() - date.getDay());
    const key = `${sunday.getFullYear()}-${String(sunday.getMonth()+1).padStart(2,"0")}-${String(sunday.getDate()).padStart(2,"0")}`;
    totals.set(key, (totals.get(key) ?? 0) + r.line_total);
  });
  return [...totals.entries()].sort(([a],[b]) => a.localeCompare(b)).map(([weekStart,sales]) => ({weekStart,sales:Number(sales.toFixed(2))}));
}
/** Count distinct customers flagged as repeat customers on qualifying order lines. */
export function getRepeatCustomers(rows: OrderLine[], startDate: string, endDate: string): number {
  return new Set(rows.filter(r => inRange(r.order_date,startDate,endDate) && r.is_repeat_customer).map(r => r.customer_id)).size;
}