import { useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from 'recharts';
import { ArrowRight } from 'lucide-react';
import type { Database } from '@/integrations/supabase/types';
import { money, setupGaps, type Product, type Settings } from '@/lib/store';
import { salesSummary } from '@/lib/styling';
import { buildSalesSeries, isPaidOrder, soldUnits, stockByCategory } from '@/lib/owner-stats';
import { Button } from '@/components/ui/button';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';

type Order = Database['public']['Tables']['orders']['Row'];
type OrderItem = Database['public']['Tables']['order_items']['Row'];
type Message = Database['public']['Tables']['contact_messages']['Row'];
type Quote = Database['public']['Tables']['quote_requests']['Row'];
type Subscriber = Database['public']['Tables']['newsletter_subscriptions']['Row'];
type PhotoRequest = Database['public']['Tables']['photo_requests']['Row'];
export type OwnerView = 'overview' | 'analytics' | 'finance' | 'orders' | 'products' | 'inbox' | 'settings';

type Props = {
  products: Product[];
  orders: Order[];
  items: OrderItem[];
  settings: Settings | null;
  messages: Message[];
  quotes: Quote[];
  subscribers: Subscriber[];
  photoRequests: PhotoRequest[];
  onNavigate: (view: Exclude<OwnerView, 'overview'>) => void;
};

export function OwnerOverview({ products, orders, items, settings, messages, quotes, subscribers, photoRequests, onNavigate }: Props) {
  const [range, setRange] = useState<7 | 30>(7);
  const sales = salesSummary(orders);
  const series = useMemo(() => buildSalesSeries(orders, range), [orders, range]);
  const stock = stockByCategory(products);
  const collectionMix = useMemo(() => {
    const available = products.filter(product => product.published && !product.preorder);
    return [
      { name: 'New', units: available.filter(product => product.kind === 'new').reduce((sum, product) => sum + product.stock, 0) },
      { name: 'Thrift', units: available.filter(product => product.kind === 'thrift').reduce((sum, product) => sum + product.stock, 0) },
    ].filter(row => row.units > 0);
  }, [products]);
  const availableUnits = stock.reduce((sum, row) => sum + row.units, 0);
  const maxCategoryStock = Math.max(1, ...stock.map(row => row.units));
  const paidOrderIds = new Set(orders.filter(order => isPaidOrder(order.status)).map(order => order.id));
  const openEnquiries = messages.filter(message => !message.handled).length + quotes.filter(quote => quote.status === 'new').length + photoRequests.filter(request => !request.handled).length;
  const gaps = settings ? setupGaps(settings, products.filter(product => product.published && product.needs_review).length) : [];
  const bestSellers = products.map(product => ({
    product,
    qty: items.filter(item => item.product_id === product.id && paidOrderIds.has(item.order_id)).reduce((sum, item) => sum + item.qty, 0),
  })).filter(row => row.qty > 0).sort((a, b) => b.qty - a.qty).slice(0, 5);
  const lowStock = products.filter(product => product.published && !product.preorder && product.stock <= 2).sort((a, b) => a.stock - b.stock).slice(0, 6);

  const primaryStats = [
    ['Merchandise sales', money(sales.revenue)],
    ['Paid orders', sales.paidOrders],
    ['Average paid order', money(sales.paidOrders ? sales.revenue / sales.paidOrders : 0)],
    ['Units sold', soldUnits(orders, items)],
  ] as const;

  return <div className="space-y-10">
    <div className="owner-kpi-grid grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-4">
      {primaryStats.map(([label, value]) => <div key={label} className="owner-kpi bg-background p-4 md:p-6">
        <p className="eyebrow">{label}</p>
        <p className="owner-kpi-value mt-4 font-serif text-3xl tabular-nums md:text-5xl">{value}</p>
      </div>)}
    </div>

    <div className="owner-quick-grid grid grid-cols-2 gap-px overflow-hidden rounded-lg border bg-border md:grid-cols-4">
      <Button variant="ghost" onClick={() => onNavigate('orders')} className="block h-auto whitespace-normal rounded-none bg-background p-4 text-left">
        <span className="block text-xs text-muted-foreground">Awaiting payment</span>
        <span className="mt-2 block text-2xl tabular-nums">{sales.pending}</span>
      </Button>
      <Button variant="ghost" onClick={() => onNavigate('inbox')} className="block h-auto whitespace-normal rounded-none bg-background p-4 text-left">
        <span className="block text-xs text-muted-foreground">Open enquiries</span>
        <span className="mt-2 block text-2xl tabular-nums">{openEnquiries}</span>
      </Button>
      <Button variant="ghost" onClick={() => onNavigate('products')} className="block h-auto whitespace-normal rounded-none bg-background p-4 text-left">
        <span className="block text-xs text-muted-foreground">Units available</span>
        <span className="mt-2 block text-2xl tabular-nums">{availableUnits}</span>
      </Button>
      <Button variant="ghost" onClick={() => onNavigate('inbox')} className="block h-auto whitespace-normal rounded-none bg-background p-4 text-left">
        <span className="block text-xs text-muted-foreground">Newsletter list</span>
        <span className="mt-2 block text-2xl tabular-nums">{subscribers.length}</span>
      </Button>
    </div>

    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.8fr)_minmax(260px,1fr)]">
      <section aria-labelledby="sales-chart-heading" className="min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Store performance</p>
            <h2 id="sales-chart-heading" className="mt-2 text-2xl">Sales over time</h2>
            <p className="mt-2 text-sm text-muted-foreground">Paid orders · grouped by order date · delivery fees excluded</p>
          </div>
          <div className="flex rounded-md border p-1" aria-label="Sales chart period">
            {([7, 30] as const).map(days => <Button key={days} size="sm" variant={range === days ? 'default' : 'ghost'} onClick={() => setRange(days)} aria-pressed={range === days}>{days} days</Button>)}
          </div>
        </div>
        <ChartContainer
          config={{ sales: { label: 'Merchandise sales · GH₵', color: 'var(--foreground)' } }}
          className="mt-6 aspect-auto h-64 w-full"
          role="img"
          aria-label={`Merchandise sales for the last ${range} days`}
        >
          <AreaChart data={series} margin={{ top: 12, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={32} dy={8} />
            <YAxis tickLine={false} axisLine={false} allowDecimals={false} width={48} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Area type="monotone" dataKey="sales" stroke="var(--color-sales)" fill="var(--color-sales)" fillOpacity={0.07} strokeWidth={2} isAnimationActive={false} />
          </AreaChart>
        </ChartContainer>
        {!sales.paidOrders && <p className="mt-3 text-sm text-muted-foreground">No paid orders yet. Your first sale will appear here automatically.</p>}
      </section>

      <section aria-labelledby="stock-chart-heading" className="border-t pt-8 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
        <p className="eyebrow">Current inventory</p>
        <h2 id="stock-chart-heading" className="mt-2 text-2xl">Stock by category</h2>
        <p className="mt-2 text-sm text-muted-foreground">Published, ready-to-wear pieces</p>
        <div className="mt-6 flex items-center gap-4 border-b border-border pb-6">
          <div className="relative h-36 w-36 shrink-0" role="img" aria-label={`Available stock mix: ${collectionMix.map(row => `${row.name} ${row.units}`).join(', ') || 'no stock'}`}>
            {collectionMix.length ? <>
              <ChartContainer config={{ new: { label: 'New', color: 'var(--foreground)' }, thrift: { label: 'Thrift', color: 'var(--muted-foreground)' } }} className="h-full w-full">
                <PieChart>
                  <Pie data={collectionMix} dataKey="units" nameKey="name" innerRadius={43} outerRadius={61} paddingAngle={3} stroke="none">
                    {collectionMix.map(row => <Cell key={row.name} fill={row.name === 'New' ? 'var(--foreground)' : 'var(--muted-foreground)'} />)}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ChartContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-serif text-2xl tabular-nums">{availableUnits}</span>
                <span className="eyebrow !text-[8px]">Units</span>
              </div>
            </> : <div className="flex h-full items-center justify-center rounded-full border border-dashed text-xs text-muted-foreground">No stock yet</div>}
          </div>
          <div className="min-w-0 space-y-3 text-sm">
            <p className="eyebrow">Collection mix</p>
            {(['New', 'Thrift'] as const).map(name => {
              const row = collectionMix.find(item => item.name === name);
              return <div key={name} className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${name === 'New' ? 'bg-foreground' : 'bg-muted-foreground'}`} />
                <span>{name}</span>
                <span className="ml-auto tabular-nums text-muted-foreground">{row?.units ?? 0}</span>
              </div>;
            })}
          </div>
        </div>
        <div className="mt-6 space-y-5">
          {stock.map(row => <div key={row.category}>
            <div className="mb-2 flex items-baseline justify-between gap-3 text-sm">
              <span>{row.category}</span>
              <span className="text-muted-foreground">{row.units} units · {row.pieces} styles</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted" role="img" aria-label={`${row.category}: ${row.units} units`}>
              <div className="h-full rounded-full bg-foreground" style={{ width: `${row.units / maxCategoryStock * 100}%` }} />
            </div>
          </div>)}
        </div>
        <p className="mt-6 text-xs leading-relaxed text-muted-foreground">Ready-to-wear stock only. Hidden products and pre-order capacity are excluded.</p>
      </section>
    </div>

    <section className="border-t pt-8" aria-labelledby="recent-enquiries-heading">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="recent-enquiries-heading" className="text-2xl">Customer enquiries</h2>
        <Button variant="outline" onClick={() => onNavigate('inbox')}>Open inbox<ArrowRight /></Button>
      </div>
      <div className="mt-4 divide-y">
        {messages.slice(0, 3).map(message => <article key={message.id} className="py-4">
          <div className="flex flex-wrap justify-between gap-2 text-sm">
            <p className="font-medium break-words">{message.name}</p>
            <span className="text-xs text-muted-foreground">{message.handled ? 'Handled' : 'New'} · {new Date(message.created_at).toLocaleDateString('en-GH')}</span>
          </div>
          <p className="mt-2 line-clamp-2 break-words text-sm text-muted-foreground">{message.message}</p>
        </article>)}
        {!messages.length && <p className="py-5 text-sm text-muted-foreground">No customer messages yet.</p>}
      </div>
      {quotes.some(quote => quote.status === 'new') && <p className="mt-3 text-sm text-muted-foreground">{quotes.filter(quote => quote.status === 'new').length} international quote requests awaiting review.</p>}
      {photoRequests.some(request => !request.handled) && <p className="mt-2 text-sm font-medium text-accent">{photoRequests.filter(request => !request.handled).length} new photo requests are waiting in the inbox.</p>}
    </section>

    <div className="grid gap-12 border-t pt-10 md:grid-cols-2">
      <section>
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl">Before opening checkout</h2>
          <span className="text-xs text-muted-foreground">{gaps.length} remaining</span>
        </div>
        <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
          {gaps.length ? gaps.map(gap => <li key={gap} className="border-b pb-3">{gap}</li>) : <li>No setup gaps found.</li>}
        </ul>
        <Button className="mt-5" variant="outline" onClick={() => onNavigate('settings')}>Store settings<ArrowRight /></Button>
      </section>

      <section>
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl">Inventory watch</h2>
          <Button variant="ghost" size="sm" onClick={() => onNavigate('products')}>View all<ArrowRight /></Button>
        </div>
        <div className="mt-3 divide-y">
          {lowStock.map(product => <p key={product.id} className="flex justify-between gap-3 py-3 text-sm"><span>{product.name_en}</span><span className="text-muted-foreground">{product.stock} left</span></p>)}
          {!lowStock.length && <p className="py-4 text-sm text-muted-foreground">No published pieces are low in stock.</p>}
        </div>
        <h2 className="mt-8 text-2xl">Best sellers</h2>
        <div className="mt-3 divide-y">
          {bestSellers.map(({ product, qty }) => <p key={product.id} className="flex justify-between gap-3 py-3 text-sm"><span>{product.name_en}</span><span className="text-muted-foreground">{qty} sold</span></p>)}
          {!bestSellers.length && <p className="py-4 text-sm text-muted-foreground">Best sellers will appear after your first paid order.</p>}
        </div>
      </section>
    </div>
  </div>;
}
