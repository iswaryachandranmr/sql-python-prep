export const schema = {
  customers: [['customer_id', 'INTEGER PRIMARY KEY'], ['name', 'TEXT NOT NULL'], ['region', 'TEXT'], ['signup_date', 'TEXT NOT NULL'], ['segment', 'TEXT NOT NULL']],
  orders: [['order_id', 'INTEGER PRIMARY KEY'], ['customer_id', 'INTEGER NOT NULL REFERENCES customers(customer_id)'], ['ordered_at', 'TEXT NOT NULL'], ['status', 'TEXT NOT NULL'], ['channel', 'TEXT NOT NULL']],
  products: [['product_id', 'INTEGER PRIMARY KEY'], ['name', 'TEXT NOT NULL'], ['category', 'TEXT NOT NULL'], ['list_cents', 'INTEGER NOT NULL']],
  order_items: [['item_id', 'INTEGER PRIMARY KEY'], ['order_id', 'INTEGER NOT NULL REFERENCES orders(order_id)'], ['product_id', 'INTEGER NOT NULL REFERENCES products(product_id)'], ['quantity', 'INTEGER NOT NULL'], ['unit_cents', 'INTEGER NOT NULL']],
  refunds: [['refund_id', 'INTEGER PRIMARY KEY'], ['item_id', 'INTEGER NOT NULL REFERENCES order_items(item_id)'], ['refunded_at', 'TEXT NOT NULL'], ['amount_cents', 'INTEGER NOT NULL']],
  events: [['event_id', 'INTEGER PRIMARY KEY'], ['customer_id', 'INTEGER NOT NULL REFERENCES customers(customer_id)'], ['event_at', 'TEXT NOT NULL'], ['event_type', 'TEXT NOT NULL'], ['session_id', 'TEXT NOT NULL']],
  tickets: [['ticket_id', 'INTEGER PRIMARY KEY'], ['customer_id', 'INTEGER NOT NULL REFERENCES customers(customer_id)'], ['opened_at', 'TEXT NOT NULL'], ['closed_at', 'TEXT'], ['priority', 'TEXT NOT NULL']],
  employees: [['employee_id', 'INTEGER PRIMARY KEY'], ['name', 'TEXT NOT NULL'], ['manager_id', 'INTEGER REFERENCES employees(employee_id)'], ['team', 'TEXT NOT NULL'], ['salary_cents', 'INTEGER NOT NULL']],
  inventory_snapshots: [['product_id', 'INTEGER NOT NULL REFERENCES products(product_id)'], ['snapshot_date', 'TEXT NOT NULL'], ['units', 'INTEGER NOT NULL']],
  daily_targets: [['target_date', 'TEXT PRIMARY KEY'], ['target_cents', 'INTEGER NOT NULL']],
  order_import: [['row_id', 'INTEGER PRIMARY KEY'], ['external_id', 'TEXT'], ['received_at', 'TEXT NOT NULL'], ['value_cents', 'INTEGER']],
};

export const descriptions = {
  customers: 'One row per account. A NULL region means unknown.',
  orders: 'One row per order, with a UTC timestamp and a completed, pending, or canceled status.',
  products: 'One row per product. list_cents is the catalog price, not necessarily the purchase price.',
  order_items: 'One row per line item. Line value is quantity × unit_cents at time of sale.',
  refunds: 'One row per refund. An item can receive several partial refunds.',
  events: 'One row per clickstream event. Ties and repeated events are possible.',
  tickets: 'One row per support ticket. NULL closed_at means still open.',
  employees: 'One row per employee. The CEO has no manager. Salaries are in cents.',
  inventory_snapshots: 'One row per product per recorded day. Missing days are not zero inventory.',
  daily_targets: 'One sales target per UTC calendar date. Dates without sales may still have a target.',
  order_import: 'One row per raw ingestion attempt. External IDs may repeat or be missing.',
};

const base = {
  customers: [[1,'Ada','West','2025-01-01','consumer'],[2,'Ben','East','2025-01-02','business'],[3,'Cleo',null,'2025-01-03','consumer'],[4,'Dev','West','2025-02-01','business'],[5,'Emi','East','2025-02-02','consumer'],[6,'Finn','South','2025-03-01','consumer'],[7,'Gia','West','2025-03-02','business'],[8,'Han','South','2025-03-03','consumer'],[9,'Inez','East','2025-01-10','consumer'],[10,'Jo','East','2025-01-11','business']],
  orders: [[101,1,'2025-01-04 12:00:00','completed','web'],[102,2,'2025-01-05 13:00:00','completed','store'],[103,1,'2025-02-01 00:00:00','completed','web'],[104,3,'2025-01-09 10:00:00','pending','web'],[105,4,'2025-02-03 09:00:00','completed','web'],[106,5,'2025-02-05 09:00:00','canceled','store'],[107,2,'2025-02-12 15:00:00','completed','web'],[108,4,'2025-02-03 09:00:00','completed','store'],[109,6,'2025-03-05 11:00:00','completed','web'],[110,1,'2025-03-05 15:00:00','completed','store'],[111,7,'2025-03-05 15:00:00','pending','web'],[112,9,'2025-01-31 23:59:59','completed','store'],[113,10,'2025-01-23 16:00:00','completed','web'],[114,10,'2025-03-08 11:00:00','completed','web'],[115,5,'2025-03-08 14:00:00','completed','store'],[116,8,'2025-03-09 10:00:00','canceled','web']],
  products: [[11,'Notebook','Stationery',1200],[12,'Pen','Stationery',400],[13,'Desk lamp','Home',4800],[14,'Mug','Home',1500],[15,'Cable','Electronics',1000],[16,'Keyboard','Electronics',4800],[17,'Planner','Stationery',1200],[18,'Coaster','Home',500]],
  order_items: [[201,101,11,2,1000],[202,101,12,1,400],[203,102,13,1,4800],[204,103,14,2,1200],[205,104,15,4,1000],[206,105,12,3,400],[207,106,16,1,4800],[208,107,15,1,1000],[209,107,16,1,4800],[210,108,17,2,1200],[211,109,14,1,1500],[212,110,13,1,4500],[213,111,12,1,400],[214,112,11,1,1200],[215,113,14,1,1500],[216,114,15,2,750],[217,115,11,3,950]],
  refunds: [[301,201,'2025-01-06 12:00:00',300],[302,201,'2025-02-01 09:00:00',500],[303,209,'2025-02-15 12:00:00',800],[304,211,'2025-03-06 10:00:00',1500]],
  events: [[401,1,'2025-01-04 10:00:00','view','a'],[402,1,'2025-01-04 10:01:00','cart','a'],[403,1,'2025-01-04 10:02:00','purchase','a'],[404,2,'2025-01-04 11:00:00','cart','b'],[405,2,'2025-01-04 11:05:00','view','b'],[406,2,'2025-01-04 11:15:00','purchase','b'],[407,3,'2025-01-04 12:00:00','view','c'],[408,3,'2025-01-04 12:00:00','view','c'],[409,4,'2025-02-03 08:30:00','view','d'],[410,4,'2025-02-03 08:31:00','cart','d'],[411,4,'2025-02-03 08:32:00','cart','d'],[412,5,'2025-02-05 11:00:00','view','e'],[413,5,'2025-02-05 12:00:00','purchase','e'],[414,6,'2025-03-05 10:00:00','view','f'],[415,6,'2025-03-05 10:10:00','cart','f'],[416,6,'2025-03-05 10:10:00','purchase','f'],[417,1,'2025-01-04 10:31:00','view','aa'],[418,7,'2025-03-05 10:10:00','view','g']],
  tickets: [[501,1,'2025-01-04 10:00:00','2025-01-04 11:00:00','high'],[502,2,'2025-01-04 12:00:00','2025-01-06 12:00:00','high'],[503,2,'2025-01-05 10:00:00',null,'low'],[504,4,'2025-02-01 12:00:00','2025-02-01 16:00:00','low'],[505,4,'2025-02-04 13:00:00',null,'high'],[506,8,'2025-03-01 10:00:00',null,'high'],[507,1,'2025-03-09 12:00:00','2025-03-09 12:00:00','low']],
  employees: [[1,'Rita',null,'Executive',22000000],[2,'Lee',1,'Sales',14000000],[3,'Moe',1,'Data',15000000],[4,'Nia',2,'Sales',11000000],[5,'Oli',2,'Sales',11000000],[6,'Paz',3,'Data',12000000],[7,'Quin',6,'Data',9500000],[8,'Sia',3,'Data',13000000]],
  inventory_snapshots: [[11,'2025-03-01',7],[11,'2025-03-05',0],[12,'2025-03-01',9],[12,'2025-03-08',3],[13,'2025-03-01',0],[13,'2025-03-05',4],[14,'2025-03-02',2],[14,'2025-03-08',0]],
  daily_targets: [['2025-03-04',1000],['2025-03-05',5500],['2025-03-06',1500],['2025-03-07',0],['2025-03-08',4000],['2025-03-09',3000]],
  order_import: [[601,'X-1','2025-03-01 10:00:00',1500],[602,'X-2','2025-03-01 10:00:00',3000],[603,'X-1','2025-03-02 11:00:00',2500],[604,'X-3','2025-03-02 10:00:00',null],[605,'X-2','2025-03-01 10:00:00',3500],[606,null,'2025-03-03 11:00:00',800]],
};

const extra = {
  customers: [[19,'Karim',null,'2025-01-31','business'],[20,'Lea','North','2025-02-28','consumer'],[21,' Mika ','North','2025-01-01','business']],
  orders: [[141,19,'2025-02-28 23:59:59','completed','store'],[142,19,'2025-03-01 00:00:00','completed','store'],[143,20,'2025-03-05 14:00:00','completed','web'],[144,21,'2025-01-01 00:00:00','completed','store'],[145,8,'2025-03-06 23:59:59','completed','store'],[146,3,'2025-01-31 00:00:00','completed','store'],[147,20,'2025-03-05 15:00:00','completed','web']],
  products: [[25,'Pencil','Stationery',300],[26,'Shelf','Home',8000],[27,'Pot','Home',875]],
  order_items: [[241,141,25,3,300],[242,141,25,1,300],[243,142,11,1,1200],[244,143,13,1,4500],[245,144,25,1,300],[246,145,12,3,400],[247,146,11,2,1200]],
  refunds: [[341,241,'2025-03-01 12:00:00',200],[342,243,'2025-03-10 13:00:00',100],[343,241,'2025-03-02 12:00:00',200],[344,245,'2025-03-02 12:00:00',500]],
  events: [[441,19,'2025-02-27 23:59:00','view','h'],[442,19,'2025-02-28 00:00:00','view','h'],[443,19,'2025-02-28 00:30:00','cart','h'],[444,19,'2025-02-28 01:00:00','purchase','h'],[445,21,'2025-01-01 00:00:00','view','j'],[446,21,'2025-01-01 00:00:00','cart','j'],[447,21,'2025-01-01 00:01:00','purchase','j']],
  tickets: [[541,20,'2025-03-05 10:00:00','2025-03-06 10:00:00','low'],[542,20,'2025-03-05 10:00:00',null,'high']],
  employees: [[9,'Tess',6,'Data',12000000],[10,'Uma',4,'Sales',9000000]],
  inventory_snapshots: [[25,'2025-03-01',8],[25,'2025-03-08',0],[12,'2025-03-04',0]],
  daily_targets: [['2025-03-10',0]],
  order_import: [[641,'X-1','2025-03-02 11:00:00',2600],[642,'X-4','2025-03-06 11:00:00',0],[643,null,'2025-03-03 11:00:00',400]],
};

const literal = value => value === null ? 'NULL' : typeof value === 'number' ? String(value) : `'${value.replaceAll("'", "''")}'`;

export function fixtureSQL(variant = 0) {
  return Object.entries(schema).map(([table, columns]) => {
    const constraints = table === 'inventory_snapshots' ? ', PRIMARY KEY (product_id, snapshot_date)' : '';
    const rows = variant ? [...base[table], ...extra[table]] : base[table];
    return `CREATE TABLE ${table} (${columns.map(column => column.join(' ')).join(', ')}${constraints});\nINSERT INTO ${table} VALUES ${rows.map(row => `(${row.map(literal).join(',')})`).join(',\n')};`;
  }).join('\n');
}
