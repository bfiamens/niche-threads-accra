import { describe, expect, it } from 'vitest';
import { buildSalesSeries, soldUnits, stockByCategory } from '@/lib/owner-stats';

const orders = [
  { id: 'paid', status: 'paid', subtotal: 100, created_at: '2026-12-02T10:00:00.000Z' },
  { id: 'delivered', status: 'delivered', subtotal: 50, created_at: '2026-12-03T10:00:00.000Z' },
  { id: 'pending', status: 'awaiting_payment', subtotal: 500, created_at: '2026-12-03T11:00:00.000Z' },
  { id: 'cancelled', status: 'cancelled', subtotal: 800, created_at: '2026-12-03T12:00:00.000Z' },
];

describe('Owner statistics', () => {
  it('places only paid merchandise sales on their actual days', () => {
    const series = buildSalesSeries(orders, 7, new Date('2026-12-03T23:00:00.000Z'));
    expect(series.map(({ key, sales, orders: count }) => ({ key, sales, orders: count }))).toEqual([
      { key: '2026-11-27', sales: 0, orders: 0 },
      { key: '2026-11-28', sales: 0, orders: 0 },
      { key: '2026-11-29', sales: 0, orders: 0 },
      { key: '2026-11-30', sales: 0, orders: 0 },
      { key: '2026-12-01', sales: 0, orders: 0 },
      { key: '2026-12-02', sales: 100, orders: 1 },
      { key: '2026-12-03', sales: 50, orders: 1 },
    ]);
  });

  it('counts units from paid orders only', () => {
    expect(soldUnits(orders, [
      { order_id: 'paid', qty: 2 },
      { order_id: 'delivered', qty: 1 },
      { order_id: 'pending', qty: 8 },
      { order_id: 'cancelled', qty: 9 },
    ])).toBe(3);
  });

  it('shows published ready-to-wear stock without hidden products or pre-order capacity', () => {
    expect(stockByCategory([
      { category: 'Tops', stock: 4, published: true, preorder: false },
      { category: 'Tops', stock: 3, published: true, preorder: false },
      { category: 'Tops', stock: 20, published: true, preorder: true },
      { category: 'Tops', stock: 10, published: false, preorder: false },
      { category: 'Shoes', stock: 2, published: true, preorder: false },
    ])).toEqual([
      { category: 'Tops', units: 7, pieces: 2 },
      { category: 'Bottoms', units: 0, pieces: 0 },
      { category: 'Shoes', units: 2, pieces: 1 },
      { category: 'Accessories', units: 0, pieces: 0 },
    ]);
  });
});
