import Link from 'next/link';
import { getContent, getPage, getPlanets } from '../../lib/data';

export const dynamicParams = false;
export const generateStaticParams = () => getPlanets().map(({ slug }) => ({ slug }));

export default async function PlanetPage({ params }) {
  const { slug } = await params;
  const planet = getPlanets().find((p) => p.slug === slug);
  const html = getPage(slug);
  const items = html === null ? getContent(slug) : [];
  return (
    <main className="page" style={{ '--c': planet.color }}>
      <div className="horizon" aria-hidden="true" />
      <Link href="/">Back to space map</Link>
      <h1>{planet.title}</h1>
      <p>{planet.description}</p>
      {html !== null && <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />}
      {html === null && items.length === 0 && <p>Nothing here yet. Create data/content/{slug}.md.</p>}
      {items.map((item, i) => (
        <article key={i}>
          <h2>{item.heading}</h2>
          <p>{item.body}</p>
          {/^https?:\/\//.test(item.link) && <a href={item.link}>{item.linkLabel || item.link}</a>}
        </article>
      ))}
    </main>
  );
}
