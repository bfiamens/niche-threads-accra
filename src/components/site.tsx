import { Link, useRouter, useLocation } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useI18n, type TKey } from '@/lib/i18n';
import { useCart } from '@/lib/cart';
import { useWishlist } from '@/lib/wishlist';
import { productName, type Product } from '@/lib/store';
import { recordProductInterest } from '@/lib/music-preference';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { UserRound, ShoppingBag, ArrowLeft, Heart, Languages, ArrowUpRight, Menu, X } from 'lucide-react';
import { Price } from '@/components/price';
import { SearchPanel } from '@/components/search-panel';
import { PhotoRequest } from '@/components/photo-request';

export function LangSwitch({ className }: { className?: string }) {
  const { locale, setLocale } = useI18n();
  const next = locale === 'en' ? 'de' : 'en';
  return (
    <button type="button" onClick={() => setLocale(next)} className={cn('header-action uppercase', className)} aria-label={next === 'de' ? 'Switch to German' : 'Switch to English'} title={next === 'de' ? 'Auf Deutsch wechseln' : 'Switch to English'}>
      <Languages className="size-[17px]" />
      <span>{locale}</span>
    </button>
  );
}

export function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link to="/" className={cn('brand-link inline-flex items-center gap-2 font-serif text-[32px] leading-none tracking-[-0.04em]', inverse ? 'text-primary-foreground' : 'text-foreground')} aria-label="Niché home">
      <span aria-hidden="true" className="brand-mark text-[18px] text-accent">✦</span>
      <span aria-hidden="true">{'Niché'.split('').map((letter, index) => <span key={`${letter}-${index}`} className="brand-letter">{letter}</span>)}</span>
    </Link>
  );
}

export function SiteHeader() {
  const { t, locale } = useI18n();
  const { count } = useCart();
  const wishlist = useWishlist();
  const account = useQuery({ queryKey: ['session-identity'], queryFn: async () => (await supabase.auth.getUser()).data.user });
  const router = useRouter();
  const path = useLocation({ select: location => location.pathname });
  const de = locale === 'de';
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [path]);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);

  return (
    <>
    <header className="sticky top-0 z-20 border-b border-border/80 bg-background/95 backdrop-blur-md print:hidden">
      <div className="wrap grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-2 py-3 md:h-[82px] md:gap-x-7 md:py-0">
        <div className="flex items-center gap-1">
          {path !== '/' && <Button variant="ghost" size="icon" type="button" className="-ml-2 size-9" onClick={() => (window.history.length > 1 ? router.history.back() : router.navigate({ to: '/' }))} aria-label={de ? 'Zurück' : 'Back'} title={de ? 'Zurück' : 'Back'}><ArrowLeft className="size-4" /></Button>}
          <Brand />
        </div>
        <div className="flex items-center justify-center">
          <button type="button" onClick={() => setMenuOpen(value => !value)} aria-expanded={menuOpen} aria-controls="niche-menu" className="group inline-flex items-center gap-3 px-3 py-2 text-[11px] uppercase tracking-[0.2em] transition-colors hover:text-accent">
            {menuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            <span>{menuOpen ? (de ? 'Schließen' : 'Close') : (de ? 'Menü' : 'Menu')}</span>
          </button>
        </div>
        <div className="flex items-center justify-end gap-0.5">
          <SearchPanel />
          <PhotoRequest />
          <LangSwitch className="hidden md:inline-flex" />
          <Button asChild variant="ghost" size="icon" className="hidden size-9 sm:inline-flex"><Link to={account.data ? '/account' : '/auth'} aria-label={de ? 'Konto' : 'Account'} title={de ? 'Konto' : 'Account'}><UserRound className="size-[18px]" /></Link></Button>
          <Link to="/wishlist" className="header-action relative" aria-label={`${de ? 'Gespeicherte Stücke' : 'Saved pieces'} (${wishlist.count})`} title={de ? 'Gespeicherte Stücke' : 'Saved pieces'}>
            <Heart className="size-[18px]" />
            {wishlist.count > 0 && <span className="absolute right-0 top-0 grid size-4 place-items-center rounded-full bg-accent text-[9px] font-semibold text-accent-foreground">{wishlist.count}</span>}
          </Link>
          <Link to="/bag" className="header-action relative" aria-label={`${t('bag')} (${count})`} title={t('bag')}>
            <ShoppingBag className="size-[18px]" />
            <span className="min-w-3 text-[11px] tabular-nums">{count}</span>
          </Link>
        </div>
      </div>
    </header>
    {menuOpen && <div id="niche-menu" className="fixed inset-x-0 top-[65px] z-40 h-[calc(100dvh-65px)] overflow-y-auto border-t border-border bg-[#f4f1ec] text-[#242321] shadow-2xl md:top-[82px] md:h-[calc(100dvh-82px)]">
      <div className="wrap grid min-h-full gap-10 py-8 md:grid-cols-[1.15fr_0.85fr] md:gap-16 md:py-12">
        <div>
          <div className="mb-8 flex items-center justify-between"><p className="text-[9px] uppercase tracking-[0.24em] text-[#746d64]">Niché / {de ? 'Entdecken' : 'Discover'}</p><span className="text-[9px] uppercase tracking-[0.2em] text-[#746d64]">01 — 05</span></div>
          <div className="flex flex-col">
            {[
              ['/shop', de ? 'Alle Stücke' : 'All pieces', '01'],
              ['/thrift', 'Thrift / One of one', '02'],
              ['/outfits', 'Outfits & styling', '03'],
              ['/stories', 'Journal', '04'],
              ['/help', de ? 'Hilfe & Kontakt' : 'Help & contact', '05'],
            ].map(([to, label, number]) => <Link key={to} to={to as '/shop' | '/thrift' | '/outfits' | '/stories' | '/help'} onClick={() => setMenuOpen(false)} className="group flex items-baseline justify-between border-b border-[#d8d1c8] py-3.5 font-serif text-[clamp(2rem,5vw,4.4rem)] leading-none transition-colors hover:text-[#8b7355] md:py-4"><span className="transition-transform duration-300 group-hover:translate-x-2">{label}</span><span className="font-sans text-[10px] tracking-widest text-[#8a8278]">{number} ↗</span></Link>)}
          </div>
          <div className="pt-8">
            <p className="mb-4 text-[9px] uppercase tracking-[0.22em] text-[#746d64]">{de ? 'Nach Bereich' : 'Shop by department'}</p>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
              {['Women', 'Men', 'Kids', 'Tops', 'Bottoms', 'Shoes', 'Accessories'].map((category) => <Link key={category} to="/shop" search={{ category }} onClick={() => setMenuOpen(false)} className="border-b border-[#d8d1c8] pb-2 text-[12px] transition-colors hover:border-[#8b7355] hover:text-[#8b7355]">{category} ↗</Link>)}
            </div>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-10 border-t border-[#d8d1c8] pt-8 md:border-l md:border-t-0 md:pl-12 md:pt-0">
          <div>
            <p className="mb-6 text-[9px] uppercase tracking-[0.22em] text-[#746d64]">{de ? 'Finde deinen Ausdruck' : 'A wardrobe without one dress code'}</p>
            <p className="max-w-md font-serif text-4xl leading-[1.02] md:text-[clamp(3rem,5vw,5.2rem)]">Not one look.<br/><span className="italic text-[#8b7355]">Your own point of view.</span></p>
            <p className="mt-6 max-w-sm text-[13px] leading-[1.8] text-[#746d64]">{de ? 'Von zeitlosen Basics bis zu besonderen Fundstücken. Entdecke, was zu dir passt.' : 'From old-school classics to streetwear, sport, statement pieces and unexpected finds. Dress in your own direction.'}</p>
          </div>
          <div className="grid grid-cols-2 gap-x-8 gap-y-4 border-t border-[#d8d1c8] pt-6 text-[12px]">
            <Link to="/wishlist" onClick={() => setMenuOpen(false)} className="hover:text-[#8b7355]">Saved pieces ↗</Link>
            <Link to="/bag" onClick={() => setMenuOpen(false)} className="hover:text-[#8b7355]">Your bag ↗</Link>
            <Link to={account.data ? '/account' : '/auth'} onClick={() => setMenuOpen(false)} className="hover:text-[#8b7355]">Your account ↗</Link>
            <Link to="/track" onClick={() => setMenuOpen(false)} className="hover:text-[#8b7355]">Track an order ↗</Link>
            <Link to="/original" onClick={() => setMenuOpen(false)} className="hover:text-[#8b7355]">Original Niché experience ↗</Link>
          </div>
          <p className="text-[9px] uppercase tracking-[0.2em] text-[#746d64]">Kumasi, Ghana · Delivered across Ghana</p>
        </div>
      </div>
    </div>}
    </>
  );
}

export function SiteFooter() {
  const { t, locale } = useI18n();
  const de = locale === 'de';
  const col = 'flex flex-col gap-3 text-sm text-primary-foreground/65 [&_a]:transition-colors [&_a:hover]:text-primary-foreground';
  return (
    <footer className="bg-primary text-primary-foreground print:hidden">
      <div className="wrap py-14 md:py-20">
        <div className="grid gap-12 border-b border-primary-foreground/15 pb-12 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <Brand inverse />
            <p className="mt-5 max-w-xs font-serif text-2xl leading-tight text-primary-foreground/90">{de ? 'Dein Stil beginnt mit einem guten Stück.' : 'Your style starts with one good piece.'}</p>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-primary-foreground/60">{t('foot_tag')}</p>
          </div>
          <div className={col}><p className="mb-1 text-xs uppercase tracking-[0.16em] text-primary-foreground">{t('foot_shop')}</p><Link to="/shop">{t('nav_shop')}</Link><Link to="/thrift">{t('nav_thrift')}</Link><Link to="/outfits">Outfits</Link><Link to="/stories">Journal</Link><Link to="/international">{t('abroad_link')}</Link></div>
          <div className={col}><p className="mb-1 text-xs uppercase tracking-[0.16em] text-primary-foreground">{t('foot_help')}</p><Link to="/track">{t('nav_track')}</Link><Link to="/help">{t('nav_help')}</Link><Link to="/contact">{t('contact_us')}</Link><Link to="/policies/$key" params={{ key: 'delivery' }}>{t('p_delivery')}</Link><Link to="/policies/$key" params={{ key: 'returns' }}>{t('p_returns')}</Link></div>
          <div className={col}><p className="mb-1 text-xs uppercase tracking-[0.16em] text-primary-foreground">{t('foot_company')}</p>{(['about', 'privacy', 'terms'] as const).map(key => <Link key={key} to="/policies/$key" params={{ key }}>{t(`p_${key}` as TKey)}</Link>)}</div>
        </div>
        <div className="flex flex-col gap-5 pt-7 text-xs text-primary-foreground/55 sm:flex-row sm:items-center sm:justify-between">
          <p>Ghana · GH₵ &nbsp;·&nbsp; {t('foot_pay')}</p>
          <LangSwitch className="text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground" />
        </div>
      </div>
    </footer>
  );
}

export function ProductCard({ p }: { p: Product }) {
  const { t, locale } = useI18n();
  const wishlist = useWishlist();
  const [broken, setBroken] = useState(false);
  const saved = wishlist.has(p.id);
  const tag = p.stock <= 0 ? t('tag_sold') : p.preorder ? t('tag_preorder') : p.kind !== 'thrift' && p.stock <= 2 ? t('tag_low') : null;
  const sub = p.kind === 'thrift' ? t('tag_thrift') : locale === 'de' ? 'Neu' : 'New';
  const name = productName(p, locale);

  return (
    <article className="product-card group relative min-w-0">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[10px] bg-secondary">
        <Link to="/product/$id" params={{ id: p.id }} className="block h-full w-full" aria-label={name}>
          {!broken && p.image_url ? <img src={p.image_url} alt={name} loading="lazy" onError={() => setBroken(true)} className={cn('product-card-image h-full w-full object-contain p-[10%] drop-shadow-[0_10px_12px_rgb(0_0_0/0.12)]', p.stock <= 0 && 'opacity-50')} /> : <div className="flex h-full items-center justify-center font-serif text-2xl text-muted-foreground">Niché</div>}
          <span className="absolute inset-x-3 bottom-3 hidden translate-y-2 rounded-full bg-background/95 py-2 text-center text-xs font-medium opacity-0 shadow-sm backdrop-blur transition-all group-hover:translate-y-0 group-hover:opacity-100 md:block">{locale === 'de' ? 'Stück ansehen' : 'View piece'}</span>
        </Link>
        {tag && <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-background/95 px-2.5 py-1 text-[10px] font-medium shadow-sm">{tag}</span>}
        <button type="button" onClick={() => { wishlist.toggle(p.id); if (!saved) recordProductInterest(p, 'save'); }} aria-pressed={saved} aria-label={saved ? `${locale === 'de' ? 'Entfernen' : 'Remove'} ${name}` : `${locale === 'de' ? 'Speichern' : 'Save'} ${name}`} className={cn('absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-background/95 shadow-sm transition-transform hover:scale-105', saved ? 'text-accent' : 'text-foreground')}><Heart className={cn('size-4', saved && 'fill-current')} /></button>
      </div>
      <Link to="/product/$id" params={{ id: p.id }} className="block pt-3">
        <div className="flex items-start justify-between gap-3 text-[14px]"><span className="font-medium leading-snug">{name}</span><Price current={Number(p.price_ghs)} original={p.compare_at_ghs === null ? null : Number(p.compare_at_ghs)} /></div>
        <p className="mt-1 text-[12px] text-muted-foreground">{sub}{p.color ? ` · ${p.color}` : ''}</p>
        {p.needs_review && <p className="mt-2 text-[11px] text-muted-foreground">{locale === 'de' ? 'Musterstück · Details noch nicht bestätigt' : 'Preview piece · details not yet confirmed'}</p>}
      </Link>
    </article>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  const { t } = useI18n();
  if (!products.length) return <p className="my-8 text-[17px] text-muted-foreground">{t('no_products')}</p>;
  return <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-[repeat(auto-fill,minmax(240px,1fr))] md:gap-x-6 md:gap-y-12">{products.map(product => <ProductCard key={product.id} p={product} />)}</div>;
}

export function GridSkeleton({ n = 4 }: { n?: number }) {
  return <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-4 md:gap-x-6" aria-busy="true">{Array.from({ length: n }).map((_, index) => <div key={index} className="aspect-[4/5] animate-pulse rounded-[10px] bg-secondary" />)}</div>;
}

export function LoadError({ onRetry }: { onRetry: () => void }) {
  const { t } = useI18n();
  return <div className="my-8"><p className="text-muted-foreground">{t('load_error')}</p><Button variant="link" onClick={onRetry} className="mt-3 px-0 text-sm underline">{t('retry')}</Button></div>;
}

export const btn = 'group inline-flex h-13 items-center justify-center rounded-full border border-primary bg-primary px-7 text-[14px] font-medium text-primary-foreground transition-all hover:gap-3 hover:opacity-90 disabled:opacity-45';
export const btnGhost = 'inline-flex h-13 items-center justify-center rounded-full border border-primary px-7 text-[14px] font-medium transition-colors hover:bg-secondary';
export const field = 'h-14 w-full rounded-[10px] border border-border bg-background px-[18px] text-[15px] outline-none focus:border-foreground';
export const textLink = 'inline-flex items-center gap-2 border-b border-foreground pb-0.5 text-[14px] font-medium';
export const arrow = <ArrowUpRight className="size-4" aria-hidden="true" />;
