import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";
import { useCart } from "@/lib/cart";
import { useWishlist } from "@/lib/wishlist";
import { recordProductInterest } from "@/lib/music-preference";
import { productDesc, productName, productQuery, productsQuery } from "@/lib/store";
import { btn, LoadError } from "@/components/site";
import { cn } from "@/lib/utils";
import { LookBuilder } from '@/components/look-builder';
import { Price } from '@/components/price';
import { Button } from '@/components/ui/button';
import { ShoppingBag, ArrowLeft, Heart } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

export const Route = createFileRoute("/product/$id")({
  head: () => ({
    meta: [
      { title: "Product — Niché" },
      { name: "description", content: "A piece from Niché, delivered across Ghana." },
      { property: "og:title", content: "Product — Niché" },
      { property: "og:description", content: "A piece from Niché, delivered across Ghana." },
      { property: "og:type", content: "product" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProductPage,
});

function ProductPage() {
  const { id } = Route.useParams();
  const { t, locale } = useI18n();
  const cart = useCart();
  const wishlist = useWishlist();
  const nav = useNavigate();
  const q = useQuery(productQuery(id));
  const collection = useQuery(productsQuery);
  const [size, setSize] = useState<string | null>(null);
  useEffect(() => { if (q.data) recordProductInterest(q.data, 'view'); }, [q.data]);

  if (q.isPending) return <section aria-busy="true" className="wrap grid gap-8 pt-8 md:grid-cols-[1.1fr_1fr] md:gap-16"><div className="aspect-[4/5] animate-pulse rounded-md bg-secondary" /><div className="h-80 animate-pulse rounded-md bg-secondary" /></section>;
  if (q.isError) return <section className="wrap pt-14"><LoadError onRetry={() => q.refetch()} /></section>;
  const p = q.data;
  if (!p) return (
    <section className="wrap max-w-[800px] pt-14"><h1 className="page-title">Niché</h1><p className="my-8 text-muted-foreground">{t("not_found")}</p><Link to="/shop" className={btn}>{t("back_shop")}</Link></section>
  );

  const name = productName(p, locale);
  const singleSize = p.sizes.length <= 1;
  const chosen = singleSize ? (p.sizes[0] ?? "") : size;
  const inBag = cart.lines.filter((l) => l.productId === p.id).reduce((n, l) => n + l.qty, 0);
  const soldOut = p.stock <= 0 || inBag >= p.stock;

  function add() {
    if (!p || chosen === null || soldOut) return;
    cart.add({ productId: p.id, size: chosen, qty: 1 });
    recordProductInterest(p, 'bag');
    toast.success(t("added"), { action: { label: t("bag"), onClick: () => nav({to:'/bag'}) } });
  }

  return (
    <><section className="wrap pb-10 pt-5 md:pb-16 md:pt-8">
      <Link to={p.kind === "thrift" ? "/thrift" : "/shop"} className="mb-5 inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground"><ArrowLeft className="size-3.5" aria-hidden="true" />{p.kind === "thrift" ? t("nav_thrift") : t("nav_shop")}</Link>
      <div className="grid items-start gap-7 md:grid-cols-[1.1fr_1fr] md:gap-16 lg:gap-24">
      <div className="aspect-[4/5] overflow-hidden bg-secondary">
        <img src={p.image_url} alt={name} className="h-full w-full object-contain p-[7%] transition-transform duration-700 hover:scale-[1.025]" fetchPriority="high" />
      </div>
      <div className="min-w-0 md:pt-2">
        <p className="text-xs text-muted-foreground">{p.kind === 'thrift' ? t('tag_thrift') : locale === 'de' ? 'Neu' : 'New'}{p.preorder && <> · {t('tag_preorder')}</>}</p>
        <h1 className="mt-3 break-words font-serif text-4xl font-normal leading-[0.98] tracking-[-0.035em] md:text-5xl lg:text-6xl">{name}</h1>
        <div className="mt-3 flex items-center justify-between gap-4"><div className="text-xl md:text-2xl"><Price current={Number(p.price_ghs)} original={p.compare_at_ghs===null?null:Number(p.compare_at_ghs)}/></div><Button type="button" variant="outline" size="icon" className={cn('rounded-full', wishlist.has(p.id) && 'border-accent text-accent')} onClick={() => { const saving = !wishlist.has(p.id); wishlist.toggle(p.id); if (saving) recordProductInterest(p, 'save'); }} aria-pressed={wishlist.has(p.id)} aria-label={wishlist.has(p.id) ? (locale === 'de' ? 'Aus gespeicherten Stücken entfernen' : 'Remove from saved pieces') : (locale === 'de' ? 'Stück speichern' : 'Save piece')}><Heart className={cn('size-4', wishlist.has(p.id) && 'fill-current')} /></Button></div>
        {p.needs_review&&<p className="mt-3 text-xs text-muted-foreground">{locale==='de'?'Musterstück · Preis und Details noch nicht bestätigt':'Preview piece · price and details not yet confirmed'}</p>}
        {productDesc(p, locale) && <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{productDesc(p, locale)}</p>}

        {!singleSize && (
          <>
            <p className="mb-3 mt-7 text-sm font-medium">{t("size")}</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label={t('choose_size')}>
              {p.sizes.map((s) => (
                <Button key={s} variant="outline" type="button" onClick={() => setSize(s)} aria-pressed={size === s}
                  className={cn("h-11 min-w-11 rounded-sm border px-3", size === s ? "border-primary bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground" : "border-border")}>{s}</Button>
              ))}
            </div>
          </>
        )}
        {singleSize && p.sizes[0] && <p className="mt-8 text-sm"><span className="font-medium">{t("size")}:</span> {p.sizes[0]}</p>}
        {p.measurements && <p className="mt-3 break-words text-xs leading-relaxed text-muted-foreground"><span className="font-medium">{t('measurements')}:</span> {p.measurements}</p>}

        <Button type="button" className="mt-6 h-12 w-full gap-3 rounded-sm text-sm" disabled={soldOut || chosen === null} onClick={add}>
          <ShoppingBag className="size-4" aria-hidden="true" />
          {soldOut ? t("sold_out") : chosen === null ? t("choose_size") : t("add_to_bag")}
        </Button>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          {p.preorder ? t("preorder_note") : p.kind === "thrift" ? t("thrift_note") : t("delivery_note")}
        </p>

        <Accordion type="multiple" className="mt-8 border-t border-border">
          <AccordionItem value="details">
            <AccordionTrigger>{locale === 'de' ? 'Details & Pflege' : 'Details & care'}</AccordionTrigger>
            <AccordionContent>
        <dl className="divide-y divide-border text-sm">
          {p.color && <Row k={t("colour")} v={p.color} />}
          {p.kind === "thrift" && <Row k={t("grade")} v={p.grade} />}
          {p.condition_notes && <Row k={t("notes")} v={p.condition_notes} />}
          {p.preorder && p.arrives && <Row k={t("tag_preorder")} v={p.arrives} />}
        </dl>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{locale === 'de' ? 'Fragen zu Material oder Pflege?' : 'Questions about fabric or care?'} <Link to="/contact" className="underline underline-offset-4">{t('contact_us')}</Link></p>
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="delivery">
            <AccordionTrigger>{locale === 'de' ? 'Lieferung & Rückgabe' : 'Delivery & returns'}</AccordionTrigger>
            <AccordionContent className="space-y-4 text-muted-foreground">
              <p className="leading-relaxed">{p.preorder ? t('preorder_note') : t('delivery_note')}</p>
              <div className="flex flex-wrap gap-x-5 gap-y-3">
                <Link to="/policies/$key" params={{ key: 'delivery' }} className="underline underline-offset-4">{t('p_delivery')}</Link>
                <Link to="/policies/$key" params={{ key: 'returns' }} className="underline underline-offset-4">{t('p_returns')}</Link>
              </div>
              <Link to="/international" className="inline-block underline underline-offset-4">{t('abroad_link')}</Link>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
        {(p.story_en||p.story_de)&&<div className="mt-7"><h2 className="font-serif text-2xl tracking-normal">{locale==='de'?'Die Geschichte':'The story'}</h2><p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{locale==='de'?(p.story_de||p.story_en):p.story_en}</p></div>}
      </div>
      </div>
    </section>
    {!p.preorder&&p.stock>0&&collection.data&&<section className="border-t border-border"><div className="wrap py-10 md:py-14"><h2 className="mb-7 text-3xl tracking-normal">{locale==='de'?'Dazu passt':'Wear it with'}</h2><LookBuilder products={collection.data} anchor={p}/></div></section>}</>
  );
}
function Row({ k, v }: { k: string; v: string }) {
  return <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-4 py-3"><dt className="text-muted-foreground">{k}</dt><dd className="break-words text-right">{v}</dd></div>;
}
