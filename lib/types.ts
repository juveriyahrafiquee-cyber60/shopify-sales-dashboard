export interface OrderLine {
  order_id: string; line_item_id: string; order_date: string; customer_id: string;
  is_repeat_customer: boolean; product_id: string; product_title: string;
  product_category: string; variant: string; quantity: number; unit_price: number;
  discount_amount: number; line_total: number; sales_channel: string;
  fulfillment_status: string; returned: boolean; return_date: string | null;
  return_reason: string | null; refund_amount: number | null;
}
export interface RankedMetric { label: string; value: number; }
