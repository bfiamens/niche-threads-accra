import { createFileRoute, Link } from '@tanstack/react-router';
import hero from '@/assets/niche-hero.webp.asset.json';
import { ArrowUpRight } from 'lucide-react';
import { seo } from '@/lib/seo';

export const Route = createFileRoute('/original')({
  head: () => seo('The Original Niché — A different side of the edit', 'Explore the original monochrome Niché experience.'),
  component: OriginalNiche,
});

function OriginalNiche() {
  return <main className="bg-white text-[#111]">
    <div className="bg-black px-4 py-2 text-center text-[9px] uppercase tracking-[0.2em] text-white">Hand-delivered in KNUST · Shipped worldwide</div>
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
      <div className="flex items-center justify-between border-b border-[#e6e6e3] py-5">
        <Link to="/" className="text-[10px] uppercase tracking-[0.18em] hover:opacity-60">← Back to the new Niché</Link>
        <Link to="/" className="font-serif text-4xl tracking-[-0.05em]">Niché</Link>
        <Link to="/bag" className="text-[11px] hover:underline">Bag ↗</Link>
      </div>
      <nav className="flex flex-wrap justify-center gap-x-8 gap-y-3 border-b border-[#e6e6e3] py-4 text-[11px] uppercase tracking-[0.14em]">
        {['Women','Men','Kids','Thrift','Outfits','Club'].map(label => <Link key={label} to={label==='Thrift'?'/thrift':label==='Outfits'?'/outfits':label==='Club'?'/club':'/shop'}>{label}</Link>)}
      </nav>
      <section className="grid min-h-[650px] items-center gap-8 py-12 md:grid-cols-2 md:gap-16 md:py-16">
        <div className="order-2 md:order-1">
          <p className="mb-5 text-[10px] uppercase tracking-[0.24em] text-[#666]">New season · Niché</p>
          <h1 className="max-w-[600px] font-serif text-[clamp(4rem,8vw,7.5rem)] leading-[0.86] tracking-[-0.055em]">Pieces that<br/><em>feel like you.</em></h1>
          <p className="mt-7 max-w-md text-[14px] leading-[1.9] text-[#5c5c5a]">Thrift and new, chosen with care. Every thrift piece exists once.</p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link to="/shop" className="inline-flex h-14 items-center gap-4 bg-black px-7 text-[11px] uppercase tracking-[0.15em] text-white">Shop new in <ArrowUpRight className="size-4"/></Link>
            <Link to="/thrift" className="border-b border-black pb-1 text-[11px] uppercase tracking-[0.15em]">Shop thrift ↗</Link>
          </div>
          <p className="mt-16 text-[9px] uppercase tracking-[0.2em] text-[#888]">Niché · Kumasi, Ghana · 001</p>
        </div>
        <div className="order-1 aspect-[4/5] overflow-hidden bg-[#f1f1ef] md:order-2"><img src={hero.url} alt="Niché monochrome campaign" className="h-full w-full object-cover grayscale"/></div>
      </section>
      <section className="grid border-y border-[#e6e6e3] py-8 sm:grid-cols-3">
        {[['01','New pieces','Considered essentials, selected with care.'],['02','Thrift finds','Individual pieces. Never repeated.'],['03','Your style','A wardrobe without one dress code.']].map(([n,title,copy])=><div key={n} className="border-b border-[#e6e6e3] py-5 sm:border-b-0 sm:border-r sm:px-6 first:sm:pl-0 last:sm:border-r-0"><span className="text-[9px] tracking-[0.2em] text-[#888]">{n}</span><h2 className="mt-4 font-serif text-3xl">{title}</h2><p className="mt-2 max-w-xs text-[12px] leading-relaxed text-[#666]">{copy}</p></div>)}
      </section>
      <section className="py-16 text-center md:py-24"><p className="text-[9px] uppercase tracking-[0.22em] text-[#777]">A different side of Niché</p><h2 className="mt-4 font-serif text-5xl leading-none md:text-7xl">Good style.<br/><em>No single formula.</em></h2><Link to="/" className="mt-8 inline-flex items-center gap-3 border-b border-black pb-1 text-[11px] uppercase tracking-[0.14em]">Return to the new experience <ArrowUpRight className="size-4"/></Link></section>
    </div>
  </main>;
}
