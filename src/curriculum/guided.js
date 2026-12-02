import { questionById } from './index.js';
import { unitInterviews } from './unit-interviews.js';

const lesson = (id, title, teaching, example, reading, retry, checkpoint = false) => ({ id, title, teaching, example, reading, retry, checkpoint });

export const guidedUnits = [
  { id: 'read', title: 'Read a table', summary: 'Rows, columns, SELECT and FROM.', notes: [
    'Think of a table as a spreadsheet. A row is one record, such as one product. A column is one detail, such as the product name.',
    'SELECT says which columns to show. FROM says which table to read. Use a comma between column names. Use SELECT * if you need every column.',
    'Start a new line whenever it helps you read. Do not type backslashes at line breaks. If you use a semicolon, put it at the end of the whole query.',
  ], example: 'SELECT name, list_cents\nFROM products;', exampleMeaning: 'This shows each product’s name first and its price in cents second.', lessons: [
    lesson('first-queries/single-column', 'Pick a column with SELECT',
      'A table is like a spreadsheet. Each row in products is one product. A column describes one thing about it, such as its name or price.',
      'SELECT list_cents\nFROM products;',
      'SELECT says what to show. FROM says which table to read. This query shows a price for each product. For your turn, change only the column name.',
      'Keep the FROM line. Change only the column after SELECT.'),
    lesson('first-queries/grain', 'Read rows and columns',
      'A row is one record. A column shows one detail about each record. Ask yourself what one row stands for.',
      'SELECT name, list_cents\nFROM products;',
      'The two columns describe one product per row. Showing more or fewer columns does not change what each row represents.',
      'Ask what a single product name and its price describe together.'),
    lesson('first-queries/from', 'Choose a table with FROM',
      'FROM is followed by the table name. A star after SELECT means “show all columns.” It does not tell SQL where to find them.',
      'SELECT *\nFROM customers;',
      'This example reads all customer columns. In your exercise the SELECT part is already there.',
      'Enter just the table name after FROM.'),
    lesson('first-queries/select', 'Choose two columns',
      'List the columns after SELECT in the order you want them displayed. Put a comma between column names.',
      'SELECT customer_id, name\nFROM customers;',
      'This puts the customer ID first and the name second. The final semicolon ends the entire query.',
      'The columns and table are already in the template. Type only the keyword that comes before the column list.'),
  ] },
  { id: 'filter', title: 'Filter and sort rows', summary: 'WHERE, comparisons, ORDER BY and LIMIT.', notes: [
    'Write clauses in this order: SELECT, FROM, WHERE, ORDER BY, LIMIT. Skip any optional clause you do not need. Do not put commas between clauses.',
    'WHERE keeps rows that match. Use quotes around text, like \'Home\'. Use < for “less than” and <= for “at most.” Write numbers without quotes.',
    'ORDER BY sorts the rows. ASC means lowest first or A to Z; DESC means highest first or Z to A. A second sort column breaks ties. LIMIT goes at the end.',
  ], example: 'SELECT name, list_cents\nFROM products\nWHERE list_cents <= 1000\nORDER BY list_cents ASC, name ASC\nLIMIT 2;', exampleMeaning: 'This shows at most two products priced at 1000 cents or less, cheapest first.', lessons: [
    lesson('first-queries/literal', 'Tell text from column names',
      'A bare name usually refers to a column. Single quotes tell SQL that the contents are a text value you want to match.',
      "SELECT customer_id\nFROM customers\nWHERE region = 'West';",
      "region is the column. 'West' is a text value stored in that column.",
      'Look for the part in single quotes.'),
    lesson('first-queries/where', 'Keep matching rows with WHERE',
      'SELECT chooses columns. WHERE chooses rows. Put the condition after FROM and before the final semicolon.',
      "SELECT order_id\nFROM orders\nWHERE status = 'completed';",
      'This shows the ID only for orders with a completed status. The checked column does not have to appear in the result.',
      'Fill in just the word that introduces the condition.'),
    lesson('first-queries/price', 'Compare numbers with WHERE',
      'Use < for “less than” and <= for “at most.” Prices in this table are stored as cents in list_cents. Write a number without quotes.',
      'SELECT name, list_cents\nFROM products\nWHERE list_cents <= 1000;',
      'This keeps prices up to and including 1000 cents. A strict cutoff would use < and exclude 1000.',
      'Use list_cents as the price column. “Strictly below” excludes 1200 itself.'),
    lesson('select/sort', 'Sort and break ties with ORDER BY',
      'ORDER BY goes after WHERE if you have a filter. ASC means smallest first; DESC means largest first. A second column breaks ties in the first.',
      'SELECT name, list_cents\nFROM products\nORDER BY list_cents ASC, name ASC;',
      'This sorts by price, then alphabetically among products with the same price. The comma separates the two sort keys.',
      'The price needs to go from high to low, so use the direction opposite to ASC.'),
    lesson('first-queries/price-sort', 'Checkpoint: Build a budget list',
      'Build one statement in this order: SELECT the output columns, FROM the table, WHERE for the filter, and ORDER BY for the sort. Keep the semicolon at the end.',
      "SELECT customer_id, name\nFROM customers\nWHERE region = 'West'\nORDER BY name ASC, customer_id ASC;",
      'This uses the same four lines on a different table. Decide the columns, cutoff and two sort keys for the budget list before writing.',
      '“At most” includes 1200. Use list_cents for the cutoff and first sort key; use name only as the tie-breaker.', true),
    lesson('select/limit', 'Return the first few rows with LIMIT',
      'LIMIT caps the number of output rows. Sort first when “first” has a business meaning, like earliest or cheapest.',
      'SELECT name, list_cents\nFROM products\nORDER BY list_cents ASC, product_id ASC\nLIMIT 2;',
      'This returns two cheapest products, using the ID to choose between tied prices.',
      'Sort signups by date and then ID. Put LIMIT after the sorting clause.'),
  ] },
  { id: 'conditions', title: 'Use more than one rule', summary: 'AND, OR, IN, missing values, date ranges and DISTINCT.', notes: [
    'AND means all conditions must be true. OR means at least one must be true. Use IN (\'web\', \'store\') as a short way to match either text value. Separate those values with commas.',
    'NULL means a value is missing. Use IS NULL to find it, or COALESCE to show a fallback label. Use DISTINCT if you want a list with no repeated values.',
    'UTC means Coordinated Universal Time, a shared time reference. The lab’s order times are already in UTC. For a whole month, include its start and exclude the start of the next month.',
  ], example: "SELECT order_id, channel\nFROM orders\nWHERE status = 'pending'\n  AND channel IN ('web', 'store');", exampleMeaning: 'An order must have pending status and belong to either listed channel.', lessons: [
    lesson('filters/null-test', 'Find missing values with IS NULL',
      'NULL means a value is absent or unknown. It is not zero and not an empty string. Use IS NULL to look for it, instead of an equals sign.',
      'SELECT ticket_id\nFROM tickets\nWHERE closed_at IS NULL;',
      'This finds open tickets by testing whether the closing timestamp is missing.',
      'Enter only the missing-value test after region.'),
    lesson('filters/or', 'Combine conditions with OR',
      'OR keeps a row if either condition is true. AND requires both to be true. Repeating a row’s match does not duplicate the row.',
      "SELECT order_id\nFROM orders\nWHERE status = 'pending' OR channel = 'store';",
      'A pending web order qualifies. So does a completed store order. An order satisfying both conditions still appears once.',
      'Open tickets have no closing timestamp. Use IS NULL to test for that, and OR to include high-priority tickets too.'),
    lesson('select/in', 'Use AND and choose from a list',
      'AND requires both conditions. IN checks if a value matches anything in a list. Separate the list values with commas, not OR.',
      "SELECT name\nFROM products\nWHERE list_cents <= 1500\n  AND category IN ('Home', 'Stationery');",
      'A product must meet the price limit and belong to one of the two categories.',
      'Keep the status test and the channel test together with AND. Put web and store in one IN list.'),
    lesson('filters/coalesce', 'Display a fallback with COALESCE',
      'To keep a row but label a missing value, use COALESCE(original, fallback). It returns the first value that is not NULL.',
      "SELECT ticket_id, COALESCE(closed_at, 'Open')\nFROM tickets;",
      'Closed tickets show their timestamp. Open tickets show the fallback text.',
      'Put region first and the quoted label second inside COALESCE.'),
    lesson('filters/date-window', 'Include the start and exclude the next period',
      'These order times are already in UTC, a shared time reference. No conversion is needed. Start on the first day of the month and stop before the first day of the next month.',
      "SELECT order_id\nFROM orders\nWHERE ordered_at >= '2025-03-01'\n  AND ordered_at < '2025-04-01';",
      'The March window keeps every time on March 31 without accidentally keeping midnight on April 1.',
      'The lower bound includes January 1; the upper bound excludes February 1.'),
    lesson('select/distinct', 'Remove repeated values with DISTINCT',
      'DISTINCT returns each combination of selected values once. With a single selected column, that means each value appears once.',
      'SELECT DISTINCT status\nFROM orders;',
      'Many orders can have the same status. In this result each status appears only once.',
      'Use just the keyword for keeping unique results before category.'),
  ] },
  { id: 'calculate', title: 'Calculate a new column', summary: 'Multiply, divide, give results names, and label rows with CASE.', notes: [
    'You can put math after SELECT. Use * to multiply and / to divide. A comma separates the calculation from the previous output column.',
    'One order line is one entry on a receipt. In this lab, gross value means the line price before refunds: multiply quantity by unit_cents from order_items.',
    'Use AS to name the result. Divide cents by 100.0 to keep fractional dollars. CASE picks a label; ROUND(value, 2) rounds a value to two decimal places.',
  ], example: 'SELECT item_id, quantity * unit_cents AS line_cents\nFROM order_items;', exampleMeaning: 'For two items costing 350 cents each, the calculation returns 700 cents for that line alone.', lessons: [
    lesson('select/arithmetic', 'Work out the cost of one receipt line',
      'An order line is one entry on a receipt. If the entry is for three notebooks, multiply three by the price of one notebook. “Gross value” here means the cost before refunds.',
      'SELECT item_id, unit_cents / 100.0 AS price_for_one\nFROM order_items;',
      'This shows the price of one unit in dollars. For the exercise, instead multiply quantity by the price per unit and leave the result in cents.',
      'The comma goes after item_id. Use a plain * between quantity and unit_cents.'),
    lesson('filters/case', 'Create labels with CASE',
      'CASE is an expression. Use WHEN for a test, THEN for its result, ELSE for the fallback, and END to finish the expression.',
      "SELECT product_id,\n  CASE WHEN list_cents < 1000 THEN 'Budget' ELSE 'Other' END AS price_band\nFROM products;",
      'Every product remains in the result; CASE creates a second column with a label for each row.',
      'Use a CASE in the SELECT list. Test the closing timestamp with IS NULL and quote both labels.'),
    lesson('types-expressions/discount', 'Checkpoint: Calculate a sale price',
      'SELECT can return a calculation as a new column. To avoid truncating fractions in SQLite, make at least one operand in the division a decimal. ROUND(value, 2) rounds the result to cents.',
      'SELECT product_id, ROUND(list_cents / 100.0, 2) AS original_dollars\nFROM products;',
      'This converts the original cents to dollars. For a discount, multiply first by the fraction of the price that remains.',
      'A 15% discount leaves 85%. Multiply by 0.85, divide by 100, and round at the end.', true),
  ] },
  { id: 'summarize', title: 'Count and group rows', summary: 'COUNT, SUM, GROUP BY and HAVING.', notes: [
    'COUNT(*) counts rows. COUNT(column) counts only rows where that column has a value. SUM adds the numbers in a column.',
    'GROUP BY makes one result row per group. For example, GROUP BY status gives one row for each status.',
    'WHERE filters rows before you group them. HAVING filters groups after you calculate their counts or totals.',
  ], example: "SELECT status, COUNT(*) AS order_count\nFROM orders\nWHERE channel = 'web'\nGROUP BY status\nHAVING COUNT(*) >= 2;", exampleMeaning: 'This counts web orders for each status and shows only statuses with at least two.', lessons: [
    lesson('aggregates/count', 'Count rows with COUNT',
      'COUNT(*) counts rows. COUNT(column) counts only rows where that column is not NULL. Use the version that matches what you mean to count.',
      'SELECT COUNT(*) AS all_tickets, COUNT(closed_at) AS closed_tickets\nFROM tickets;',
      'The first counts all tickets. The second counts only tickets with a closing timestamp.',
      'The question asks for all customers, even those missing a region.'),
    lesson('aggregates/group', 'Make one result per group',
      'Without GROUP BY, COUNT returns a single total. GROUP BY divides the rows into groups and calculates a separate total for each.',
      'SELECT category, COUNT(*)\nFROM products\nGROUP BY category;',
      'The result has one row per category, with a count of catalog products in that category.',
      'Enter the two keywords that form groups before status.'),
    lesson('aggregates/sum', 'Add values with SUM',
      'COUNT counts records. SUM adds the values in a numeric column. Use SUM to total units when a row can represent more than one unit.',
      'SELECT order_id, SUM(quantity) AS units\nFROM order_items\nGROUP BY order_id;',
      'Each order can have several line items. This adds their quantities into an order total.',
      'Change the grouping key from order_id to product_id to report units per product.'),
    lesson('aggregates/having', 'Checkpoint: Find repeat buyers',
      'Use WHERE to remove individual rows before grouping. Use HAVING to remove whole groups after their counts or totals have been calculated.',
      "SELECT channel, COUNT(*)\nFROM orders\nWHERE status = 'pending'\nGROUP BY channel\nHAVING COUNT(*) >= 2;",
      'This counts only pending orders and shows only channels with enough of them. For the exercise, change the status and the grouping key.',
      'WHERE checks completed status. Group by customer_id, then use HAVING to keep counts of two or more.', true),
  ] },
  { id: 'join', title: 'Join two tables', summary: 'Matching IDs, JOIN, LEFT JOIN and counts that include zero.', notes: [
    'A primary key identifies a row in its own table. A foreign key points to a row in another table. An order’s customer_id points to the customer who placed it.',
    'JOIN keeps matching pairs. ON tells SQL which IDs to match. LEFT JOIN also keeps rows from the first table when the second table has no match.',
    'To keep customers with zero completed orders, put the status rule next to the ID match in ON. Count the matched order ID, not every output row.',
  ], example: 'SELECT customers.name, orders.order_id\nFROM customers\nLEFT JOIN orders ON customers.customer_id = orders.customer_id;', exampleMeaning: 'This matches orders to customers by ID and keeps customers even when their order ID is missing.', lessons: [
    lesson('first-queries/foreign-key', 'Connect related records by ID',
      'A primary key identifies a row in its own table. A foreign key is a value that points to a row in another table.',
      'SELECT order_id, customer_id\nFROM orders;',
      'The order ID identifies each order. The same customer ID can appear on several orders because one customer can order more than once.',
      'The reference links an order to its customer; it does not say how many times that customer can order.'),
    lesson('joins/inner', 'Match two tables with JOIN',
      'JOIN attaches matching rows from two tables. ON tells SQL what counts as a match. A short alias makes it clear which table a column comes from.',
      'SELECT item.item_id, product.name\nFROM order_items AS item\nJOIN products AS product ON item.product_id = product.product_id;',
      'This looks up the product name for each matching item. The ON condition compares the shared product ID.',
      'Match the order’s customer ID to the customer’s ID.'),
    lesson('joins/outer', 'Keep non-matching rows with LEFT JOIN',
      'An inner join only keeps matches. LEFT JOIN keeps every row on the left and fills the right-hand columns with NULL when nothing matches.',
      'SELECT product.product_id, item.item_id\nFROM products AS product\nLEFT JOIN order_items AS item ON product.product_id = item.product_id;',
      'The catalog still shows products that never appeared on an order line.',
      'The table whose rows you must keep goes on the left.'),
    lesson('joins/counts', 'Checkpoint: Count matches, including zero',
      'Start with the list you want to keep. LEFT JOIN matches, put the match filter in ON, group by the left-side ID, and count a right-side ID rather than COUNT(*).',
      "SELECT customer.customer_id, COUNT(ticket.ticket_id)\nFROM customers AS customer\nLEFT JOIN tickets AS ticket\n  ON ticket.customer_id = customer.customer_id AND ticket.priority = 'high'\nGROUP BY customer.customer_id;",
      'This keeps customers with no high-priority tickets and counts zero, because their matched ticket ID is NULL.',
      'Use orders on the right. Put the completed-status condition in ON so customers with no completed orders remain.', true),
  ] },
].map(unit => ({ ...unit, lessons: unit.lessons.map(raw => ({ ...raw, question: questionById.get(raw.id) })), interview: unitInterviews[unit.id] }));

export const guidedLessons = guidedUnits.flatMap(unit => unit.lessons);
export const guidedById = new Map(guidedLessons.map(item => [item.id, item]));
export const guidedUnitById = new Map(guidedUnits.map(unit => [unit.id, unit]));
export const unitForLesson = id => guidedUnits.find(unit => unit.lessons.some(item => item.id === id));
export const countGuided = state => guidedLessons.filter(item => state.records[item.id]?.solved).length;
export const nextUnitLesson = (state, unit) => unit.lessons.find(item => !state.records[item.id]?.solved);
export const nextUnitInterview = (state, unit) => unit.interview.find(item => !state.records[item.id]?.solved);
export const unitComplete = (state, unit) => !nextUnitLesson(state, unit) && !nextUnitInterview(state, unit);
export const unitLink = unit => `#learn/module/${unit.id}`;
export const lessonLink = item => `#learn/${item.id}`;
export const interviewLink = (unit, item) => `#learn/interview/${unit.id}/${item.slug}`;

export function guidedStart(state) {
  const unit = guidedUnits.find(item => !unitComplete(state, item));
  if (!unit) return '#learn/outline';
  const lesson = nextUnitLesson(state, unit);
  if (!lesson) return interviewLink(unit, nextUnitInterview(state, unit));
  const last = unit.lessons.find(item => item.id === state.guidedCurrent && !state.records[item.id]?.solved);
  return last ? lessonLink(last) : unitLink(unit);
}
