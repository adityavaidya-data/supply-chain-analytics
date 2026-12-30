-- Author: Aditya Vaidya
-- Supply Chain Analysis: 14 business questions
-- Run 01_setup.sql first.

-- Q1. What are the headline numbers?
SELECT
    COUNT(*)                                                    AS orders,
    ROUND(SUM(revenue), 2)                                      AS revenue,
    ROUND(AVG(is_on_time) * 100, 2)                             AS on_time_pct,
    ROUND(SUM(shipped_quantity) * 100 / SUM(order_quantity), 2) AS fill_rate_pct,
    ROUND(AVG(warehouse_days), 1)                               AS avg_warehouse_days,
    ROUND(AVG(transit_days), 1)                                 AS avg_transit_days
FROM v_orders;

-- Q2. Which ship mode keeps its promise?
SELECT
    ship_mode,
    COUNT(*)                                 AS orders,
    ROUND(AVG(promised_days), 0)             AS promised_days,
    ROUND(AVG(warehouse_days), 1)            AS warehouse_days,
    ROUND(AVG(transit_days), 1)              AS transit_days,
    ROUND(AVG(is_on_time) * 100, 1)          AS on_time_pct
FROM v_orders
GROUP BY ship_mode
ORDER BY on_time_pct;

-- Q3. How much do slow warehouse days hurt?
SELECT
    CASE
        WHEN warehouse_days <= 2 THEN '1. 1 to 2 days'
        WHEN warehouse_days <= 4 THEN '2. 3 to 4 days'
        WHEN warehouse_days <= 7 THEN '3. 5 to 7 days'
        ELSE                          '4. 8 days or more'
    END                                      AS time_in_warehouse,
    COUNT(*)                                 AS orders,
    ROUND(AVG(is_on_time) * 100, 1)          AS on_time_pct
FROM v_orders
GROUP BY time_in_warehouse
ORDER BY time_in_warehouse;

-- Q4. What if no order waited more than 3 days in the warehouse?
SELECT
    ship_mode,
    ROUND(AVG(is_on_time) * 100, 1)          AS on_time_now_pct,
    ROUND(AVG(LEAST(warehouse_days, 3) + transit_days <= promised_days) * 100, 1) AS on_time_3_day_cap_pct
FROM v_orders
GROUP BY ship_mode
ORDER BY on_time_now_pct;

-- Q5. Do better-rated suppliers deliver more reliably?
SELECT
    s.supplier_tier,
    COUNT(DISTINCT s.supplier_id)            AS suppliers,
    COUNT(*)                                 AS orders,
    ROUND(AVG(o.warehouse_days), 1)          AS avg_warehouse_days,
    ROUND(AVG(o.is_on_time) * 100, 1)        AS on_time_pct
FROM v_orders o
JOIN dim_supplier s USING (supplier_id)
GROUP BY s.supplier_tier
ORDER BY s.supplier_tier;

-- Q6. Which suppliers are late most often?
SELECT
    s.supplier_name,
    s.reliability_score,
    COUNT(*)                                 AS orders,
    ROUND(AVG(o.is_on_time) * 100, 1)        AS on_time_pct
FROM v_orders o
JOIN dim_supplier s USING (supplier_id)
GROUP BY s.supplier_id, s.supplier_name, s.reliability_score
HAVING COUNT(*) >= 200
ORDER BY on_time_pct
LIMIT 5;

-- Q7. Where do orders come from?
SELECT
    c.customer_region,
    COUNT(*)                                 AS orders,
    ROUND(SUM(o.revenue), 2)                 AS revenue,
    ROUND(AVG(o.is_on_time) * 100, 1)        AS on_time_pct
FROM v_orders o
JOIN dim_customer c USING (customer_id)
GROUP BY c.customer_region
ORDER BY orders DESC;

-- Q8. Which countries and cities order most?
SELECT
    c.customer_country,
    c.customer_city,
    COUNT(*)                                 AS orders
FROM v_orders o
JOIN dim_customer c USING (customer_id)
GROUP BY c.customer_country, c.customer_city
ORDER BY orders DESC
LIMIT 5;

-- Q9. Which customers bring in the money?
SELECT
    c.customer_segment,
    COUNT(*)                                 AS orders,
    ROUND(COUNT(*) * 100 / SUM(COUNT(*)) OVER (), 1)             AS orders_share_pct,
    ROUND(SUM(o.revenue), 2)                 AS revenue,
    ROUND(SUM(o.revenue) * 100 / SUM(SUM(o.revenue)) OVER (), 1) AS revenue_share_pct
FROM v_orders o
JOIN dim_customer c USING (customer_id)
GROUP BY c.customer_segment
ORDER BY revenue DESC;

-- Q10. Which categories sell and earn the most?
SELECT
    p.category,
    COUNT(*)                                 AS orders,
    ROUND(SUM(o.revenue), 2)                 AS revenue,
    ROUND((1 - SUM(o.cogs) / SUM(o.revenue)) * 100, 1)           AS gross_margin_pct
FROM v_orders o
JOIN dim_product p USING (product_id)
GROUP BY p.category
ORDER BY revenue DESC;

-- Q11. Is delivery getting better over time?
SELECT
    CONCAT(YEAR(order_date), ' Q', QUARTER(order_date)) AS order_quarter,
    COUNT(*)                                 AS orders,
    ROUND(SUM(revenue), 2)                   AS revenue,
    ROUND(AVG(is_on_time) * 100, 1)          AS on_time_pct
FROM v_orders
GROUP BY order_quarter
ORDER BY order_quarter;

-- Q12. How many orders are sent out short?
SELECT
    COUNT(*)                                 AS orders,
    SUM(shipped_quantity < order_quantity)   AS short_orders,
    ROUND(AVG(shipped_quantity < order_quantity) * 100, 1)       AS short_pct,
    SUM(order_quantity - shipped_quantity)   AS units_missing
FROM v_orders;

-- Q13. How much stock is in hand at the end of 2024?
SELECT
    SUM(stock_on_hand)                       AS units_in_stock,
    SUM(stockout_flag)                       AS stockouts,
    ROUND(SUM(stock_on_hand) / (SUM(units_shipped) / 31), 0)     AS days_of_stock
FROM fact_inventory
WHERE snapshot_date = '2024-12-31';

-- Q14. Which warehouses are over their capacity?
SELECT
    w.warehouse_city,
    w.capacity_units,
    ROUND(SUM(i.stock_on_hand) / COUNT(DISTINCT i.snapshot_date), 0) AS avg_stock_2024,
    ROUND(SUM(i.stock_on_hand) * 100 / COUNT(DISTINCT i.snapshot_date) / w.capacity_units, 1) AS capacity_used_pct
FROM fact_inventory i
JOIN dim_warehouse w USING (warehouse_id)
GROUP BY w.warehouse_id, w.warehouse_city, w.capacity_units
ORDER BY capacity_used_pct DESC
LIMIT 5;
