export const priceRanges = [
  { label: "Under ৳2,000", min: 0, max: 2000 },
  { label: "৳2,000 to under ৳5,000", min: 2000, max: 5000 },
  { label: "৳5,000 to under ৳10,000", min: 5000, max: 10000 },
  { label: "৳10,000 to under ৳25,000", min: 10000, max: 25000 },
  { label: "৳25,000 to under ৳50,000", min: 25000, max: 50000 },
  { label: "৳50,000 to under ৳100,000", min: 50000, max: 100000 },
  { label: "৳100,000 and above", min: 100000, max: Infinity }
];

const dhakaDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit"
});

export function salesDate(value) {
  return dhakaDate.format(new Date(value));
}

function addSale(groups, key, label, item, orderId) {
  if (!groups.has(key)) groups.set(key, { key, label, units: 0, revenueCents: 0, orders: new Set() });
  const group = groups.get(key);
  group.units += item.quantity;
  group.revenueCents += Math.round(item.price * 100) * item.quantity;
  group.orders.add(orderId);
}

function rankings(groups) {
  return [...groups.values()].map(group => ({ ...group, orders: group.orders.size }))
    .sort((a, b) => b.units - a.units || b.revenueCents - a.revenueCents || a.label.localeCompare(b.label));
}

export function salesStatistics(orders, products, categories, { from = "", to = "" } = {}) {
  const catalog = new Map(products.map(product => [product.id, product]));
  const categoryMap = new Map(categories.map(category => [category.id, category]));
  const selected = orders.filter(order => {
    if (order.status !== "Confirmed" || !Number.isFinite(Date.parse(order.createdAt))) return false;
    const day = salesDate(order.createdAt);
    return (!from || day >= from) && (!to || day <= to);
  });
  const byProduct = new Map();
  const byCategory = new Map();
  const byType = new Map();
  const byPrice = new Map(priceRanges.map((range, index) => [index, {
    key: index, label: range.label, units: 0, revenueCents: 0, orders: new Set()
  }]));
  const byMonth = new Map();
  const customers = new Set();
  let orderTotalCents = 0;
  for (const order of selected) {
    customers.add(order.customer.id || order.customer.email);
    orderTotalCents += Math.round(order.total * 100);
    const month = salesDate(order.createdAt).slice(0, 7);
    for (const item of order.items) {
      const product = catalog.get(item.id);
      const categoryId = item.category || product?.category || "unknown";
      const category = categoryMap.get(categoryId);
      const type = item.group || category?.group || "unknown";
      const typeName = { electronics: "Electronics", lifestyle: "Lifestyle" }[type] || "Uncategorized";
      const priceBand = priceRanges.findIndex(range => item.price >= range.min && item.price < range.max);
      addSale(byProduct, item.id, item.name, item, order.id);
      addSale(byCategory, categoryId, category?.name || "Uncategorized", item, order.id);
      addSale(byType, type, typeName, item, order.id);
      addSale(byPrice, priceBand, priceRanges[priceBand].label, item, order.id);
      addSale(byMonth, month, month, item, order.id);
    }
  }
  const productRanking = rankings(byProduct);
  const units = productRanking.reduce((sum, product) => sum + product.units, 0);
  const revenueCents = productRanking.reduce((sum, product) => sum + product.revenueCents, 0);
  return {
    orders: selected.length, customers: customers.size, units, revenueCents,
    averageOrder: selected.length ? orderTotalCents / selected.length / 100 : 0,
    products: productRanking, categories: rankings(byCategory), types: rankings(byType),
    priceRanges: rankings(byPrice), months: rankings(byMonth).sort((a, b) => a.key.localeCompare(b.key))
  };
}
