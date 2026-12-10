# Shopify Sales Dashboard

A Next.js + TypeScript dashboard built from the supplied **Store Order History, May to October 2025** CSV.

## Features

- Six independent, reusable metric functions in `lib/metrics.ts`.
- Inclusive start/end date filtering.
- KPI cards for most sold item, most active sales channel, least returned item, quantity sold, and repeat customers.
- Sunday-starting weekly sales chart.
- Original CSV preserved in `public/data/store-order-history.csv`; returned records are not removed.
- Fixed reporting reference date: **27 October 2025**.

## Reporting date rules

- **Last week:** Sunday 19 October 2025 through Saturday 25 October 2025 (inclusive).
- **This month:** 1 October 2025 through 27 October 2025 (inclusive).
- **Return metrics:** filter by `return_date`, not `order_date`.
- **Other order metrics and weekly sales:** filter by `order_date`.
- Date comparisons are inclusive.

## Metrics and function signatures

All six functions accept the source rows plus an inclusive `startDate` and `endDate` in `YYYY-MM-DD` format.

| Metric | Function | Calculation |
|---|---|---|
| Most sold item | `getMostSoldItem(rows, startDate, endDate)` | Sum `quantity` by `product_title`, using `order_date`. |
| Most active sales channel | `getMostActiveSalesChannel(rows, startDate, endDate)` | Count distinct `order_id` values per `sales_channel`, using `order_date`. |
| Least returned item | `getLeastReturnedItem(rows, startDate, endDate)` | Count returned line items per product where `return_date` is in range; includes products with zero returns. |
| Quantity sold | `getQuantitySold(rows, startDate, endDate)` | Sum `quantity` for order lines in range, using `order_date`. |
| Weekly sales | `getWeeklySales(rows, startDate, endDate)` | Group by Sunday-starting week and sum `line_total`; exclude rows with `returned === true`; use `order_date`. |
| Repeat customers | `getRepeatCustomers(rows, startDate, endDate)` | Count distinct `customer_id` where `is_repeat_customer === true`, using `order_date`. |

## Assumptions

1. **Most sold item** means highest total `quantity`, not highest number of line items or revenue.
2. **Most active sales channel** means the channel with the greatest number of distinct orders (`order_id`), rather than line items or units.
3. **Least returned item** is based on the number of returned line-item records, not returned units or refund value. Products with no returns in the selected return-date window are included and can therefore tie at zero.
4. **Quantity sold** is gross ordered quantity. Returned rows remain in the dataset and are included in this metric; returns are reported separately.
5. **Weekly sales** uses `order_date` to assign a week, sums `line_total`, and excludes any line where `returned` is true. It does not subtract `refund_amount` separately.
6. **Repeat customers** means distinct customers whose `is_repeat_customer` flag is true on at least one line in the selected order-date window. The flag is used as provided; it is not recalculated from order history.
7. When a metric has a tie, the alphabetically first product/channel is returned for a stable result.
8. Currency is displayed as USD because the CSV contains numeric prices but no currency field. Change the formatter in `app/page.tsx` if the store currency is different.
9. The dashboard defaults to the specified October month window. The date picker is capped at the fixed reference date, 27 October 2025.
10. The source CSV is copied unchanged to the public data directory. Parsing converts values in memory but does not remove returned records.

## Dataset

- Source file: `public/data/store-order-history.csv`
- Source rows: 28 line items
- Columns: `order_id`, `line_item_id`, `order_date`, `customer_id`, `is_repeat_customer`, `product_id`, `product_title`, `product_category`, `variant`, `quantity`, `unit_price`, `discount_amount`, `line_total`, `sales_channel`, `fulfillment_status`, `returned`, `return_date`, `return_reason`, `refund_amount`.

## Getting started

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Validation

```bash
npm test
npm run build
```

## Repository

This project is published at [github.com/juveriyahrafiquee-cyber60/shopify-sales-dashboard](https://github.com/juveriyahrafiquee-cyber60/shopify-sales-dashboard).
