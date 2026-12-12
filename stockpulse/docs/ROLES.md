# Roles and ownership

Work only inside your own files. If you need a change in someone else's file, ask the owner.
Estimated effort in units (1 unit is about half a day); the aim is roughly equal shares.

| Role | Owns | Units |
|---|---|---|
| R1 Design & lead | `src/assets/index.css`, animations, favicon, `config/`, `lib/`, `App.tsx`, `main.tsx`, merges | 10 |
| R2 UI kit & app shell | `components/ui` (Button, Input, Modal, StockBadge, StatCard), `utils/formatCurrency.ts`, `components/layout` (AppShell, Sidebar, Topbar, network-status hook) | 12 |
| R3 Auth & routing | `features/auth`, `LoginPage`, `routes/AppRouter.tsx`, `types/auth.types.ts`, `002_auth_profiles.sql` | 10 |
| R4 Schema & data | `001_schema.sql` (tables, constraints, indexes, RLS), seed data, `types/database.types.ts`, `docs/API_CONTRACT.md` | 12 |
| R5 Products & release | `features/inventory` product CRUD (`inventoryApi`, ProductTable, ProductFormModal), `InventoryPage`, README, CI, Vercel deploy | 12 |
| R6 Stock movements | `003_stock_functions.sql`, RestockModal, QuickAdjustPopover, `stockMovementsApi` | 10 |
| R7 POS counter | `features/pos` ProductGrid, `useCartStore`, keyboard shortcuts, ReceiptModal, `PosPage` | 11 |
| R8 Checkout | `004_process_sale.sql`, `salesApi`, CartDrawer, optimistic rollback, offline sync | 12 |
| R9 Dashboard & offline queue | `005_run_rate.sql`, `utils/calculateRunRate.ts`, `lowStockApi`, LowStockAlertPanel, `DashboardPage`, `pos/offline` queue storage | 11 |
| R10 Reports & EOD | `006_reporting.sql`, `reportsApi`, DailySalesChart, AuditLogTable, `utils/exportCsv.ts`, `ReportsPage` | 11 |

Migration files keep their number prefix so they never collide.
One GitHub issue per deliverable, assigned to one person.
