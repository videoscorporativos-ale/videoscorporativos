import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { WhatsAppFloat } from "@/components/site/WhatsAppFloat";
import { WhatsAppLink } from "@/components/site/WhatsAppLink";
import { FEIRAS_2027, getFeira } from "@/content/feiras-2027";

const SITE = "https://videoscorporativos.com.br";

export const Route = createFileRoute("/feiras-2027/$slug")({
  loader: ({ params }) => {
    const feira = getFeira(params.slug);
    if (!feira) throw notFound();
    return { feira };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Feira não encontrada" }, { name: "robots", content: "noindex" }] };
    const f = loaderData.feira;
    const url = `${SITE}/feiras-2027/${params.slug}`;
    const title = `Filmagem na ${f.name} · Vídeo para Expositores`;
    const description = `Vídeo para expositores da ${f.name} (${f.dates}, ${f.venue}): filmagem do stand, depoimentos e aftermovie. Agende com antecedência.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Service",
            serviceType: `Filmagem de stand na ${f.name}`,
            provider: { "@id": `${SITE}/#business` },
            areaServed: { "@type": "City", name: "São Paulo" },
            url,
            description,
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Início", item: `${SITE}/` },
              { "@type": "ListItem", position: 2, name: "Vídeo para feira de negócios", item: `${SITE}/video-para-feira-de-negocios` },
              { "@type": "ListItem", position: 3, name: f.name, item: url },
            ],
          }),
        },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="min-h-screen grid place-items-center bg-background text-foreground">
      <Link to="/video-para-feira-de-negocios" className="text-brand">Ver vídeo para feiras</Link>
    </div>
  ),
  errorComponent: () => (
    <div className="min-h-screen grid place-items-center bg-background text-foreground">Não foi possível carregar a página.</div>
  ),
  component: Page,
});

function Page() {
  const { feira: f } = Route.useLoaderData();
  const others = FEIRAS_2027.filter((o) => o.slug !== f.slug);
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="pt-28 pb-24">
        <article className="mx-auto max-w-3xl px-6">
          <nav className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
            <Link to="/" className="hover:text-brand">Início</Link>
            <span className="mx-2">/</span>
            <Link to="/video-para-feira-de-negocios" className="hover:text-brand">Feiras</Link>
            <span className="mx-2">/</span>
            <span className="text-brand">{f.name}</span>
          </nav>
          <h1 className="mt-6 font-display text-4xl md:text-5xl font-semibold tracking-tight text-balance">
            Filmagem para expositores da {f.name}
          </h1>
          <p className="mt-4 text-sm uppercase tracking-[0.2em] text-brand">{f.dates} · {f.venue} · São Paulo</p>
          <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
            Sua empresa vai expor na feira de {f.sector}? O stand dura poucos dias; o vídeo trabalha
            pelo seu time comercial o ano inteiro. {f.angle}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <WhatsAppLink location={`feira_${f.slug}_hero`} className="inline-flex rounded-full bg-brand px-6 py-3 text-sm font-medium text-brand-foreground hover:opacity-90 transition">
              Reservar data na {f.name}
            </WhatsAppLink>
            <Link to="/cases" search={{ segmento: "feiras" }} className="inline-flex rounded-full border border-border px-6 py-3 text-sm font-medium hover:border-brand transition">
              Ver vídeos de feiras
            </Link>
          </div>

          <section className="mt-14">
            <h2 className="font-display text-2xl md:text-3xl font-semibold tracking-tight">O que filmamos no seu stand</h2>
            <ul className="mt-6 grid gap-2 sm:grid-cols-2 text-sm">
              {f.ideas.map((i) => (
                <li key={i} className="rounded-lg border border-border bg-surface/40 px-3 py-2">{i}</li>
              ))}
            </ul>
          </section>

          <section className="mt-14">
            <h2 className="font-display text-2xl md:text-3xl font-semibold tracking-tight">Por que agendar agora</h2>
            <p className="mt-6 text-muted-foreground leading-relaxed">
              Nas semanas de feira, as equipes de filmagem de São Paulo lotam a agenda. Fechar a data com
              antecedência garante equipe, roteiro das entrevistas e credenciamento de montagem resolvidos
              antes da abertura. Investimento de referência e prazos estão na página de{" "}
              <Link to="/filmagem-evento-corporativo-sao-paulo" className="text-brand underline-offset-4 hover:underline">filmagem de eventos</Link>{" "}
              e em{" "}
              <Link to="/precos" className="text-brand underline-offset-4 hover:underline">preços</Link>.
            </p>
            <p className="mt-4 text-sm text-muted-foreground">
              Datas e local conforme o{" "}
              <a href={f.officialUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">site oficial da feira</a>.
            </p>
          </section>

          <section className="mt-14">
            <h2 className="font-display text-2xl font-semibold tracking-tight">Outras feiras de 2027</h2>
            <ul className="mt-4 space-y-2">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link to="/feiras-2027/$slug" params={{ slug: o.slug }} className="text-brand underline-offset-4 hover:underline">
                    {o.name}
                  </Link>{" "}
                  <span className="text-muted-foreground">· {o.dates}, {o.venue}</span>
                </li>
              ))}
            </ul>
          </section>

          <div className="mt-16 rounded-2xl border border-border bg-surface/60 p-6 md:p-8">
            <h2 className="font-display text-2xl font-semibold">Vai expor na {f.name}?</h2>
            <p className="mt-3 text-muted-foreground">Envie o número do stand e o objetivo da participação. Respondemos com proposta.</p>
            <div className="mt-6">
              <WhatsAppLink location={`feira_${f.slug}_footer`} className="inline-flex rounded-full bg-brand px-6 py-3 text-sm font-medium text-brand-foreground hover:opacity-90 transition">
                WhatsApp · (11) 91355-0533
              </WhatsAppLink>
            </div>
          </div>
        </article>
      </main>
      <SiteFooter />
      <WhatsAppFloat />
    </div>
  );
}
