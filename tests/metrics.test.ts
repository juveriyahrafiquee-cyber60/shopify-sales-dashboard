import { describe, expect, it } from "vitest";
import { getLeastReturnedItem,getMostActiveSalesChannel,getMostSoldItem,getQuantitySold,getRepeatCustomers,getWeeklySales } from "../lib/metrics";
import type { OrderLine } from "../lib/types";
const row=(overrides:Partial<OrderLine>={}):OrderLine=>({order_id:"O1",line_item_id:"L1",order_date:"2025-10-20",customer_id:"C1",is_repeat_customer:false,product_id:"P1",product_title:"Alpha",product_category:"Tops",variant:"M",quantity:2,unit_price:10,discount_amount:0,line_total:20,sales_channel:"Online",fulfillment_status:"fulfilled",returned:false,return_date:null,return_reason:null,refund_amount:null,...overrides});
describe("dashboard metrics",()=>{
 const rows=[row(),row({order_id:"O2",line_item_id:"L2",product_title:"Beta",quantity:3,sales_channel:"Shop",is_repeat_customer:true,customer_id:"C2"}),row({order_id:"O3",line_item_id:"L3",product_title:"Alpha",returned:true,return_date:"2025-10-22",quantity:1,line_total:10})];
 it("ranks products by quantity",()=>expect(getMostSoldItem(rows,"2025-10-19","2025-10-25")?.product).toBe("Alpha"));
 it("ranks channels by distinct orders",()=>expect(getMostActiveSalesChannel(rows,"2025-10-19","2025-10-25")?.orders).toBe(2));
 it("uses return_date and includes zero-return products",()=>expect(getLeastReturnedItem(rows,"2025-10-19","2025-10-25")?.returns).toBe(0));
 it("keeps returned quantity in gross quantity sold",()=>expect(getQuantitySold(rows,"2025-10-19","2025-10-25")).toBe(6));
 it("excludes returned lines from weekly sales",()=>expect(getWeeklySales(rows,"2025-10-19","2025-10-25")[0].sales).toBe(40));
 it("counts distinct flagged repeat customers",()=>expect(getRepeatCustomers(rows,"2025-10-19","2025-10-25")).toBe(1));
});