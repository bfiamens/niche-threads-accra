import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from 'recharts';
import type { Database } from '@/integrations/supabase/types';
import type { Product } from '@/lib/store';
import { money } from '@/lib/store';
import { isPaidOrder } from '@/lib/owner-stats';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';

type Order = Database['public']['Tables']['orders']['Row'];
type Item = Database['public']['Tables']['order_items']['Row'];

function paid(order: Order) { return isPaidOrder(order.status); }

export function OwnerAnalytics({ orders, items, products }: { orders: Order[]; items: Item[]; products: Product[] }) {
  const data = useMemo(() => {
    const now = new Date();
    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
      return { key: date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0'), label: date.toLocaleDateString('en-GH', { month: 'short' }), sales: 0, orders: 0 };
    });
    const byId = new Map(months.map(month => [month.key, month]));
    orders.filter(paid).forEach(order => {
      const date = new Date(order.created_at);
      const key = date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0');
      const month = byId.get(key);
      if (month) { month.sales += Number(order.subtotal); month.orders += 1; }
    });
    const categoryMap = new Map<string, number>();
    const productMap = new Map(products.map(product => [product.id, product]));
    const paidIds = new Set(orders.filter(paid).map(order => order.id));
    items.filter(item => paidIds.has(item.order_id)).forEach(item => {
      const category = productMap.get(item.product_id)?.category ?? 'Uncategorised';
      categoryMap.set(category, (categoryMap.get(category) ?? 0) + item.qty);
    });
    const categories = [...categoryMap.entries()].map(([category, units]) => ({ category, units })).sort((a,b) => b.units-a.units);
    const statuses = [
      { name: 'Awaiting payment', value: orders.filter(o => o.status === 'awaiting_payment').length },
      { name: 'Payment submitted', value: orders.filter(o => o.status === 'payment_submitted').length },
      { name: 'Paid / fulfilling', value: orders.filter(o => ['paid','shipped'].includes(o.status)).length },
      { name: 'Delivered', value: orders.filter(o => o.status === 'delivered').length },
      { name: 'Cancelled', value: orders.filter(o => o.status === 'cancelled').length },
    ].filter(row => row.value > 0);
    return { months, categories, statuses };
  }, [orders, items, products]);

  const paidOrders = orders.filter(paid).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const totalSales = paidOrders.reduce((sum, order) => sum + Number(order.subtotal), 0);
  const paidOrderIds = new Set(paidOrders.map(order => order.id));
  const paidUnits = items.filter(item => paidOrderIds.has(item.order_id)).reduce((sum, item) => sum + item.qty, 0);
  const maxCategory = Math.max(1, ...data.categories.map(row => row.units));

  return <div className="space-y-10">
    <header><p className="eyebrow">The numbers behind the store</p><h2 className="mt-2 font-serif text-4xl">Analytics<span className="italic text-muted-foreground">.</span></h2><p className="mt-3 max-w-2xl text-sm text-muted-foreground">A view of recorded orders and product movement. Sales are grouped by order creation date, not payment confirmation date.</p></header>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[['Merchandise sales', money(totalSales)], ['Paid orders', paidOrders.length.toLocaleString('en-GH')], ['Average order', money(paidOrders.length ? totalSales / paidOrders.length : 0)], ['Units sold', paidUnits.toLocaleString('en-GH')]].map(([label,value])=><article key={label} className="border-b border-border pb-4"><p className="eyebrow">{label}</p><p className="mt-3 font-serif text-3xl tabular-nums">{value}</p></article>)}
    </div>
    <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
      <section className="min-w-0"><p className="eyebrow">Six-month view</p><h3 className="mt-2 text-2xl">Merchandise sales</h3><p className="mt-1 text-xs text-muted-foreground">Paid, shipped and delivered orders · GH₵ · order date</p>
        <ChartContainer config={{ sales: { label: 'Sales · GH₵', color: 'var(--foreground)' } }} className="mt-5 h-64 w-full">
          <BarChart data={data.months} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}><CartesianGrid vertical={false} stroke="var(--border)"/><XAxis dataKey="label" tickLine={false} axisLine={false}/><YAxis tickLine={false} axisLine={false} width={55}/><ChartTooltip content={<ChartTooltipContent/>}/><Bar dataKey="sales" fill="var(--color-sales)" radius={[3,3,0,0]} maxBarSize={42}/></BarChart>
        </ChartContainer>
        {!paidOrders.length && <p className="text-sm text-muted-foreground">Sales will appear here after the first paid order.</p>}
      </section>
      <section><p className="eyebrow">Product movement</p><h3 className="mt-2 text-2xl">Units sold by category</h3><p className="mt-1 text-xs text-muted-foreground">Uses each product's current category; past category changes can affect historical grouping.</p><div className="mt-6 space-y-5">{data.categories.map(row=><div key={row.category}><div className="mb-2 flex justify-between text-sm"><span>{row.category}</span><span className="tabular-nums text-muted-foreground">{row.units}</span></div><div className="h-2 rounded-full bg-muted"><div className="h-full rounded-full bg-foreground" style={{width: (row.units/maxCategory*100)+'%'}}/></div></div>)}{!data.categories.length&&<p className="text-sm text-muted-foreground">Category movement will appear after a paid order.</p>}</div></section>
    </div>
    <section className="border-t border-border pt-8"><p className="eyebrow">Order pipeline</p><h3 className="mt-2 text-2xl">Order status mix</h3><div className="mt-5 grid gap-6 md:grid-cols-[220px_1fr] md:items-center">
      <div className="h-52"><ChartContainer config={{ value: { label: 'Orders', color: 'var(--foreground)' } }} className="h-full w-full"><PieChart><Pie data={data.statuses} dataKey="value" nameKey="name" innerRadius={55} outerRadius={82} paddingAngle={2} stroke="none">{data.statuses.map((row,index)=><Cell key={row.name} fill={['var(--foreground)','var(--muted-foreground)','var(--color-sales)','#a8a29e','#d6d3d1'][index%5]}/>)}</Pie><ChartTooltip content={<ChartTooltipContent/>}/></PieChart></ChartContainer></div>
      <div className="grid gap-3 sm:grid-cols-2">{data.statuses.map((row,index)=><div key={row.name} className="flex items-center gap-2 text-sm"><span className="h-2.5 w-2.5 rounded-full" style={{background:['var(--foreground)','var(--muted-foreground)','var(--color-sales)','#a8a29e','#d6d3d1'][index%5]}}/><span>{row.name}</span><span className="ml-auto tabular-nums text-muted-foreground">{row.value}</span></div>)}{!data.statuses.length&&<p className="text-sm text-muted-foreground">Order status distribution will appear when orders arrive.</p>}</div>
    </div></section>
  </div>;
}

export function OwnerFinance({ orders }: { orders: Order[] }) {
  const paidOrders = orders.filter(paid);
  const pendingOrders = orders.filter(order => ['awaiting_payment','payment_submitted'].includes(order.status));
  const cancelledOrders = orders.filter(order => order.status === 'cancelled');
  const merchandise = paidOrders.reduce((sum, order) => sum + Number(order.subtotal), 0);
  const delivery = paidOrders.reduce((sum, order) => sum + Number(order.shipping), 0);
  const receipts = paidOrders.reduce((sum, order) => sum + Number(order.total), 0);
  const outstanding = pendingOrders.reduce((sum, order) => sum + Number(order.total), 0);
  const metric = (label: string, value: string, note: string) => <article className="border-b border-border pb-4"><p className="eyebrow">{label}</p><p className="mt-3 font-serif text-3xl tabular-nums">{value}</p><p className="mt-2 text-xs text-muted-foreground">{note}</p></article>;
  return <div className="space-y-10">
    <header><p className="eyebrow">Money in and money due</p><h2 className="mt-2 font-serif text-4xl">Finance<span className="italic text-muted-foreground">.</span></h2><p className="mt-3 max-w-2xl text-sm text-muted-foreground">A transparent view of order-recorded amounts. This is not yet a profit-and-loss statement or a bank balance.</p></header>
    <section><p className="eyebrow">Recorded paid orders</p><h3 className="mt-2 text-2xl">Sales and receipts</h3><div className="mt-6 grid gap-x-8 gap-y-7 sm:grid-cols-2 xl:grid-cols-4">
      {metric('Merchandise sales',money(merchandise),'Subtotal from paid, shipped and delivered orders.')}
      {metric('Delivery collected',money(delivery),'Delivery amounts included in paid order records.')}
      {metric('Total recorded receipts',money(receipts),'Order totals for paid, shipped and delivered orders.')}
      {metric('Awaiting payment',money(outstanding),pendingOrders.length+' orders awaiting confirmation.')}
    </div></section>
    <section className="border-t border-border pt-8"><p className="eyebrow">Manual payment check</p><h3 className="mt-2 text-2xl">Recorded payment references</h3><p className="mt-2 max-w-2xl text-sm text-muted-foreground">Use this list to compare order records with your Mobile Money or bank statement. A paid status is an owner-recorded confirmation; Niché is not connected to a bank feed.</p><div className="mt-5 overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead><tr className="border-b border-border text-xs text-muted-foreground"><th className="py-3 pr-4 font-medium">Order</th><th className="py-3 pr-4 font-medium">Date</th><th className="py-3 pr-4 font-medium">Method</th><th className="py-3 pr-4 font-medium">Payment reference</th><th className="py-3 text-right font-medium">Recorded total</th></tr></thead><tbody>{paidOrders.slice(0, 12).map(order=><tr key={order.id} className="border-b border-border/70"><td className="py-3 pr-4 font-medium">#{order.order_no}</td><td className="py-3 pr-4 text-muted-foreground">{new Date(order.created_at).toLocaleDateString('en-GH',{day:'2-digit',month:'short',year:'numeric'})}</td><td className="py-3 pr-4 capitalize">{order.payment_method.replaceAll('_',' ')}</td><td className="max-w-[220px] truncate py-3 pr-4 text-muted-foreground">{order.payment_reference.trim() || 'No reference entered'}</td><td className="py-3 text-right tabular-nums">{money(Number(order.total))}</td></tr>)}</tbody></table>{!paidOrders.length&&<p className="py-6 text-sm text-muted-foreground">Confirmed payment records will appear here.</p>}</div></section>
    <section className="border-t border-border pt-8"><p className="eyebrow">Not yet reconciled</p><h3 className="mt-2 text-2xl">What the books still need</h3><div className="mt-5 grid gap-4 md:grid-cols-2">
      <div className="bg-secondary/45 p-5"><p className="text-sm font-medium">Cost of goods and supplier costs</p><p className="mt-2 text-sm text-muted-foreground">Not currently recorded per product purchase. Gross profit cannot be calculated reliably yet.</p></div>
      <div className="bg-secondary/45 p-5"><p className="text-sm font-medium">Operating expenses</p><p className="mt-2 text-sm text-muted-foreground">Rider fees, packaging, marketing, data and other expenses need an expense ledger.</p></div>
      <div className="bg-secondary/45 p-5"><p className="text-sm font-medium">Refunds and payment reconciliation</p><p className="mt-2 text-sm text-muted-foreground">Refund records and verified payment timestamps are not yet available in the current order data.</p></div>
      <div className="bg-secondary/45 p-5"><p className="text-sm font-medium">Cancelled orders</p><p className="mt-2 text-sm text-muted-foreground">{cancelledOrders.length} cancelled orders recorded. They are excluded from paid receipts.</p></div>
    </div></section>
    <p className="text-xs text-muted-foreground">Important: recorded order totals are not proof of cash received in a bank or Mobile Money account. Reconcile them against actual payment statements before using them for accounting or tax reporting.</p>
  </div>;
}
