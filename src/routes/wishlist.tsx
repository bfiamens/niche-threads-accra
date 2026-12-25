import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { Heart } from 'lucide-react';
import { ProductGrid, btnGhost, LoadError } from '@/components/site';
import { useWishlist } from '@/lib/wishlist';
import { useI18n } from '@/lib/i18n';
import { productsQuery } from '@/lib/store';
import { seo } from '@/lib/seo';

export const Route = createFileRoute('/wishlist')({
  head: () => seo('Saved pieces — Niché', 'Your saved Niché fashion pieces, ready when you are.'),
  component: WishlistPage,
});

function WishlistPage() {
  const { locale } = useI18n();
  const de = locale === 'de';
  const { ids, ready } = useWishlist();
  const products = useQuery(productsQuery);
  const saved = (products.data ?? []).filter(product => ids.includes(product.id));

  return (
    <section className="wrap pb-16 pt-12 md:pt-20">
      <p className="eyebrow">{de ? 'Deine Auswahl' : 'Your edit'}</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-7">
        <h1 className="page-title font-serif font-normal">{de ? 'Gespeicherte Stücke' : 'Saved pieces'}</h1>
        <p className="text-sm text-muted-foreground">{ready ? `${ids.length} ${de ? 'gespeichert' : 'saved'}` : ''}</p>
      </div>
      {!ready || products.isPending ? (
        <p className="mt-8 text-muted-foreground">{de ? 'Lädt…' : 'Loading…'}</p>
      ) : products.isError ? (
        <div className="mt-8"><LoadError onRetry={() => products.refetch()} /></div>
      ) : saved.length ? (
        <ProductGrid products={saved} />
      ) : (
        <div className="grid min-h-[340px] place-items-center rounded-xl bg-secondary/70 px-6 py-14 text-center">
          <div>
            <Heart className="mx-auto size-7 stroke-[1.3] text-accent" />
            <h2 className="mt-5 font-serif text-3xl">{de ? 'Bewahre auf, was dir gefällt.' : 'Keep what catches your eye.'}</h2>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">{de ? 'Tippe bei einem Stück auf das Herz. Deine Auswahl bleibt auf diesem Gerät gespeichert.' : 'Tap the heart on any piece. Your edit stays saved on this device.'}</p>
            <Link to="/shop" className={`${btnGhost} mt-7`}>{de ? 'Kollektion entdecken' : 'Explore the collection'}</Link>
          </div>
        </div>
      )}
    </section>
  );
}
