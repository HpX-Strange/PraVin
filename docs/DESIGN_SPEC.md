# Folio: Frontend Design Spec

Source of truth for building the Folio web app (AI-powered investment portfolio manager).
Screenshots in `docs/design/` show the intended look. This file gives the exact values.
If the two disagree, stop and ask. Do not guess.

Status labels used below:
- **Specified**: shown in the design, follow it exactly.
- **Proposed**: not in the design, a sensible default. Follow it, but it can change.

---

## 1. Global rules

### 1.1 Stack (web/)
React 18, TypeScript (strict), Vite, Tailwind, React Router, TanStack Query, Recharts.
Charts may be Recharts or hand-built SVG, as long as they match the screenshots.

### 1.2 Design tokens (Specified)
Define these as CSS variables, then map them into Tailwind per the installed version.

| Token | Value | Use |
|---|---|---|
| `--page` | `#F6F7F9` | App background |
| `--card` | `#FFFFFF` | Cards, sidebar |
| `--border` | `#E3E6EB` | Card and sidebar borders |
| `--divider` | `#EEF0F3` | Table row lines, bar tracks, neutral chips |
| `--input-border` | `#D5D9E0` | Inputs, secondary buttons |
| `--ink` | `#0F172A` | Primary text |
| `--ink-2` | `#334155` | Secondary text, nav links, tabs |
| `--muted` | `#5B6472` | Labels, captions |
| `--brand` | `#3D4DB7` | Primary buttons, selected states, main chart line |
| `--brand-ink` | `#2B3A9E` | Text on brand tint |
| `--brand-tint` | `#E8EEFF` | Active nav item, selected tab, icon boxes, user chat bubble |
| `--gain` | `#0F766E` | Gains only |
| `--gain-chip-bg` / `--gain-chip-ink` | `#E6F4F1` / `#0B5D56` | Positive delta chip |
| `--loss` | `#B42318` | Losses only |
| `--loss-chip-bg` / `--loss-chip-ink` | `#FDECEA` / `#9B1C12` | Negative delta chip, drawdown fill |
| `--sky` | `#38A3D1` | Second chart series, Debt |
| `--amber` | `#D69E2E` | Gold |
| `--slate-400` | `#94A3B8` | Cash, axes |
| `--benchmark` | `#6B7280` | Benchmark line (dashed) |
| `--tooltip-bg` | `#0F172A` | Chart tooltip |

**Rule:** green and red mean profit and loss only. Brand color is indigo. Never use green for buttons, tabs or branding.

### 1.3 Typography (Specified)
- Font: Inter 400, 500, 600 (Google Fonts), fallback `system-ui, sans-serif`.
- Use `font-variant-numeric: tabular-nums` on the whole app, so numbers align.
- Body 14px. Table text 13px. Labels and captions 12px. Card titles (h2) 15px / 600. Page title (h1) 22px / 600. KPI value 24px / 600. Analytics tile value 20px / 600. Logo "Folio" 18px / 600.

### 1.4 Shape and spacing (Specified)
- Card: white, 1px `--border`, radius 12px, padding 16px. No shadow.
- Page content padding 20px 24px. Vertical gap between sections 16px. Grid gaps 12px.
- Button and input radius 8px. Chips and pills radius 999px.
- App max width 1280px, centered.

### 1.5 Formatting rules (Specified)
All number formatting goes through `web/src/lib/format.ts`.
- Money: Indian grouping, rupee sign. `formatINR(1248300)` gives `₹12,48,300`. With decimals: `₹5,372.40`.
- Percent: one decimal. Signed when it is a change: `+18.4%`, `−14.6%`. Use the real minus sign `−` (U+2212).
- Deltas always show an arrow: `▲ 0.9%` (gain color) or `▼ 0.6%` (loss color). Never rely on color alone.
- Dates: `30 Oct 2026`.
- Tabular numbers everywhere (see 1.3).

### 1.6 Accessibility (Specified unless marked)
- Semantic HTML. Buttons are `<button>`, navigation is `<nav aria-label="Main">`, the active nav link has `aria-current="page"`.
- Selected tabs and filters use `aria-pressed="true"`.
- Touch targets at least 44px tall.
- Every input has a label or `aria-label`.
- Tables use `<th scope="col">`.
- Every chart has a text equivalent: `role="img"` plus an `aria-label` describing the takeaway.
- Decorative icons and initial-circles use `aria-hidden="true"`.
- **Proposed:** visible focus ring, 2px `--brand`, offset 2px.

### 1.7 Responsive behavior (Proposed, the design only shows 1280px)
- 1024px and up: as designed.
- 640 to 1023px: sidebar becomes a top bar with a menu button. Two-column grids become one column. KPI grid becomes 2 columns.
- Below 640px: single column. KPI grid 1 column. Wide tables scroll horizontally inside their own container. The page itself never scrolls sideways.

### 1.8 Theme (Proposed)
Light theme only for now. Use CSS variables so a dark theme can be added later without touching components.

### 1.9 Standard states (Proposed)
Every data-driven component needs three extra states:
- **Loading:** skeleton blocks with the same size as the content.
- **Empty:** a short message plus one action (for example "Add your first transaction" or "Import CSV").
- **Error:** a short message plus a Retry button.

### 1.10 Disclaimer (Specified)
Every page ends with: `Sample data. Educational tool, not investment advice.` (12px, `--muted`). Drop "Sample data." once real data is connected, but keep the rest.

---

## 2. App shell (Specified)

```
+----------+-----------------------------------------+
| Sidebar  | Main (padding 20px 24px, gap 16px)      |
| 208px    |  page header (h1 + subtitle + actions)  |
|          |  page content                           |
+----------+-----------------------------------------+
```

**Sidebar:** 208px wide, white, right border 1px `--border`, padding 20px 12px, items stacked with 2px gap. Logo text "Folio" at the top (padding 0 10px 16px).

Nav items, in this order, with routes:

| Label | Route |
|---|---|
| Dashboard | `/` |
| Holdings | `/holdings` |
| Transactions | `/transactions` |
| Analytics | `/analytics` |
| Optimizer | `/optimizer` |
| Backtest | `/backtest` |
| Watchlist | `/watchlist` |
| Alerts | `/alerts` |
| AI assistant | `/assistant` |

Nav item: padding 9px 10px, text `--ink-2`. Active: background `--brand-tint`, text `--brand-ink`, weight 500, radius 8px.

**Page header** (every page except Dashboard): left side h1 (22px/600) with a one-line subtitle (`--muted`, 4px above). Right side holds page actions (buttons). The Dashboard uses a toolbar instead (see 4.1).

---

## 3. Shared components

Build these once in `web/src/components/`. Every screen reuses them.

| Component | Spec |
|---|---|
| `Card` | See 1.4. Props: `padding`, `children`. |
| `Button` | `primary`: bg `--brand`, white text, 44px min height, padding 0 16px, radius 8px, weight 500. `secondary`: white bg, 1px `--input-border`, ink text. |
| `Chip` | Pill, 12px text, padding 2px 8px. Variants: `gain`, `loss`, `neutral` (`#EEF0F3` / `#334155`), `buy` (`#E8EEFF` / `#2B3A9E`), `sell` (`#FDF3E1` / `#7A4B05`). |
| `SegmentedTabs` | Buttons with min size 44px. Inactive: transparent, `--ink-2`. Active: `--brand-tint` bg, `--brand-ink` text, weight 500, `aria-pressed`. Used for ranges (1M 6M 1Y 5Y) and filters. |
| `FilterPills` | Like tabs but pill shaped (`#EEF0F3` bg, active `--brand-tint`). Used for All / Equity / Debt etc. |
| `KpiCard` | Card with label (12px muted), value (24px/600), delta chip below, and a 36px rounded icon box (`--brand-tint`, indigo stroke icon 20px) on the right. |
| `StatTile` | Smaller card, padding 12px: label 12px muted, value 20px/600, note 12px muted. |
| `DataTable` | Full width, 13px. Header cells 12px muted. Cell padding 10px 0, bottom border 1px `--divider`. First column left-aligned, all others right-aligned. |
| `InitialsAvatar` | Circle 28px (32px in market watch), bg `#EEF0F3`, text 12px/600 `--ink-2`, 2 letters. Used instead of company logos (logos are trademarked). |
| `Sparkline` | SVG 48x24, 1.5px stroke, gain or loss color. `aria-hidden`. |
| `WeightBar` | 64px x 6px track `#EEF0F3`, fill `--brand`. Fill width is `weight / 10 * 100`%, so a 10% holding fills the bar. Next to the weight text. |
| `RangeBar` | 120px x 6px track, with a 12px `--brand` dot (2px white border) at the position. Used for 52-week range. |
| `DonutChart` | 120px, ring width 16 (viewBox 100, r 40). Legend rows: color square, name, percent, amount. |
| `LineChart` | Gridlines `--border`. Portfolio line `--brand` 2.5px. Benchmark `--benchmark` 2px dashed (5 4). Tooltip: `--tooltip-bg`, white text, radius 8px, date on top (lighter), value below (600). |
| `Heatmap` | Grid of cells with numbers. Value ≥ 0.7: bg `#3D4DB7` white text. 0.4 to <0.7: `#B9C2EE` / `#1E2A78`. 0.2 to <0.4: `#E8EEFF` / `#1E2A78`. Below 0.2: `#F1F3F6` / `#334155`. Show the number in every cell. |
| `ChatBubble` | User: right aligned, `--brand-tint` bg, ink `#1E2A78`, radius 12px. Assistant: `--page` bg, 1px `--border`, radius 12px, with a small "Source:" line (12px muted). |
| `Toggle` | Checkbox labelled "On" with a 44px tall hit area. |

---

## 4. Screens

Each screen is a page component in `web/src/features/<name>/`, reading data only through hooks in `web/src/api/`.

### 4.1 Dashboard (`/`)

**Toolbar (flex, gap 12px):** portfolio switcher button (secondary, "Long-term growth ▾"), search input (flex 1, placeholder "Search stocks, ETFs, funds", aria-label "Search symbols"), primary button "Add transaction".

**KPI row:** 4 equal columns, gap 12px.

| Label | Value | Chip | Icon |
|---|---|---|---|
| Total value | ₹12,48,300 | gain: `▲ ₹8,420 (0.68%) today` | wallet |
| Total return | +18.4% | neutral: `XIRR 14.2% a year` | trending line |
| Sharpe ratio | 1.12 | gain: `▲ Nifty 50: 0.84` | activity pulse |
| Risk score | 6 / 10 | loss: `▼ Max drawdown −14.6%` | shield |

**Row 2 (grid 2fr 1fr):**
- *Performance vs Nifty 50* card: title left, `SegmentedTabs` right (1M, 6M, 1Y default, 5Y). `LineChart` with a tooltip. Legend below: `Portfolio +18.4%`, `Nifty 50 +11.9%`. The design shows a hover tooltip at the latest point: `30 Oct 2026 / ₹12,48,300`.
- *Allocation* card: title, donut centered, legend below, then a warning line (13px, `--loss`): `Technology is 34% of equity: above your 25% cap.` The warning appears only when a concentration alert is triggered.

**Row 3: Market watch card** (full width): title, then a grid `repeat(auto-fit, minmax(190px, 1fr))`, gap 16px. Each item: `InitialsAvatar` (32px), symbol (500), price and change (12px, gain/loss color), `Sparkline` on the right.

**Row 4 (grid 2fr 1fr):**
- *Top holdings* card: title, link "View all" (13px, `--brand-ink`) to `/holdings`, then a `DataTable` with columns Holding (avatar + symbol), Weight (text + `WeightBar`), Value, Day, Return. Show the 5 largest holdings by weight.
- *Ask Folio AI* card: title, one example exchange, then an input row (input + primary "Send"). The input sits at the bottom of the card. Sending navigates to or continues in `/assistant`.

**Mock data, performance (12 monthly points, indexed to 100):**
- Portfolio: 100, 101.3, 100.3, 104.9, 103.9, 108.5, 107.6, 111.5, 110.5, 114.8, 116.1, 118.4
- Nifty 50: 100, 100.6, 100.9, 102.7, 102.1, 105.1, 104.8, 106.8, 107.4, 109.2, 110.4, 111.9

**Allocation:**

| Class | Share | Amount | Color |
|---|---|---|---|
| Equity | 62% | ₹7,74,500 | `#3D4DB7` |
| Debt | 18% | ₹2,24,700 | `#38A3D1` |
| Gold | 8% | ₹99,900 | `#D69E2E` |
| Cash | 12% | ₹1,49,200 | `#94A3B8` |

**Market watch:**

| Initials | Name | Price | Change |
|---|---|---|---|
| NI | NIFTY 50 | 24,850 | ▲ 0.5% |
| SE | SENSEX | 81,420 | ▲ 0.4% |
| RE | RELIANCE | ₹2,935 | ▲ 0.9% |
| TC | TCS | ₹3,860 | ▼ 0.6% |
| HD | HDFCBANK | ₹1,720 | ▲ 0.4% |

### 4.2 Holdings (`/holdings`)

- **Header:** h1 "Holdings", subtitle "Every position, computed from your transactions." Actions: secondary "Export CSV", primary "Add transaction".
- **Filter row:** `FilterPills` All (default), Equity, Debt, Gold, Cash. A filter input on the far right (220px wide, aria-label "Filter holdings", placeholder "Filter by symbol").
- **Table card:** columns Holding (avatar + symbol bold 500, company name 12px muted below), Qty, Avg cost, Price, Value, Weight, Profit / loss, Day. P&L and Day use gain/loss colors with arrows. Footer note: "Showing 6 largest positions. Edit a position by adding a transaction."
- **Rule:** holdings are derived from transactions. There is no "edit position" form.

| Symbol | Name | Qty | Avg cost | Price | Value | Weight | P&L | Day |
|---|---|---|---|---|---|---|---|---|
| RELIANCE | Reliance Industries | 40 | ₹2,420 | ₹2,935 | ₹1,17,400 | 9.4% | ▲ ₹20,600 (21.3%) | ▲ 0.9% |
| HDFCBANK | HDFC Bank | 60 | ₹1,775 | ₹1,720 | ₹1,03,200 | 8.3% | ▼ ₹3,300 (3.1%) | ▲ 0.4% |
| GOLDBEES | Gold ETF | 1,250 | ₹73.2 | ₹79.92 | ₹99,900 | 8.0% | ▲ ₹8,400 (9.2%) | ▲ 0.3% |
| TCS | Tata Consultancy | 25 | ₹3,515 | ₹3,860 | ₹96,500 | 7.7% | ▲ ₹8,625 (9.8%) | ▼ 0.6% |
| INFY | Infosys | 50 | ₹1,658 | ₹1,890 | ₹94,500 | 7.6% | ▲ ₹11,600 (14.0%) | ▼ 1.1% |
| NIFTYBEES | Nifty 50 ETF | 300 | ₹230 | ₹268 | ₹80,400 | 6.4% | ▲ ₹11,400 (16.5%) | ▲ 0.7% |

### 4.3 Transactions (`/transactions`)

- **Header:** "Transactions", subtitle "The ledger your holdings and returns are built from." Actions: secondary "Import CSV", primary "Add transaction".
- **Stat tiles (3 columns):** Dividends received ₹2,220 ("Last 6 transactions"); Fees paid ₹131.40 ("Brokerage and charges"); Realized profit (Oct) +₹1,604 ("After fees, TCS sale").
- **Filter row:** `FilterPills` All, Buy, Sell, Dividend. A "Period" select on the right (Last 90 days, This year).
- **Table:** Date, Type (`Chip`: buy, sell, or neutral for Dividend), Symbol, Qty, Price, Fees, Amount. Amount is signed: outflows `−`, inflows `+`. Do not color it (cash flow is not profit or loss). Footer note: "Holdings are derived from this ledger. To fix a mistake, add a correcting entry."
- **Add transaction:** opens a form (a modal or a drawer). Fields: type, symbol, date, quantity, price, fees. **Proposed.**

| Date | Type | Symbol | Qty | Price | Fees | Amount |
|---|---|---|---|---|---|---|
| 28 Oct 2026 | Buy | NIFTYBEES | 20 | ₹268.00 | ₹12.40 | −₹5,372.40 |
| 21 Oct 2026 | Dividend | INFY | 50 | ₹21.00 | ₹0.00 | +₹1,050.00 |
| 14 Oct 2026 | Sell | TCS | 5 | ₹3,845.00 | ₹46.20 | +₹19,178.80 |
| 07 Oct 2026 | Buy | RELIANCE | 10 | ₹2,890.00 | ₹43.40 | −₹28,943.40 |
| 30 Sep 2026 | Buy | GOLDBEES | 250 | ₹78.40 | ₹29.40 | −₹19,629.40 |
| 18 Sep 2026 | Dividend | HDFCBANK | 60 | ₹19.50 | ₹0.00 | +₹1,170.00 |

### 4.4 Analytics (`/analytics`)

- **Header:** "Analytics", subtitle "Risk, drawdown and diversification, explained." Actions: `SegmentedTabs` 1Y (default), 3Y, 5Y.
- **Tile row (6 columns):** `StatTile`s.

| Label | Value | Note |
|---|---|---|
| Volatility | 14.8% | Annualized |
| Sharpe | 1.12 | Risk-adjusted return |
| Sortino | 1.58 | Downside risk only |
| Beta | 0.94 | vs Nifty 50 |
| Max drawdown | −14.6% | Peak to trough |
| VaR 95% | −1.7% | One-day estimate |

- **Row (2 equal columns):**
  - *Drawdown* card: area chart, fill `--loss-chip-bg`, stroke `--loss` 2px, zero line at the top, label `−14.6% low` at the trough. `aria-label`: "Drawdown chart: deepest fall of 14.6 percent, since recovered".
  - *Correlation between holdings* card: 5x5 `Heatmap` (RE, HD, TC, IN, GO) and a caption: "TCS and INFY move together (0.81), so they add little diversification. Gold is the best diversifier."
- **Stress tests card:** table Scenario / Estimated portfolio impact / Nifty 50. Portfolio impact in loss color with ▼.

Correlation matrix (order RE, HD, TC, IN, GO):
```
1.00  0.52  0.31  0.29 -0.04
0.52  1.00  0.38  0.35 -0.08
0.31  0.38  1.00  0.81 -0.02
0.29  0.35  0.81  1.00  0.01
-0.04 -0.08 -0.02 0.01  1.00
```

Stress tests:

| Scenario | Portfolio | Nifty 50 |
|---|---|---|
| 2008 financial crisis replay | ▼ 31.4% | ▼ 52.0% |
| COVID crash (Feb to Mar 2020) | ▼ 24.8% | ▼ 38.1% |
| Interest rates up 2 points | ▼ 6.4% | ▼ 4.9% |

Drawdown mock path (SVG coordinates, viewBox 560x190, zero line at y=20): `0,20 60,24 120,40 170,96 210,160 270,110 330,70 390,52 450,30 510,24 560,22`.

### 4.5 Optimizer (`/optimizer`)

- **Header:** "Optimizer", subtitle "Find a better risk and return balance, then review the trades before you act."
- **Row (grid 1fr 2fr):**
  - *Controls card:* fieldset "Strategy" with radios: Maximum Sharpe (default), Minimum volatility, Hierarchical risk parity. A range slider "Max weight per holding: 15%" (5 to 40, default 15). A "Lookback window" select (3 years default, 1 year, 5 years). Primary "Run optimization".
  - *Efficient frontier* card: curve in `--brand` 2.5px. A hollow dot (white fill, dark stroke) for Current, a filled brand dot for Max Sharpe, which sits on the curve. Axes: x "Volatility (risk)", y "Expected return". `aria-label`: "Efficient frontier: the max Sharpe portfolio earns more than the current one at similar risk".
- **Suggested trades card:** title, secondary "Export trade list" on the right. Table Holding / Current / Target / Action.
  - **Change from the screenshot:** show the action as a `buy` or `sell` `Chip` plus the amount (like Transactions). Do not color Buy green and Sell red, because green and red mean profit and loss.

| Holding | Current | Target | Action |
|---|---|---|---|
| TCS | 7.7% | 5.0% | Sell ₹33,700 |
| INFY | 7.6% | 5.0% | Sell ₹32,500 |
| NIFTYBEES | 6.4% | 10.0% | Buy ₹44,900 |
| Gold ETF | 8.0% | 12.0% | Buy ₹49,900 |

Frontier mock path (viewBox 560x260): axes `M60 30V220H520`, curve `M60 220C100 130 180 80 300 62S470 44 520 42`, Max Sharpe at (300,62), Current at (330,150).

### 4.6 Backtest (`/backtest`)

- **Header:** "Backtest", subtitle "Test a strategy on past data, with out-of-sample checks." Action: primary "Run backtest".
- **Row (grid 1fr 2fr):**
  - *Setup card:* selects Strategy (Maximum Sharpe, Hierarchical risk parity, Equal weight) and Rebalance (Quarterly, Monthly, Yearly); an input "Starting capital" (₹10,00,000); a checkbox "Walk-forward validation" (checked by default).
  - *Chart card:* title "Growth of ₹10,00,000, 2019 to 2026". Three lines: Maximum Sharpe (`--brand`, 2.5px), Equal weight (`--sky`, 2px), Nifty 50 (`--benchmark`, dashed). Legend below.
- **Results card:** title "Results (out of sample)", table plus the note "Past performance does not predict future results. Costs and taxes are not included."

| Strategy | CAGR | Volatility | Sharpe | Max drawdown | Final value |
|---|---|---|---|---|---|
| Maximum Sharpe | 15.1% | 9.8% | 0.93 | −17.8% | ₹26,75,000 |
| Hierarchical risk parity | 12.8% | 8.9% | 0.76 | −14.1% | ₹23,23,000 |
| Equal weight | 13.4% | 10.6% | 0.70 | −19.4% | ₹24,12,000 |
| Nifty 50 | 11.9% | 16.2% | 0.36 | −38.1% | ₹21,97,000 |

### 4.7 Watchlist (`/watchlist`)

- **Header:** "Watchlist", subtitle "Track stocks you do not own yet." Actions: input "Add a symbol" (220px) and primary "Add".
- **Table:** Symbol (avatar, symbol, company name), Price, Day (gain/loss with arrow), 52-week range (`RangeBar`), 1M trend (`Sparkline`), Alert (secondary button, 44px tall, label is either "Set alert" or the active rule).

| Symbol | Name | Price | Day | 52-week position | Alert button |
|---|---|---|---|---|---|
| ITC | ITC Ltd | ₹468 | ▲ 0.8% | 62% | Set alert |
| LT | Larsen and Toubro | ₹3,640 | ▲ 1.2% | 74% | Below ₹3,500 |
| ICICIBANK | ICICI Bank | ₹1,310 | ▼ 0.3% | 55% | Set alert |
| MARUTI | Maruti Suzuki | ₹12,480 | ▼ 0.9% | 38% | Set alert |
| SBIN | State Bank of India | ₹812 | ▲ 0.5% | 81% | Above ₹850 |

### 4.8 Alerts (`/alerts`)

- **Header:** "Alerts", subtitle "Get told when something needs your attention." No actions.
- **Row (grid 2fr 1fr):**
  - *Active alerts* card: rows separated by 1px `--divider`. Each row: title (500) and description (12px muted) on the left, a status `Chip`, and a `Toggle`. A triggered alert uses the `loss` chip, a watching alert uses the `neutral` chip.
  - *New alert* card: selects/inputs Type (Price, Concentration, Drawdown, Rebalance drift), Applies to, Trigger when, a fieldset "Notify by" (In-app checked, Email), and a primary "Create alert".
- **Recent triggers card:** a short list of timestamped messages.

| Title | Description | Status |
|---|---|---|
| Technology weight above 25% | Concentration check, in-app and email | Triggered: 34% |
| TCS price below ₹3,700 | Price alert, in-app | Watching |
| Portfolio drawdown worse than −15% | Risk limit, email | Watching |
| Any holding drifts 5 points from target | Rebalance reminder, in-app | Watching |

Recent triggers: `31 Oct: Technology reached 34% of equity, above your 25% cap.` and `12 Oct: HDFCBANK fell below ₹1,750.`

### 4.9 AI assistant (`/assistant`)

- **Header:** "AI assistant", subtitle "Ask questions in plain language. Every number comes from the analytics engine." Action: secondary "New chat".
- **Layout (grid 2.4fr 1fr, fills the page height):**
  - *Chat card:* messages stack with 12px gap. Example exchange:
    - User: "Is my portfolio too concentrated in tech?"
    - Assistant: "Somewhat, yes. Technology is 34% of your equity, above the 25% cap you set. TCS and INFY also move together (correlation 0.81), so holding both adds little diversification. Trimming about ₹66,200 across the two would bring you close to your cap. The Optimizer has a trade list ready." Source line: "Sources: sector weights, correlation matrix, optimizer rebalance".
    - Suggested prompts as pills: "Explain my risk score", "Why did I trail Nifty?", "Summarize TCS results".
    - Input row pinned to the bottom: input (aria-label "Ask a question") and primary "Send".
  - *How this answer was made* card: ordered list: 1. Read your holdings. 2. Computed sector weights. 3. Computed the correlation matrix. 4. The language model wrote the summary from those results. Note (12px muted): "The model never calculates numbers itself. It only explains results from the analytics engine. This is not investment advice."
- **Behavior (Proposed):** responses stream in token by token. The "How this answer was made" list fills from the tool calls the backend reports.

---

## 5. Data contracts (TypeScript)

Put these in `web/src/api/types.ts`. Mock data in `web/src/mocks/` must match them exactly, so swapping in the real API later changes nothing in the UI.

```ts
export type Delta = { pct: number; amount?: number };

export type Summary = {
  totalValue: number;
  todayChange: Delta;
  totalReturnPct: number;
  xirrPct: number;
  sharpe: number;
  benchmarkSharpe: number;
  riskScore: number;        // 1 to 10
  maxDrawdownPct: number;   // negative
};

export type Holding = {
  symbol: string; name: string; initials: string;
  assetClass: 'Equity' | 'Debt' | 'Gold' | 'Cash';
  qty: number; avgCost: number; price: number; value: number;
  weightPct: number; pl: number; plPct: number; dayPct: number;
};

export type Txn = {
  id: string; date: string; type: 'Buy' | 'Sell' | 'Dividend';
  symbol: string; qty: number; price: number; fees: number; amount: number; // amount is signed
};

export type SeriesPoint = { date: string; portfolio: number; benchmark: number };
export type AllocationRow = { assetClass: string; pct: number; amount: number };
export type Quote = { symbol: string; initials: string; price: number; dayPct: number; spark: number[] };
export type RiskMetrics = { volatility: number; sharpe: number; sortino: number; beta: number; maxDrawdown: number; var95: number };
export type Correlation = { labels: string[]; matrix: number[][] };
export type StressRow = { scenario: string; portfolioPct: number; benchmarkPct: number };
export type TradeSuggestion = { symbol: string; currentPct: number; targetPct: number; side: 'Buy' | 'Sell'; amount: number };
export type BacktestRow = { strategy: string; cagr: number; volatility: number; sharpe: number; maxDrawdown: number; finalValue: number };
export type WatchRow = Quote & { name: string; rangePos: number; alert?: string };
export type AlertRule = { id: string; title: string; description: string; status: 'Triggered' | 'Watching'; detail?: string; enabled: boolean };
export type ChatMessage = { role: 'user' | 'assistant'; text: string; sources?: string[]; steps?: string[] };
```

### Hooks (web/src/api/) and the backend they will call later

| Hook | Returns | Later backend call |
|---|---|---|
| `useSummary(portfolioId)` | `Summary` | `GET /portfolios/:id` plus `POST /analytics/performance` |
| `usePerformance(portfolioId, range)` | `SeriesPoint[]` | `POST /analytics/performance` |
| `useAllocation(portfolioId)` | `AllocationRow[]` | `GET /portfolios/:id/holdings` |
| `useMarketWatch()` | `Quote[]` | `GET /market/quote/{symbol}` and the `/stream` WebSocket |
| `useHoldings(portfolioId)` | `Holding[]` | `GET /portfolios/:id/holdings` |
| `useTransactions(portfolioId, filter)` | `Txn[]` | `GET /portfolios/:id/transactions` |
| `useRiskMetrics(portfolioId, range)` | `RiskMetrics` | `POST /analytics/risk` |
| `useCorrelation(portfolioId)` | `Correlation` | `POST /analytics/correlation` |
| `useStressTests(portfolioId)` | `StressRow[]` | `POST /analytics/stress-test` |
| `useOptimize()` (mutation) | frontier plus `TradeSuggestion[]` | `POST /optimize/efficient-frontier`, `/optimize/hrp`, `/optimize/rebalance` |
| `useBacktest()` (mutation) | series plus `BacktestRow[]` | `POST /backtest/run` |
| `useWatchlist()` | `WatchRow[]` | `GET /watchlist` |
| `useAlerts()` | `AlertRule[]` | `GET /alerts` |
| `useChat()` | streamed `ChatMessage` | `POST /ai/chat` (SSE) |

For now each hook returns mock data after a short artificial delay (300 to 600 ms), so loading states can be built and tested.

---

## 6. Folder structure (web/src/)

```
app/            router, layout shell, providers
components/
  ui/           Button, Chip, Card, SegmentedTabs, FilterPills, Toggle, DataTable
  charts/       LineChart, DonutChart, Sparkline, Heatmap, RangeBar, WeightBar
features/
  dashboard/  holdings/  transactions/  analytics/
  optimizer/  backtest/  watchlist/  alerts/  assistant/
api/            hooks and types.ts
mocks/          mock data matching types.ts
lib/            format.ts (formatINR, formatPct, formatDate)
styles/         tokens.css
```

---

## 7. Known sample-data quirks (do NOT treat these as rules)

These come from illustrative design data. The real backend will compute correct values.
- The Dashboard "Top holdings" list omits GOLDBEES (8.0%), which would rank third by weight. Real data must sort by weight.
- Optimizer trades sell ₹66,200 and buy ₹94,800 (the difference would come from cash). A real rebalance must net to the available cash.
- Nifty 50 Sharpe is 0.84 on the Dashboard (trailing 1 year) and 0.36 in Backtest (2019 to 2026). Different windows, both fine.
- Allocation percentages are rounded. Cash is ₹1,49,200, which is 11.95%.

---

## 8. Build order and "done" checklist

Order: shell and tokens, Dashboard, Holdings, Transactions, Analytics, Optimizer, Backtest, Watchlist, Alerts, AI assistant, then loading/empty/error states, then responsive pass.

A screen is done when:
1. `npm run build` passes with no TypeScript errors.
2. It matches its screenshot in `docs/design/` at 1280px wide (colors, spacing, type sizes).
3. All data comes from a hook in `web/src/api/`, never a direct import of mock data inside the component.
4. It works with the keyboard only, and every chart has an `aria-label`.
5. It renders correctly at 390px wide (see 1.7).
6. `docs/PROGRESS.md` is updated and the work is committed.