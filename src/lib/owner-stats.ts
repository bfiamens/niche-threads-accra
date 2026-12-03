import { CATEGORIES, type Product } from '@/lib/store';

export const PAID_ORDER_STATUSES = ['paid', 'shipped', 'delivered'] as const;

export type StatsOrder = {
  id: string;
  status: string;
  subtotal: number;
  created_at: string;
};

export type StatsItem = {
  order_id: string;
  qty: number;
};

export function isPaidOrder(status: string) {
  return (PAID_ORDER_STATUSES as readonly string[]).includes(status);
}

function utcDay(value: string | Date) {
  const date = typeof value === 'string' ? new Date(value) : value;
  return date.toISOString().slice(0, 10);
}

/** Merchandise sales by UTC day (Ghana's time zone); delivery fees are excluded. */
export function buildSalesSeries(orders: StatsOrder[], days: 7 | 30, now = new Date()) {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - days + 1));
  const formatter = new Intl.DateTimeFormat('en-GH', { day: 'numeric', month: 'short', timeZone: 'UTC' });

  return Array.from({ length: days }, (_, index) => {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + index);
    const key = utcDay(date);
    const dailyOrders = orders.filter(order => isPaidOrder(order.status) && utcDay(order.created_at) === key);
    return {
      key,
      label: formatter.format(date),
      sales: dailyOrders.reduce((sum, order) => sum + Number(order.subtotal), 0),
      orders: dailyOrders.length,
    };
  });
}

export function soldUnits(orders: StatsOrder[], items: StatsItem[]) {
  const paidOrderIds = new Set(orders.filter(order => isPaidOrder(order.status)).map(order => order.id));
  return items.filter(item => paidOrderIds.has(item.order_id)).reduce((sum, item) => sum + item.qty, 0);
}

/** Published ready-to-wear stock only; hidden products and pre-order capacity are not available units. */
export function stockByCategory(products: Pick<Product, 'category' | 'stock' | 'published' | 'preorder'>[]) {
  return CATEGORIES.map(category => {
    const matching = products.filter(product => product.category === category && product.published && !product.preorder);
    return {
      category,
      units: matching.reduce((sum, product) => sum + product.stock, 0),
      pieces: matching.length,
    };
  });
}
