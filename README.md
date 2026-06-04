# PnL-Dashboard-
A full-stack enterprise Profit &amp; Loss (PnL) dashboard built with Angular 17, Node.js, and D3.js to aggregate and visualize real-time General Ledger financial data.

 # Full-Stack Enterprise Profit & Loss (PnL) Dashboard

A production-grade, full-stack financial analytics application designed to ingest corporate General Ledger records, execute complex financial aggregations, and render high-performance, interactive PnL statements for corporate decision-making.

This system replaces static, fragmented financial spreadsheets with a centralized, dynamic dashboard driven by a robust relational database backend and an interactive custom data-visualization frontend.

---

##  System Architecture & Data Flow

```text
  [ Relational SQL DB ]  ──► Contains raw General Ledger transaction records
           │
           ▼
 ┌────────────────────────────────────────────────────────┐
 │                 NODE.JS / EXPRESS BACKEND              │
 │  • Aggregation controllers (Revenue, COGS, OpEx)       │
 │  • Dynamic period-over-period margin calculations      │
 │  • Secure RESTful API endpoints                        │
 └─────────────────────────┬──────────────────────────────┘
                           │
                           ▼ (JSON Payloads)
 ┌────────────────────────────────────────────────────────┐
 │                   ANGULAR 17 FRONTEND                  │
 │  • Component-driven UI for financial line-items        │
 │  • Reusable hierarchical data structures               │
 └─────────────────────────┬──────────────────────────────┘
                           │
                           ▼
 ┌────────────────────────────────────────────────────────┐
 │                 D3.JS VISUALIZATION LAYER              │
 │  • Interactive trend lines and margin charts           │
 │  • Custom, high-performance financial data rendering   │
 └────────────────────────────────────────────────────────┘
