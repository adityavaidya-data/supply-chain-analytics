-- Author: Aditya Vaidya
-- Supply Chain Analysis: setup
-- Load the six data sheets into these tables first, then run this file once (MySQL 8):
-- fact_orders, fact_inventory, dim_customer, dim_product, dim_supplier, dim_warehouse

USE supplychain;

CREATE INDEX ix_orders_customer ON fact_orders (customer_id);
CREATE INDEX ix_orders_supplier ON fact_orders (supplier_id);

-- One row per order, with every timing measured in days from the order date.
CREATE OR REPLACE VIEW v_orders AS
SELECT
    order_id,
    customer_id,
    product_id,
    supplier_id,
    warehouse_id,
    order_date,
    ship_mode,
    order_quantity,
    shipped_quantity,
    revenue,
    cogs,
    shipping_cost,
    DATEDIFF(promised_delivery_date, order_date)          AS promised_days,
    DATEDIFF(ship_date, order_date)                       AS warehouse_days,
    DATEDIFF(actual_delivery_date, ship_date)             AS transit_days,
    actual_delivery_date <= promised_delivery_date        AS is_on_time
FROM fact_orders;
