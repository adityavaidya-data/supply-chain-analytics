-- Supply chain analysis
-- Aditya Vaidya
-- run 01_setup.sql before this

USE supplychain;


-- 1. overall numbers
SELECT
    COUNT(*) AS orders,
    ROUND(SUM(revenue), 2) AS revenue,
    ROUND(AVG(is_on_time) * 100, 2) AS on_time_pct,
    ROUND(SUM(shipped_quantity) * 100 / SUM(order_quantity), 2) AS fill_rate_pct,
    ROUND(AVG(warehouse_days), 1) AS avg_warehouse_days,
    ROUND(AVG(transit_days), 1) AS avg_transit_days
FROM v_orders;


-- 2. on time % by ship mode
SELECT
    ship_mode,
    COUNT(*) AS orders,
    ROUND(AVG(promised_days), 0) AS promised_days,
    ROUND(AVG(warehouse_days), 1) AS warehouse_days,
    ROUND(AVG(transit_days), 1) AS transit_days,
    ROUND(AVG(is_on_time) * 100, 1) AS on_time_pct
FROM v_orders
GROUP BY ship_mode
ORDER BY on_time_pct;


-- 3. on time % by days in warehouse
SELECT
    CASE
        WHEN warehouse_days <= 2 THEN '1. 1 to 2 days'
        WHEN warehouse_days <= 4 THEN '2. 3 to 4 days'
        WHEN warehouse_days <= 7 THEN '3. 5 to 7 days'
        ELSE '4. 8 days or more'
    END AS time_in_warehouse,
    COUNT(*) AS orders,
    ROUND(AVG(is_on_time) * 100, 1) AS on_time_pct
FROM v_orders
GROUP BY time_in_warehouse
ORDER BY time_in_warehouse;


-- 4. what if warehouse time was max 3 days
SELECT
    ship_mode,
    ROUND(AVG(is_on_time) * 100, 1) AS on_time_now_pct,
    ROUND(AVG(LEAST(warehouse_days, 3) + transit_days <= promised_days) * 100, 1) AS on_time_3_day_cap_pct
FROM v_orders
GROUP BY ship_mode
ORDER BY on_time_now_pct;


-- 5. on time % by supplier tier
SELECT
    s.supplier_tier,
    COUNT(DISTINCT s.supplier_id) AS suppliers,
    COUNT(*) AS orders,
    ROUND(AVG(o.warehouse_days), 1) AS avg_warehouse_days,
    ROUND(AVG(o.is_on_time) * 100, 1) AS on_time_pct
FROM v_orders o
JOIN dim_supplier s ON o.supplier_id = s.supplier_id
GROUP BY s.supplier_tier
ORDER BY s.supplier_tier;


-- 6. 5 suppliers with lowest on time % (min 200 orders)
SELECT
    s.supplier_name,
    s.reliability_score,
    COUNT(*) AS orders,
    ROUND(AVG(o.is_on_time) * 100, 1) AS on_time_pct
FROM v_orders o
JOIN dim_supplier s ON o.supplier_id = s.supplier_id
GROUP BY s.supplier_id, s.supplier_name, s.reliability_score
HAVING COUNT(*) >= 200
ORDER BY on_time_pct
LIMIT 5;


-- 7. orders by region
SELECT
    c.customer_region,
    COUNT(*) AS orders,
    ROUND(SUM(o.revenue), 2) AS revenue,
    ROUND(AVG(o.is_on_time) * 100, 1) AS on_time_pct
FROM v_orders o
JOIN dim_customer c ON o.customer_id = c.customer_id
GROUP BY c.customer_region
ORDER BY orders DESC;


-- 8. top cities by orders (5th place is a tie, so 6 rows)
SELECT
    c.customer_country,
    c.customer_city,
    COUNT(*) AS orders
FROM v_orders o
JOIN dim_customer c ON o.customer_id = c.customer_id
GROUP BY c.customer_country, c.customer_city
ORDER BY orders DESC
LIMIT 6;


-- 9. revenue by customer segment
SELECT
    c.customer_segment,
    COUNT(*) AS orders,
    ROUND(COUNT(*) * 100 / SUM(COUNT(*)) OVER (), 1) AS orders_share_pct,
    ROUND(SUM(o.revenue), 2) AS revenue,
    ROUND(SUM(o.revenue) * 100 / SUM(SUM(o.revenue)) OVER (), 1) AS revenue_share_pct
FROM v_orders o
JOIN dim_customer c ON o.customer_id = c.customer_id
GROUP BY c.customer_segment
ORDER BY revenue DESC;


-- 10. revenue and margin by category
SELECT
    p.category,
    COUNT(*) AS orders,
    ROUND(SUM(o.revenue), 2) AS revenue,
    ROUND((1 - SUM(o.cogs) / SUM(o.revenue)) * 100, 1) AS gross_margin_pct
FROM v_orders o
JOIN dim_product p ON o.product_id = p.product_id
GROUP BY p.category
ORDER BY revenue DESC;


-- 11. on time % by quarter
SELECT
    CONCAT(YEAR(order_date), ' Q', QUARTER(order_date)) AS order_quarter,
    COUNT(*) AS orders,
    ROUND(SUM(revenue), 2) AS revenue,
    ROUND(AVG(is_on_time) * 100, 1) AS on_time_pct
FROM v_orders
GROUP BY order_quarter
ORDER BY order_quarter;


-- 12. orders shipped short
SELECT
    COUNT(*) AS orders,
    SUM(shipped_quantity < order_quantity) AS short_orders,
    ROUND(AVG(shipped_quantity < order_quantity) * 100, 1) AS short_pct,
    SUM(order_quantity - shipped_quantity) AS units_missing
FROM v_orders;


-- 13. stock in hand on 31 dec 2024
SELECT
    SUM(stock_on_hand) AS units_in_stock,
    SUM(stockout_flag) AS stockouts,
    ROUND(SUM(stock_on_hand) / (SUM(units_shipped) / 31), 0) AS days_of_stock
FROM fact_inventory
WHERE snapshot_date = '2024-12-31';


-- 14. top 5 warehouses by capacity used
SELECT
    w.warehouse_city,
    w.capacity_units,
    ROUND(SUM(i.stock_on_hand) / COUNT(DISTINCT i.snapshot_date), 0) AS avg_stock_2024,
    ROUND(SUM(i.stock_on_hand) * 100 / COUNT(DISTINCT i.snapshot_date) / w.capacity_units, 1) AS capacity_used_pct
FROM fact_inventory i
JOIN dim_warehouse w ON i.warehouse_id = w.warehouse_id
GROUP BY w.warehouse_id, w.warehouse_city, w.capacity_units
ORDER BY capacity_used_pct DESC
LIMIT 5;
