import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import hero from "@/assets/niche-hero.webp.asset.json";
import { useI18n } from "@/lib/i18n";
import { productName, productsQuery } from "@/lib/store";
import { btn, GridSkeleton, LoadError, ProductGrid, textLink } from "@/components/site";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => seo("Niché — Fashion, chosen with care", "A considered edit of new fashion and one-of-one finds. Discover the world of Niché."),
  component: Home,
});

function Home() {
  const { t, locale } = useI18n();
  const de = locale === "de";
  const q = useQuery(productsQuery);
  const all = q.data ?? [];
  const fresh = all.filter((p) => p.kind === "new" && p.stock > 0).slice(0, 4);
  const thrift = all.filter((p) => p.kind === "thrift" && p.stock > 0).slice(0, 4);
  const stories = all.filter((p) => p.story_en || p.story_de).slice(0, 3);
  const [lead, ...rest] = stories;

  return (
    <>
      <section className="niche-home-hero">
        <img className="niche-home-hero__image" src={hero.url} alt="Niché campaign" fetchPriority="high" />
        <div className="niche-home-hero__shade" />
        <div className="niche-home-hero__content">
          <p className="niche-kicker">{de ? "Die neue Auswahl · Kumasi, Ghana" : "The new selection · Kumasi, Ghana"}</p>
          <h1>{de ? <>Weniger.<br />Besser gewählt.</> : <>A considered<br /><em>way to dress.</em></>}</h1>
          <p className="niche-home-hero__intro">{de ? "Ausgewählte neue Stücke und besondere Einzelstücke. Mit Sorgfalt gefunden." : "New pieces, chosen with a careful eye. One-of-one finds, kept in the mix."}</p>
          <div className="niche-home-hero__actions">
            <Link to="/shop" className="niche-button">{de ? "Kollektion entdecken" : "Explore the collection"} <span aria-hidden="true">↗</span></Link>
            <Link to="/thrift" className="niche-text-link">{de ? "Das Thrift-Archiv" : "The Thrift Archive"}</Link>
          </div>
          <span className="niche-home-hero__index">N° 001 — 2026</span>
        </div>
        <div className="niche-home-hero__caption"><span>NICHÉ / ACCRA—KUMASI</span><span>{de ? "Mit Sorgfalt ausgewählt" : "Selected with care"}</span></div>
      </section>

      <section className="niche-intro-strip">
        <span>{de ? "GUT AUSGEWÄHLT. LÄNGER GETRAGEN." : "GOOD THINGS, CHOSEN WELL."}</span>
        <p>{de ? "Neue Mode und Einzelstücke — ein kuratierter Kleiderschrank." : "New fashion and one-of-one finds — a wardrobe with a point of view."}</p>
        <span>GHANA · GHS</span>
      </section>

      <section className="wrap niche-section niche-new-in">
        <div className="niche-section-heading">
          <div><p className="niche-kicker">{de ? "Die aktuelle Auswahl" : "The current selection"}</p><h2>{de ? "Neu im Sortiment" : "Just arrived."}</h2></div>
          <Link to="/shop" search={{ show: "new" }} className="niche-text-link">{de ? "Alles ansehen" : "View the edit"} <span aria-hidden="true">↗</span></Link>
        </div>
        {q.isPending ? <GridSkeleton /> : q.isError ? <LoadError onRetry={() => q.refetch()} /> : <ProductGrid products={fresh} />}
      </section>

      <section className="niche-thrift-feature">
        <div className="niche-thrift-feature__copy">
          <p className="niche-kicker">{de ? "Einzelstücke. Keine Wiederholungen." : "One of one. Never twice."}</p>
          <h2>{de ? <>Das Thrift<br /><em>Archiv.</em></> : <>The Thrift<br /><em>Archive.</em></>}</h2>
          <p>{de ? "Besondere Fundstücke mit eigenem Charakter. Jedes Stück nur einmal verfügbar." : "Distinctive pieces with a past and a point of view. Each find exists once, then it is gone."}</p>
          <Link to="/thrift" className="niche-button niche-button--light">{de ? "Archiv entdecken" : "Explore the archive"} <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="niche-thrift-feature__products">
          {thrift.slice(0, 2).map((p, i) => (
            <Link key={p.id} to="/product/$id" params={{ id: p.id }} className="niche-thrift-tile">
              <div className="niche-thrift-tile__image"><img src={p.image_url} alt={productName(p, locale)} loading="lazy" /></div>
              <div><span>0{i + 1} / {de ? "ARCHIV" : "ARCHIVE"}</span><strong>{productName(p, locale)}</strong></div>
            </Link>
          ))}
        </div>
      </section>

      {lead && (
        <section className="wrap niche-section niche-journal">
          <div className="niche-section-heading">
            <div><p className="niche-kicker">NICHÉ / NOTES</p><h2>{de ? "Das Journal" : "The journal."}</h2></div>
            <Link to="/stories" className="niche-text-link">{de ? "Alle Geschichten" : "Read the journal"} <span aria-hidden="true">↗</span></Link>
          </div>
          <div className="niche-journal-grid">
            <Link to="/product/$id" params={{ id: lead.id }} className="niche-journal-lead">
              <div className="niche-journal-lead__image"><img src={lead.image_url} alt={productName(lead, locale)} loading="lazy" /></div>
              <span>{de ? "Ausgewähltes Stück" : "A closer look"} ↗</span>
              <h3>{productName(lead, locale)}</h3>
            </Link>
            <div className="niche-journal-list">
              {rest.map((p, i) => (
                <Link key={p.id} to="/product/$id" params={{ id: p.id }}><span>0{i + 2}</span><div><small>{de ? "DIE AUSWAHL" : "THE SELECTION"}</small><strong>{productName(p, locale)}</strong></div><span aria-hidden="true">↗</span></Link>
              ))}
            </div>
          </div>
        </section>
      )}
      <section className="niche-closing">
        <p className="niche-kicker">NICHÉ — GHANA</p>
        <h2>{de ? <>Weniger suchen.<br /><em>Besser finden.</em></> : <>Find your own<br /><em>kind of good.</em></>}</h2>
        <Link to="/shop" className="niche-button">{de ? "Jetzt entdecken" : "Discover Niché"} <span aria-hidden="true">↗</span></Link>
      </section>
    </>
  );
}
