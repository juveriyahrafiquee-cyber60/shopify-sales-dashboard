# Original Project Prompt

Create a Next.js + TypeScript repository named **Shopify Sales Dashboard** using the **Store Order History, May to October 2025** CSV.

## Data requirements
- Keep returned items in the dataset. Do not drop returned rows.
- Preserve all rows from the supplied CSV.
- Use the supplied CSV as the dashboard's data source.

## Metrics
Implement the following metrics:
1. **Most sold item**
2. **Most active sales channel**
3. **Least returned item**
4. **Quantity sold**
5. **Weekly sales** — calculate the sum of `line_total`, excluding returned items.
6. **Repeat customers** — use the `is_repeat_customer` field.

## Date rules
Use **27 October 2025** as the fixed current date for the dashboard's date calculations.

- **Last week:** Sunday, 19 October 2025 through Saturday, 25 October 2025.
- **This month:** 1 October 2025 through 27 October 2025.
- Date-range boundaries are inclusive.
- Each metric function must accept a start date and an end date.
- Metrics based on returns must use `return_date` for their date filtering.

## Project and documentation requirements
- Create a separate function for each metric.
- Include a README explaining the implementation and assumptions.
- Keep returned rows in the data even when a particular metric excludes them from its calculation.
- Push all project files to the GitHub repository.

## Assumptions to document
Document any assumptions needed to interpret the CSV and calculate the metrics, including date handling, returned-item treatment, and tie-breaking where applicable.
