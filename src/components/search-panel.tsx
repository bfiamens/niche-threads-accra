import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Search } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Price } from '@/components/price';
import { useI18n } from '@/lib/i18n';
import { productsQuery, productName } from '@/lib/store';
import { searchProducts } from '@/lib/search';

export function SearchPanel() {
  const { locale } = useI18n();
  const de = locale === 'de';
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const products = useQuery(productsQuery);
  const results = searchProducts(products.data ?? [], query, locale).slice(0, 6);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className="inline-flex h-10 items-center justify-center gap-2 rounded-full px-3 text-sm text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={de ? 'Produkte suchen' : 'Search products'} title={de ? 'Suchen' : 'Search'}>
          <Search className="size-[18px]" />
          <span className="hidden xl:inline">{de ? 'Suchen' : 'Search'}</span>
        </button>
      </DialogTrigger>
      <DialogContent className="top-[8%] max-h-[84vh] max-w-2xl translate-y-0 overflow-y-auto rounded-xl border-border p-0 shadow-2xl sm:top-[10%]">
        <DialogHeader className="sr-only">
          <DialogTitle>{de ? 'Niché durchsuchen' : 'Search Niché'}</DialogTitle>
          <DialogDescription>{de ? 'Suche nach Stücken, Kategorien oder Farben.' : 'Search by piece, category or colour.'}</DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-3 border-b border-border px-5 py-4 pr-12">
          <Search className="size-5 shrink-0 text-muted-foreground" />
          <input
            autoFocus
            value={query}
            onChange={event => setQuery(event.target.value)}
            maxLength={100}
            placeholder={de ? 'Wonach suchst du?' : 'What are you looking for?'}
            aria-label={de ? 'Produkte suchen' : 'Search products'}
            className="h-10 min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-muted-foreground"
          />
        </div>
        <div className="p-5">
          <p className="eyebrow">{query ? (de ? `${results.length} Ergebnisse` : `${results.length} results`) : (de ? 'Entdecke Niché' : 'Discover Niché')}</p>
          {products.isPending ? <p className="py-8 text-sm text-muted-foreground">{de ? 'Lädt…' : 'Loading…'}</p> : products.isError ? (
            <p className="py-8 text-sm text-muted-foreground">{de ? 'Die Suche konnte nicht geladen werden.' : 'Search could not be loaded.'}</p>
          ) : results.length ? (
            <div className="mt-3 divide-y divide-border">
              {results.map(product => (
                <Link key={product.id} to="/product/$id" params={{ id: product.id }} onClick={() => setOpen(false)} className="group flex items-center gap-4 py-3">
                  <div className="size-20 shrink-0 overflow-hidden rounded-md bg-secondary">
                    <img src={product.image_url} alt="" className="h-full w-full object-contain p-2 transition-transform duration-500 group-hover:scale-105" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{productName(product, locale)}</p>
                    <p className="mt-1 text-xs capitalize text-muted-foreground">{product.kind === 'thrift' ? (de ? 'Thrift · Einzelstück' : 'Thrift · one of one') : product.category}</p>
                    <div className="mt-1 text-sm"><Price current={Number(product.price_ghs)} original={product.compare_at_ghs === null ? null : Number(product.compare_at_ghs)} /></div>
                  </div>
                  <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              ))}
            </div>
          ) : (
            <div className="py-8">
              <p className="font-serif text-2xl">{de ? 'Noch nichts gefunden.' : 'Nothing found just yet.'}</p>
              <p className="mt-2 text-sm text-muted-foreground">{de ? 'Versuche eine Kategorie, Farbe oder ein anderes Stichwort.' : 'Try a category, colour or a different keyword.'}</p>
            </div>
          )}
          <Link to="/shop" onClick={() => setOpen(false)} className="mt-4 flex items-center justify-between border-t border-border pt-4 text-sm font-medium">
            {de ? 'Die ganze Kollektion ansehen' : 'Browse the full collection'}<ArrowUpRight className="size-4" />
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}
