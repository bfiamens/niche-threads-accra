import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import hero from '@/assets/niche-hero.webp.asset.json';
import { useI18n, type TKey } from '@/lib/i18n';
import { CATEGORIES, productName, productsQuery } from '@/lib/store';
import { arrow, btn, GridSkeleton, LoadError, ProductGrid, textLink } from '@/components/site';
import { seo } from '@/lib/seo';

export const Route = createFileRoute('/')({
  head: () => seo('Niché — Fashion, chosen with care', 'New fashion picked with care, plus a Thrift corner of one-of-one finds. Delivered across Ghana; pay with Mobile Money or bank transfer.'),
  component: Home,
});

function Home() {
  const { t, locale } = useI18n();
  const de = locale === 'de';
  const q = useQuery(productsQuery);
  const all = q.data ?? [];
  const fresh = all.filter(product => product.kind === 'new').slice(0, 4);
  const thrift = all.filter(product => product.kind === 'thrift' && product.stock > 0).slice(0, 4);
  const pick = (category: string) => all.find(product => product.category === category && product.stock > 0 && !product.preorder);
  const look = [pick('Tops'), pick('Bottoms'), pick('Shoes')].filter((product): product is NonNullable<typeof product> => !!product);
  const stories = all.filter(product => product.story_en || product.story_de).slice(0, 3);
  const [lead, ...rest] = stories;

  return (
    <>
      <section className="wrap pb-8 pt-5 md:pb-12 md:pt-8">
        <div className="relative grid overflow-hidden bg-[#eae5de] text-[#242321] lg:min-h-[690px] lg:grid-cols-[0.82fr_1.18fr]">
          <div className="relative z-10 flex min-h-[480px] flex-col justify-between px-5 py-7 sm:px-8 md:min-h-[600px] md:px-12 md:py-10">
            <div className="flex items-center justify-between gap-4">
              <p className="text-[9px] uppercase tracking-[0.24em]">Niché / Independent fashion</p>
              <p className="text-[9px] uppercase tracking-[0.18em] text-[#6f6961]">Kumasi · Ghana</p>
            </div>
            <div className="py-14 lg:py-20">
              <p className="mb-6 flex items-center gap-3 text-[10px] uppercase tracking-[0.22em] text-[#6f6961]"><span className="h-px w-8 bg-[#51453c]" />The Niché selection</p>
              <h1 className="max-w-[560px] font-serif text-[64px] font-normal leading-[0.86] tracking-[-0.055em] sm:text-7xl md:text-[88px] xl:text-[104px]">
                Dress like<br /><span className="italic text-[#51453c]">yourself.</span>
              </h1>
              <p className="mt-7 max-w-[330px] text-[14px] leading-[1.8] text-[#625c55]">New expressions, considered essentials and one-of-one discoveries. Find the pieces that feel like you.</p>
              <div className="mt-9 flex flex-wrap items-center gap-5">
                <Link to="/shop" className="inline-flex h-12 items-center gap-5 bg-[#242321] px-6 text-[11px] uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#51453c]">Discover the edit <ArrowUpRight className="size-4" /></Link>
                <Link to="/thrift" className="border-b border-[#51453c] pb-1 text-[11px] uppercase tracking-[0.14em]">One of one ↗</Link>
              </div>
            </div>
            <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.2em] text-[#6f6961]">
              <span>New pieces · Individual finds</span><span>01 / Niché</span>
            </div>
          </div>
          <Link to="/shop" aria-label="Explore the Niché collection" className="editorial-frame group relative block min-h-[440px] overflow-hidden bg-[#d4c5b0] lg:min-h-[690px]">
            <img src={hero.url} alt="Niché fashion selection" fetchPriority="high" className="editorial-image absolute inset-0 h-full w-full object-cover object-[center_20%]" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/55 to-transparent p-6 pt-28 text-white md:p-9 md:pt-36">
              <p className="max-w-[220px] font-serif text-2xl italic leading-tight md:text-3xl">A different point of view on getting dressed.</p>
              <span className="grid size-12 shrink-0 place-items-center rounded-full border border-white/70 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"><ArrowUpRight className="size-5" /></span>
            </div>
          </Link>
        </div>
      </section>

      <div className="wrap flex justify-end pb-5"><Link to="/original" className="inline-flex items-center gap-2 border-b border-foreground/50 pb-1 text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-foreground">Explore the original Niché <ArrowUpRight className="size-3" /></Link></div>
      <section className="wrap grid grid-cols-2 border-y border-border md:grid-cols-4">
        {[
          { name: 'Women', note: 'A considered edit', to: '/shop' as const },
          { name: 'Men', note: 'The everyday and beyond', to: '/shop' as const },
          { name: 'Kids', note: 'Small pieces, big character', to: '/shop' as const },
          { name: 'Thrift', note: 'One of one', to: '/thrift' as const },
        ].map((item, index) => <Link key={item.name} to={item.to} className="group flex min-h-[112px] flex-col justify-between border-b border-r border-border px-4 py-4 transition-colors hover:bg-secondary/60 sm:min-h-[132px] sm:px-6 sm:py-5 md:border-b-0 md:last:border-r-0">
          <span className="text-[9px] tracking-[0.18em] text-muted-foreground">0{index + 1} / DISCOVER</span>
          <span><span className="font-serif text-2xl sm:text-3xl">{item.name}</span><span className="mt-1 block text-[10px] text-muted-foreground">{item.note}</span></span>
        </Link>)}
      </section>
      <div className="overflow-hidden border-y border-border py-3">
        <div className="wrap flex items-center justify-between gap-5 whitespace-nowrap text-[9px] font-medium uppercase tracking-[0.24em] text-muted-foreground md:text-[10px]">
          <span>{de ? 'Neue Mode' : 'New fashion'}</span><span className="text-accent">✦</span><span>{de ? 'Einzigartige Funde' : 'One-of-one finds'}</span><span className="hidden text-accent sm:inline">✦</span><span className="hidden sm:inline">{de ? 'Persönlich gestylt' : 'Personally styled'}</span><span className="hidden text-accent md:inline">✦</span><span className="hidden md:inline">GH₵ · Ghana</span>
        </div>
      </div>

      <section className="wrap grid gap-8 py-16 md:grid-cols-[0.8fr_1.2fr] md:items-center md:py-24">
        <div>
          <p className="eyebrow mb-4">Niché / A point of view</p>
          <h2 className="max-w-md font-serif text-4xl font-normal leading-[0.98] tracking-[-0.035em] md:text-6xl">More than<br /><span className="italic text-accent">what you wear.</span></h2>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground">{de ? 'Von zurückhaltend bis ausdrucksstark — gute Kleidung folgt keinem einzigen Dresscode.' : 'From understated to expressive, good style never belongs to just one dress code.'}</p>
        </div>
        <div className="grid grid-cols-2 border-y border-border sm:grid-cols-3">
          {[
            ['01', 'The classics', 'font-serif'],
            ['02', 'Off-duty', 'font-sans'],
            ['03', 'After hours', 'font-serif italic'],
            ['04', 'Sport & leisure', 'font-sans'],
            ['05', 'The unexpected', 'font-serif italic'],
            ['06', 'One of one', 'font-sans'],
          ].map(([number, label, type]) => <div key={number} className="group flex min-h-[92px] flex-col justify-between border-b border-r border-border p-4 transition-colors hover:bg-secondary/70 sm:min-h-[112px] md:p-5">
            <span className="text-[9px] tracking-[0.18em] text-muted-foreground">{number}</span>
            <span className={cn(type, 'text-xl transition-transform duration-300 group-hover:translate-x-1 md:text-2xl')}>{label}</span>
          </div>)}
        </div>
      </section>

      <section className="wrap grid grid-cols-2 gap-3 pt-8 md:grid-cols-4">
        {CATEGORIES.map((category, index) => (
          <Link key={category} to="/shop" search={{ category }} className="group flex items-center justify-between border-b border-border py-4 text-sm transition-colors hover:border-accent md:px-3">
            <span><span className="mr-3 text-[10px] text-muted-foreground">0{index + 1}</span>{t(category as TKey)}</span><ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
          </Link>
        ))}
      </section>

      <section id="new-in" className="wrap scroll-mt-28 pt-20 md:pt-28">
        <div className="flex items-end justify-between gap-4 border-b border-border pb-5">
          <div><p className="eyebrow mb-3">{de ? 'Die aktuelle Auswahl' : 'The current edit'}</p><h2 className="font-serif text-4xl font-normal md:text-6xl">{t('new_in')}<span className="italic text-accent">.</span></h2></div>
          <Link to="/shop" search={{ show: 'new' }} className={textLink}>{t('view_all')}{arrow}</Link>
        </div>
        {q.isPending ? <GridSkeleton /> : q.isError ? <LoadError onRetry={() => q.refetch()} /> : <ProductGrid products={fresh} />}
      </section>

      <section className="mt-24 bg-primary py-16 text-primary-foreground md:mt-32 md:py-24">
        <div className="wrap grid items-center gap-12 md:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="eyebrow !text-primary-foreground/55">Niché atelier · 002</p>
            <h2 className="mt-5 max-w-xl font-serif text-5xl font-normal leading-[0.98] md:text-7xl">{de ? <>Ein Anlass.<br /><span className="italic text-accent">Ein ganzer Look.</span></> : <>One occasion.<br /><span className="italic text-accent">One whole look.</span></>}</h2>
            <p className="mt-6 max-w-md leading-relaxed text-primary-foreground/65">{de ? 'Wähle Anlass und Stil. Wir stellen deinen Look aus vorrätigen Stücken zusammen—ohne Rätselraten.' : 'Pick the occasion and the style. We build your look from pieces in stock—no guesswork.'}</p>
            <Link to="/outfits" className="mt-8 inline-flex h-13 items-center gap-3 rounded-full bg-primary-foreground px-7 text-sm font-medium text-primary transition-transform hover:translate-x-1">{de ? 'Outfit finden' : 'Find your outfit'}<ArrowRight className="size-4" /></Link>
          </div>
          {look.length > 0 && <div className="relative grid grid-cols-3 items-end gap-2 md:gap-4">
            {look.map((product, index) => <Link key={product.id} to="/product/$id" params={{ id: product.id }} className="group" style={{ transform: `translateY(${index === 1 ? '-24px' : index === 2 ? '18px' : '0'})` }}>
              <div className="aspect-[3/4] overflow-hidden rounded-none bg-secondary"><img src={product.image_url} alt={productName(product, locale)} className="h-full w-full object-contain p-[9%] transition-transform duration-700 group-hover:scale-105" /></div>
              <p className="mt-3 text-[11px] text-primary-foreground/70 md:text-xs">{productName(product, locale)}</p>
            </Link>)}
          </div>}
        </div>
      </section>

      {lead && <section className="wrap pt-20 md:pt-28">
        <div className="flex items-end justify-between border-b border-border pb-5"><div><p className="eyebrow mb-3">{de ? 'Notizen aus dem Atelier' : 'Notes from the atelier'}</p><h2 className="font-serif text-5xl font-normal md:text-6xl">Journal<span className="italic text-accent">.</span></h2></div><Link to="/stories" className={textLink}>{de ? 'Alle Geschichten' : 'All stories'}{arrow}</Link></div>
        <div className="mt-8 grid gap-8 md:grid-cols-[1.2fr_0.8fr]">
          <Link to="/product/$id" params={{ id: lead.id }} className="editorial-frame group relative block aspect-[4/3] overflow-hidden rounded-none bg-secondary">
            <img src={lead.image_url} alt={productName(lead, locale)} className="editorial-image h-full w-full object-contain p-[9%]" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary/80 to-transparent p-6 pt-20 text-primary-foreground"><p className="eyebrow !text-primary-foreground/65">Story · 001</p><p className="mt-2 font-serif text-3xl md:text-4xl">{productName(lead, locale)}</p></div>
          </Link>
          <div className="divide-y divide-border border-t border-border">
            {rest.map((product, index) => <Link key={product.id} to="/product/$id" params={{ id: product.id }} className="group flex items-center gap-5 py-5">
              <div className="aspect-[4/3] w-32 shrink-0 overflow-hidden bg-secondary md:w-40"><img src={product.image_url} alt="" className="h-full w-full object-contain p-[9%] transition-transform duration-500 group-hover:scale-105" /></div>
              <div><p className="eyebrow">Story · 00{index + 2}</p><p className="mt-2 font-serif text-2xl leading-tight md:text-3xl">{productName(product, locale)}</p><ArrowUpRight className="mt-3 size-4 text-accent" /></div>
            </Link>)}
          </div>
        </div>
      </section>}

      {thrift.length > 0 && <section className="wrap pt-20 md:pt-28">
        <div className="grid gap-5 border-b border-border pb-6 md:grid-cols-[1fr_1fr_auto] md:items-end">
          <div><p className="eyebrow mb-3">Niché pre-loved · 003</p><h2 className="font-serif text-4xl font-normal md:text-6xl">{t('thrift_band_title')}<span className="italic text-accent">.</span></h2></div>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">{t('thrift_band_text')}</p>
          <Link to="/thrift" className={textLink}>{t('view_all')}{arrow}</Link>
        </div>
        <ProductGrid products={thrift} />
      </section>}

      <section className="wrap py-20 md:py-28">
        <div className="grid gap-0 border-y border-border md:grid-cols-3 md:divide-x md:divide-border">
          {[[t('why_1_t'), t('why_1')], [t('why_2_t'), t('why_2')], [t('why_3_t'), t('why_3')]].map(([title, text], index) => <div key={title} className="bg-background py-7 md:px-7 md:py-9"><p className="font-serif text-2xl italic text-accent">0{index + 1}</p><h3 className="mt-5 font-medium">{title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p></div>)}
        </div>
      </section>
    </>
  );
}
