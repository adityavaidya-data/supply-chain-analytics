# Supply Chain Analysis

**Same-day delivery is late seven times out of eight.** This project follows 12,000 orders from 2023 and 2024 to find out why a third of them arrive late, and what would fix it.

### [Interactive story](https://adityavaidya-data.github.io/supply-chain-analytics/) · [Tableau dashboard](https://public.tableau.com/views/Supply_chain_dashboard_17986557245530/Supplychaindashboard) · [Report (PDF)](report/Supply_Chain_Report.pdf) · [Excel dashboard](excel/Supply_chain_dashboard.xlsx)

[![12,000 orders flying around a globe](images/01_globe.jpg)](https://adityavaidya-data.github.io/supply-chain-analytics/)

## What the data says

| Finding | Number |
|---|---|
| Orders delivered on time | **66.0%** of 12,000 |
| On time, same-day delivery | **12.5%** |
| On time, sea freight | **83.2%** |
| Average days in the warehouse before shipping | **4.9**, for every ship mode |
| On time when shipped within 2 days | **92.9%** |
| On time when shipped after 8 days or more | **12.3%** |
| Units shipped out of units ordered | **96.9%** |
| Revenue from wholesale customers | **69%**, from 15% of orders |

## What to fix first

1. **Limit warehouse time to 3 days.** Replaying the same orders with that limit lifts on-time delivery from 66% to 88%.
2. **Pause same-day delivery**, or keep it for stock that can leave within a day. Three in four same-day orders pass their promised date before they leave the warehouse.
3. **Move orders away from the slowest suppliers.** C suppliers need 1.3 days more than A suppliers and are on time 10 points less often.

The replay assumes travel times stay the same.

## The charts

| | |
|---|---|
| ![Arrival day by ship mode](images/02_race.jpg) | ![On time by ship mode](images/03_ship_modes.jpg) |
| ![On time by days in the warehouse](images/04_warehouse_days.jpg) | ![On time by supplier tier](images/05_suppliers.jpg) |
| ![Revenue by customer type](images/06_wholesale.jpg) | |

## The dashboards

**Tableau** ([open it live](https://public.tableau.com/views/Supply_chain_dashboard_17986557245530/Supplychaindashboard))

[![Tableau dashboard](images/dashboard_tableau.png)](https://public.tableau.com/views/Supply_chain_dashboard_17986557245530/Supplychaindashboard)

**Power BI** ([download](powerbi/Supply_chain_dashboard.pbix))

![Power BI delivery page](images/dashboard_powerbi_delivery.png)
![Power BI orders and money page](images/dashboard_powerbi_money.png)

**Excel** ([download](excel/Supply_chain_dashboard.xlsx))

![Excel dashboard](images/dashboard_excel.png)

## What's in this repository

| Folder | What it holds |
|---|---|
| [`sql`](sql) | Setup and 14 business questions in MySQL |
| [`report`](report) | Every question with its query, result and meaning |
| [`powerbi`](powerbi) | Two-page Power BI dashboard with the data inside |
| [`excel`](excel) | Dashboard with year and region dropdowns, driven by formulas, with the order data |
| [`docs`](docs) | The interactive story (plain HTML, CSS, JavaScript and WebGL) |
| [`images`](images) | Charts used on this page |

## About the data

- A practice dataset used for training, not the records of a real company. It covers 1,500 customers, 32 suppliers, 20 warehouses and 92 products.
- **On time** means the order arrived on or before its promised date.
- **Warehouse days** run from the order to the day it shipped. **Travel days** run from shipping to arrival.
- Tableau and Excel show the fill rate as units shipped out of units ordered (96.9%). Power BI shows the average fill rate per order (96.8%).
- The data does not name a currency, so revenue is shown without one.
- The land on the globe comes from [Natural Earth](https://www.naturalearthdata.com/).

---

**Aditya Vaidya**, data analyst in Pune · [Portfolio](https://adityavaidya-data.github.io/) · [LinkedIn](https://www.linkedin.com/in/aaditya1305)
