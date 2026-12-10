"use client";
import { useEffect, useMemo, useState } from "react";
import Papa from "papaparse";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getLeastReturnedItem, getMostActiveSalesChannel, getMostSoldItem, getQuantitySold, getRepeatCustomers, getWeeklySales } from "@/lib/metrics";
import type { OrderLine } from "@/lib/types";
const TODAY = "2025-10-27"; const INITIAL_START = "2025-10-01"; const INITIAL_END = TODAY;
function parseRows(raw: Record<string,string>[]): OrderLine[] {
 return raw.filter(r=>r.line_item_id).map(r=>({...r,is_repeat_customer:r.is_repeat_customer==="true",returned:r.returned==="true",quantity:Number(r.quantity),unit_price:Number(r.unit_price),discount_amount:Number(r.discount_amount),line_total:Number(r.line_total),refund_amount:r.refund_amount?Number(r.refund_amount):null,return_date:r.return_date||null,return_reason:r.return_reason||null})) as OrderLine[];
}
const money=(n:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:2}).format(n);
export default function Dashboard(){
 const [rows,setRows]=useState<OrderLine[]>([]); const [startDate,setStartDate]=useState(INITIAL_START); const [endDate,setEndDate]=useState(INITIAL_END); const [loading,setLoading]=useState(true); const [error,setError]=useState("");
 useEffect(()=>{fetch("/data/store-order-history.csv").then(res=>{if(!res.ok)throw new Error("Could not load the CSV dataset.");return res.text();}).then(csv=>{const parsed=Papa.parse<Record<string,string>>(csv,{header:true,skipEmptyLines:true});setRows(parseRows(parsed.data));setLoading(false);}).catch(err=>{setError(err.message);setLoading(false);});},[]);
 const metrics=useMemo(()=>({mostSold:getMostSoldItem(rows,startDate,endDate),activeChannel:getMostActiveSalesChannel(rows,startDate,endDate),leastReturned:getLeastReturnedItem(rows,startDate,endDate),quantity:getQuantitySold(rows,startDate,endDate),weekly:getWeeklySales(rows,startDate,endDate),repeatCustomers:getRepeatCustomers(rows,startDate,endDate)}),[rows,startDate,endDate]);
 const returnedCount=rows.filter(r=>r.returned).length;
 if(loading)return <main className="shell"><p className="muted">Loading store order history…</p></main>;
 if(error)return <main className="shell"><p className="error">{error}</p></main>;
 return <main className="shell">
  <header className="topbar"><div><p className="eyebrow">STORE ANALYTICS · 2025</p><h1>Sales overview</h1><p className="subtitle">A clear view of orders, products, channels and returns.</p></div><div className="date-chip"><span>REFERENCE DATE</span><strong>27 OCT 2025</strong></div></header>
  <section className="filter-panel"><div><label htmlFor="start">Start date</label><input id="start" type="date" value={startDate} max={endDate} onChange={e=>setStartDate(e.target.value)}/></div><div><label htmlFor="end">End date</label><input id="end" type="date" value={endDate} min={startDate} max={TODAY} onChange={e=>setEndDate(e.target.value)}/></div><button onClick={()=>{setStartDate("2025-10-19");setEndDate("2025-10-25");}}>Last week</button><button className="secondary" onClick={()=>{setStartDate(INITIAL_START);setEndDate(INITIAL_END);}}>This month</button><span className="range-note">Inclusive · order metrics use order date; returns use return date</span></section>
  <section className="metrics-grid">
   <article className="metric-card accent"><p>Most sold item</p><h2>{metrics.mostSold?.product??"—"}</h2><span>{metrics.mostSold?.quantity??0} units ordered</span></article>
   <article className="metric-card"><p>Most active channel</p><h2>{metrics.activeChannel?.channel??"—"}</h2><span>{metrics.activeChannel?.orders??0} distinct orders</span></article>
   <article className="metric-card"><p>Least returned item</p><h2>{metrics.leastReturned?.product??"—"}</h2><span>{metrics.leastReturned?.returns??0} returned line items</span></article>
   <article className="metric-card"><p>Quantity sold</p><h2>{metrics.quantity.toLocaleString()}</h2><span>Units on order lines</span></article>
   <article className="metric-card"><p>Repeat customers</p><h2>{metrics.repeatCustomers.toLocaleString()}</h2><span>Distinct customers flagged repeat</span></article>
   <article className="metric-card"><p>Returned line items</p><h2>{returnedCount}</h2><span>Across the complete dataset</span></article>
  </section>
  <section className="chart-panel"><div className="section-heading"><div><p className="eyebrow">REVENUE TREND</p><h2>Weekly sales</h2></div><p>Returned line items excluded</p></div>
   {metrics.weekly.length?<div className="chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={metrics.weekly} margin={{top:12,right:16,left:8,bottom:8}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e9e9e4"/><XAxis dataKey="weekStart" tickFormatter={v=>new Date(`${v}T12:00:00`).toLocaleDateString("en-US",{month:"short",day:"numeric"})} tickLine={false} axisLine={false}/><YAxis tickFormatter={v=>`$${v}`} tickLine={false} axisLine={false}/><Tooltip formatter={v=>money(Number(v))} labelFormatter={v=>`Week starting ${v}`}/><Bar dataKey="sales" fill="#c4ed69" radius={[7,7,0,0]}/></BarChart></ResponsiveContainer></div>:<p className="empty">No sales in the selected date range.</p>}
   <div className="chart-foot"><span>WEEK STARTS SUNDAY</span><strong>{money(metrics.weekly.reduce((s,w)=>s+w.sales,0))} total</strong></div>
  </section>
  <footer><span>SHOPIFY SALES DASHBOARD</span><span>{rows.length} source rows · {returnedCount} returned · none removed</span></footer>
 </main>;
}