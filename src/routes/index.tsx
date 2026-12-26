import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import hero from "@/assets/niche-hero.webp.asset.json";
import { useI18n } from "@/lib/i18n";
import { productName, productsQuery } from "@/lib/store";
import { btn, GridSkeleton, LoadError, ProductGrid, textLink } from "@/components/site";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => seo("Niché — Fashion, chosen with care", "New fashion picked with care, plus a Thrift corner of one-of-one finds. Delivered across Ghana; pay with Mobile Money or bank transfer."),
  component: Home,
});

function Home() {
  const { t, locale } = useI18n();
  const de = locale === "de";
  const q = useQuery(productsQuery);
  const all = q.data ?? [];
  const fresh = all.filter((p) => p.kind === "new").slice(0, 4);
  const thrift = all.filter((p) => p.kind === "thrift" && p.stock > 0).slice(0, 4);
  const pick = (c: string) => all.find((p) => p.category === c && p.stock > 0 && !p.preorder);
  const look = [pick("Tops"), pick("Bottoms"), pick("Shoes")].filter((p): p is NonNullable<typeof p> => !!p);
  const stories = all.filter((p) => p.story_en || p.story_de).slice(0, 3);
  const [lead, ...rest] = stories;
  return (
    <>
      <section className="relative isolate min-h-[560px] overflow-hidden bg-[#292724] pt-28 text-white md:min-h-[700px] md:pt-32">
        <div className="wrap relative z-10 grid min-h-[440px] items-end pb-12 md:min-h-[568px] md:grid-cols-[0.9fr_1.1fr] md:items-center md:pb-16">
          <div className="max-w-[480px]">
            <p className="eyebrow mb-5 !text-white/70">{t("hero_eyebrow")}</p>
            <h1 className="whitespace-pre-line font-serif text-[clamp(2.5rem,5.6vw,4.65rem)] font-normal leading-[1.02] tracking-[-0.04em]">{t("hero_title")}</h1>
            <p className="mt-5 max-w-[360px] text-[15px] leading-7 text-white/75">{t("hero_lead")}</p>
            <div className="mt-7 flex flex-wrap items-center gap-7">
              <Link to="/shop" className={btn}>{t("shop_now")}</Link>
              <Link to="/thrift" className={textLink}>{t("visit_thrift")}</Link>
            </div>
          </div>
          <div className="pointer-events-none absolute inset-0 -z-10 opacity-75 md:opacity-90">
            <img src={hero.url} alt="Niché campaign" className="h-full w-full object-cover object-[center_35%]" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/25 to-black/5" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/10" />
          </div>
        </div>
      </section>

      <section className="wrap pt-16 md:pt-24">
        <div className="flex items-end justify-between gap-4 border-b border-border pb-4">
          <div>
            <p className="eyebrow mb-2">{de ? "Sorgfältig ausgewählt" : "Considered selection"}</p>
            <h2 className="font-serif text-3xl font-normal tracking-[-0.025em] md:text-4xl">{t("new_in")}</h2>
          </div>
          <Link to="/shop" search={{ show: "new" }} className={textLink}>{t("view_all")}</Link>
        </div>
        {q.isPending ? <GridSkeleton /> : q.isError ? <LoadError onRetry={() => q.refetch()} /> : <ProductGrid products={fresh} />}
      </section>

      <section className="mt-20 bg-secondary py-14 md:mt-24 md:py-20">
        <div className="wrap grid items-center gap-10 md:grid-cols-2 md:gap-16">
          <div className="max-w-lg">
            <p className="eyebrow mb-4">{de ? "Outfit-Baukasten" : "Outfit builder"}</p>
            <h2 className="font-serif text-3xl font-normal leading-tight tracking-[-0.025em] md:text-4xl">{de ? "Für jeden Anlass angezogen." : "Dressed for any occasion."}</h2>
            <p className="mt-4 max-w-md text-[15px] leading-7 text-muted-foreground">{de ? "Wähle Anlass und Stil. Wir stellen den Look aus dem zusammen, was vorrätig ist." : "Pick the occasion and the style. We put the look together from what is in stock."}</p>
            <Link to="/outfits" className={btn + " mt-7"}>{de ? "Outfits zeigen" : "Show me outfits"}</Link>
          </div>
          {look.length > 0 && (
            <div className="grid grid-cols-3 gap-3 md:gap-4">
              {look.map((p) => (
                <Link key={p.id} to="/product/$id" params={{ id: p.id }} className="group">
                  <div className="aspect-[3/4] overflow-hidden bg-background"><img src={p.image_url} alt="" className="h-full w-full object-contain p-[12%] transition-transform duration-500 group-hover:scale-[1.025]" /></div>
                  <p className="mt-2 text-[13px]">{productName(p, locale)}</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {lead && (
        <section className="wrap pt-20 md:pt-24">
          <p className="eyebrow">{de ? "Das Niché-Journal" : "The Niché journal"}</p>
          <div className="mt-2 flex items-end justify-between border-b border-foreground pb-3">
            <h2 className="font-serif text-4xl font-normal tracking-[-0.025em] md:text-5xl">Journal</h2>
            <Link to="/stories" className={textLink}>{de ? "Alle Geschichten" : "All stories"}</Link>
          </div>
          <div className="mt-7 grid gap-7 md:grid-cols-2 md:gap-10">
            <Link to="/product/$id" params={{ id: lead.id }} className="group relative block aspect-[4/3] overflow-hidden bg-secondary">
              <img src={lead.image_url} alt="" className="h-full w-full object-contain p-[12%] transition-transform duration-500 group-hover:scale-[1.02]" />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary/75 to-transparent p-5 pt-14 font-serif text-2xl text-primary-foreground md:text-3xl">{productName(lead, locale)}</span>
            </Link>
            <div className="divide-y divide-border">
              {rest.map((p) => (
                <Link key={p.id} to="/product/$id" params={{ id: p.id }} className="flex items-center gap-5 py-4 first:pt-0">
                  <div className="aspect-[4/3] w-32 shrink-0 overflow-hidden bg-secondary md:w-36"><img src={p.image_url} alt="" className="h-full w-full object-contain p-[10%]" /></div>
                  <div><p className="eyebrow">{de ? "Geschichte" : "Story"}</p><p className="mt-1 font-serif text-xl md:text-2xl">{productName(p, locale)}</p></div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {thrift.length > 0 && (
        <section className="wrap pt-20 md:pt-24">
          <div className="flex items-end justify-between gap-4 border-b border-border pb-4">
            <div><p className="eyebrow mb-2">{de ? "Einzelstücke" : "One of one"}</p><h2 className="font-serif text-3xl font-normal tracking-[-0.025em] md:text-4xl">{t("thrift_band_title")}</h2><p className="mt-3 max-w-xl text-[15px] leading-7 text-muted-foreground">{t("thrift_band_text")}</p></div>
            <Link to="/thrift" className={textLink}>{t("view_all")}</Link>
          </div>
          <ProductGrid products={thrift} />
        </section>
      )}
    </>
  );
}
