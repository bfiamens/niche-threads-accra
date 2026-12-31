import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useI18n, type TKey } from "@/lib/i18n";
import { CATEGORIES, productsQuery } from "@/lib/store";
import { GridSkeleton, LoadError, ProductGrid } from "@/components/site";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type SortMode = "featured" | "price-low" | "price-high" | "name";

export function Catalog({ to, kind, category, show, title, lead, extra }: {
  to: "/shop" | "/thrift"; kind: "new" | "thrift" | "all"; category?: string | undefined; show?: string | undefined;
  title: string; lead: string; extra?: ReactNode;
}) {
  const { t, locale } = useI18n();
  const [sort, setSort] = useState<SortMode>("featured");
  const q = useQuery(productsQuery);
  const list = (q.data ?? []).filter((p) =>
    (kind === "all" || p.kind === kind) && (!category || p.category === category));
  const sorted = [...list].sort((a, b) => {
    if (sort === "price-low") return Number(a.price_ghs) - Number(b.price_ghs);
    if (sort === "price-high") return Number(b.price_ghs) - Number(a.price_ghs);
    if (sort === "name") return (locale === "de" ? (a.name_de || a.name_en) : a.name_en).localeCompare(locale === "de" ? (b.name_de || b.name_en) : b.name_en);
    return 0;
  });
  const tab = (active: boolean) => cn("whitespace-nowrap border-b pb-2 transition-colors", active ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground");
  return (
    <section className="wrap niche-catalog pt-14 md:pt-20">
      <div className="max-w-[680px]">
        <p className="eyebrow mb-3">{to === "/thrift" ? (locale === "de" ? "Einzelstücke" : "One of one") : (locale === "de" ? "Die Auswahl" : "The collection")}</p>
        <h1 className="page-title">{title}</h1>
        <p className="mt-4 max-w-[560px] text-[15px] leading-7 text-muted-foreground">{lead}</p>
        {extra}
      </div>
      <div className="mt-10 flex gap-7 overflow-x-auto border-b border-border/70 text-[13px] tracking-[0.025em]">
        {to === "/shop" && ([["all", "all"], ["new", "filter_new"], ["thrift", "filter_thrift"]] as const).map(([v, k]) => (
          <Link key={v} to="/shop" search={{ ...(category ? { category } : {}), ...(v === "all" ? {} : { show: v }) }} className={tab((show ?? "all") === v && (v !== "all" || !category))}>{v === "all" ? t("all") : t(k)}</Link>
        ))}
        {to !== "/shop" && <Link to={to} className={tab(!category)}>{t("all")}</Link>}
        {CATEGORIES.map((c) => (
          <Link key={c} to={to} search={{ category: c, ...(show ? { show } : {}) }} className={tab(category === c)}>{t(c as TKey)}</Link>
        ))}
      </div>
      {q.isPending ? <GridSkeleton n={8} /> : q.isError ? <LoadError onRetry={() => q.refetch()} /> : (
        <>
          <div className="flex items-center justify-between gap-4 border-b border-border/60 py-4">
            <p className="text-xs text-muted-foreground">{list.length} {locale === "de" ? (list.length === 1 ? "Stück" : "Stücke") : (list.length === 1 ? "piece" : "pieces")}</p>
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>{locale === "de" ? "Sortieren" : "Sort"}</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as SortMode)} className="max-w-[150px] bg-transparent py-1 text-xs text-foreground outline-none focus-visible:ring-1 focus-visible:ring-ring">
                <option value="featured">{locale === "de" ? "Ausgewählt" : "Featured"}</option>
                <option value="price-low">{locale === "de" ? "Preis: aufsteigend" : "Price: low to high"}</option>
                <option value="price-high">{locale === "de" ? "Preis: absteigend" : "Price: high to low"}</option>
                <option value="name">{locale === "de" ? "Name" : "Name"}</option>
              </select>
            </label>
          </div>
          {sorted.length ? <ProductGrid products={sorted} /> : (
            <div className="py-20 text-center">
              <p className="font-serif text-2xl">{locale === "de" ? "Noch keine Stücke hier." : "No pieces here just yet."}</p>
              <p className="mt-2 text-sm text-muted-foreground">{locale === "de" ? "Schau dir die gesamte Auswahl an." : "Explore the full collection instead."}</p>
              <Link to={to} className="mt-5 inline-block border-b border-foreground pb-1 text-sm">{locale === "de" ? "Alle Stücke ansehen" : "View all pieces"}</Link>
            </div>
          )}
        </>
      )}
    </section>
  );
}
