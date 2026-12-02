import { choice, query } from './model.js';

const interview = (id, items) => items.map(item => ({ ...item, id: `interview-${id}/${item.slug}` }));

export const unitInterviews = {
  read: interview('read', [
    choice('rows', 'Read a product list', 'An interviewer shows you a products table with one row per product. If you select only the name column, what does each result row still represent?', 'One product', ['One category', 'One order', 'The entire table'], 'Picking a column changes what is shown, not what each row represents.'),
    query('directory', 'Build a customer directory', 'A colleague needs a customer list. Return only name first and customer_id second from customers. Include every customer.', ['customers'], 'SELECT name, customer_id\nFROM customers;', 'Put the two columns after SELECT, in the order requested. FROM tells SQL which table to read.'),
    query('inspect', 'Inspect a new table', 'You are given the tickets table for the first time. Write a query that returns every column and every row.', ['tickets'], 'SELECT *\nFROM tickets;', 'The star means all columns. With no filter, the query keeps all rows.'),
  ]),
  filter: interview('filter', [
    query('queue', 'Find orders still pending', 'A teammate needs the order_id and channel for pending orders. Return those two columns in that order for orders whose status is pending.', ['orders'], "SELECT order_id, channel\nFROM orders\nWHERE status = 'pending';", 'Use WHERE to keep rows with the matching status. Put quotes around the text value.'),
    choice('boundary', 'Check an exact budget', 'A manager asks for products costing “at most 1500 cents.” Which condition includes an item priced at exactly 1500?', 'list_cents <= 1500', ['list_cents < 1500', 'list_cents > 1500', 'list_cents <> 1500'], 'At most means up to and including that amount.'),
    query('shortlist', 'Make a three-product shortlist', 'Return name and list_cents for the three most expensive products costing at most 2000 cents. Sort by list_cents from highest to lowest, then name from A to Z.', ['products'], 'SELECT name, list_cents\nFROM products\nWHERE list_cents <= 2000\nORDER BY list_cents DESC, name ASC\nLIMIT 3;', 'Filter first, set the sort order including the tie-breaker, and then limit to three rows.', '', true),
  ]),
  conditions: interview('conditions', [
    query('null', 'Find the tickets that are still open', 'Return ticket_id for tickets whose closing time is missing.', ['tickets'], 'SELECT ticket_id\nFROM tickets\nWHERE closed_at IS NULL;', 'Test for a missing value using IS NULL.'),
    query('months', 'Pull an order list for February', 'Return order_id and channel for completed orders placed in February 2025 UTC. The timestamps are already in UTC.', ['orders'], "SELECT order_id, channel\nFROM orders\nWHERE status = 'completed'\n  AND ordered_at >= '2025-02-01'\n  AND ordered_at < '2025-03-01';", 'All three conditions must be true. The last condition excludes the first moment of March.'),
    query('labels', 'List the region labels in a report', 'Return one column with each region label once. Display No region if region is missing.', ['customers'], "SELECT DISTINCT COALESCE(region, 'No region')\nFROM customers;", 'COALESCE supplies the label for missing values; DISTINCT removes repeated labels.'),
  ]),
  calculate: interview('calculate', [
    query('dollars', 'Show catalog prices in dollars', 'Return product_id and list price in dollars. Keep fractional dollars, such as 8.75.', ['products'], 'SELECT product_id, list_cents / 100.0 AS dollars\nFROM products;', 'Divide the cents by 100.0 so SQLite keeps fractions.'),
    query('line-value', 'Translate a receipt line into dollars', 'Return item_id and each order line’s value in dollars. Multiply quantity by unit_cents, then convert from cents to dollars. Do not add different lines together.', ['order_items'], 'SELECT item_id, quantity * unit_cents / 100.0 AS gross_dollars\nFROM order_items;', 'The expression calculates each line separately; no grouping is needed.'),
    query('tiers', 'Label affordable products', 'Return product_id, list price in dollars, and a label. Use Affordable if the price is 1500 cents or less; otherwise use Other.', ['products'], "SELECT product_id, list_cents / 100.0,\n  CASE WHEN list_cents <= 1500 THEN 'Affordable' ELSE 'Other' END\nFROM products;", 'Division creates a dollar value, and CASE creates a label without dropping any products.'),
  ]),
  summarize: interview('summarize', [
    query('all-orders', 'Count all orders', 'Return one number: the total number of orders, regardless of status.', ['orders'], 'SELECT COUNT(*)\nFROM orders;', 'COUNT(*) gives one total when there is no GROUP BY.'),
    query('units', 'Find products with at least three units', 'For each product_id in order_items, add up all quantities. Return product_id and total units for products with at least three units.', ['order_items'], 'SELECT product_id, SUM(quantity)\nFROM order_items\nGROUP BY product_id\nHAVING SUM(quantity) >= 3;', 'SUM adds the quantities and HAVING checks the sum for each product.'),
    query('completed-channels', 'Count busy sales channels', 'Return channel and completed-order count for channels with at least six completed orders.', ['orders'], "SELECT channel, COUNT(*)\nFROM orders\nWHERE status = 'completed'\nGROUP BY channel\nHAVING COUNT(*) >= 6;", 'WHERE removes other orders, GROUP BY makes one row per channel, and HAVING checks the finished count.'),
  ]),
  join: interview('join', [
    query('names', 'Add names to a ticket list', 'Return ticket_id and the customer’s name for every support ticket. The customer ID is available on both tables.', ['tickets','customers'], 'SELECT tickets.ticket_id, customers.name\nFROM tickets\nJOIN customers ON tickets.customer_id = customers.customer_id;', 'Match customer IDs to get the name stored in customers.'),
    choice('keep-products', 'Pick a join for the full catalog', 'A report must keep products that have no order lines. Which join should you start with?', 'products LEFT JOIN order_items', ['products INNER JOIN order_items', 'order_items LEFT JOIN products', 'products CROSS JOIN order_items'], 'LEFT JOIN keeps the rows from the first table, even if there is no matching order line.'),
    query('item-count', 'Count lines for every product', 'Return product_id and the number of order lines for each product. Include products with no order lines as zero. Count the lines, not the units.', ['products','order_items'], 'SELECT products.product_id, COUNT(order_items.item_id)\nFROM products\nLEFT JOIN order_items ON products.product_id = order_items.product_id\nGROUP BY products.product_id;', 'Keep the full catalog with LEFT JOIN. COUNT(item_id) counts only matches and gives zero when there are none.'),
  ]),
};

export const unitInterviewQuestions = Object.values(unitInterviews).flat();
