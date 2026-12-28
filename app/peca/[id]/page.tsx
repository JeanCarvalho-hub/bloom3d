import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icons";
import { PecaAcoes } from "@/components/PecaAcoes";
import { PecaCard } from "@/components/PecaCard";
import { GaleriaPeca } from "@/components/GaleriaPeca";
import { colecaoPorId, formatarPreco, loja } from "@/lib/loja";
import { carregarAjustes } from "@/lib/ajustes";
import { faixaTamanho, nomeTipo, pecaPorId, pecas } from "@/lib/pecas";

export function generateStaticParams() {
  return pecas.map((p) => ({ id: p.id }));
}


export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const peca = pecaPorId(id, await carregarAjustes());
  if (!peca) return {};
  return {
    title: `${peca.nome} · ${peca.subtitulo}`,
    description: `${nomeTipo(peca.tipo)} de ${peca.universo} em resina, pintada à mão. ${faixaTamanho(peca)}, a partir de ${formatarPreco(peca.aPartirDe)}.`,
    openGraph: { images: [peca.foto] },
  };
}

export default async function PecaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ajustes = await carregarAjustes();
  const peca = pecaPorId(id, ajustes);
  if (!peca) notFound();
  const colecao = colecaoPorId(peca.colecao);
  const relacionadas = pecas.filter((p) => p.universo === peca.universo && p.id !== peca.id).slice(0, 4).map((p) => pecaPorId(p.id, ajustes)!);

  return (
    <>
      <section className="bl-section bl-product">
        <nav className="bl-crumbs" aria-label="Você está em">
          <a href="/catalogo">Catálogo</a>
          <span aria-hidden="true">/</span>
          <a href={`/catalogo?colecao=${peca.colecao}`}>{colecao?.curto}</a>
          <span aria-hidden="true">/</span>
          <a href={`/catalogo?universo=${encodeURIComponent(peca.universo)}`}>{peca.universo}</a>
        </nav>

        <div className="bl-product__grid">
          <div className="bl-product__media">
            <GaleriaPeca imagens={peca.galeria} alt={`${peca.nome} · ${peca.subtitulo}`} />
          </div>

          <div className="bl-product__info">
            <p className="bl-product__tags">
              <span>{nomeTipo(peca.tipo)}</span>
              <span>{peca.universo}</span>
              <span className="bl-mono">{peca.codigo}</span>
            </p>
            <h1 className="bl-product__name">{peca.nome}</h1>
            <p className="bl-product__sub">{peca.subtitulo}</p>

            <PecaAcoes peca={peca} />

            <ul className="bl-product__incl">
              <li>
                <Icon name="clock" />
                <span>
                  <strong>Produção e entrega: {loja.prazo}</strong>
                  <small>Prazo estimado, contado a partir da confirmação do pedido</small>
                </span>
              </li>
              <li>
                <Icon name="card" />
                <span>
                  <strong>Pagamento: Pix ou cartão de crédito</strong>
                  <small>Você escolhe na hora de fechar o pedido</small>
                </span>
              </li>
              <li>
                <Icon name="brush" />
                <span>
                  <strong>Produção própria</strong>
                  <small>Resina, acabamento e pintura à mão no pincel</small>
                </span>
              </li>
              <li>
                <Icon name="box" />
                <span>
                  <strong>Envio para todo o Brasil</strong>
                  <small>Embalagem com proteção interna</small>
                </span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {relacionadas.length > 0 && (
        <section className="bl-section" aria-labelledby="rel-title">
          <div className="bl-head">
            <div>
              <p className="bl-mono">Mesmo universo</p>
              <h2 id="rel-title" className="bl-title">
                Mais de <em>{peca.universo}</em>
              </h2>
            </div>
            <a className="bl-btn bl-btn--ghost" href={`/catalogo?universo=${encodeURIComponent(peca.universo)}`}>
              Ver todas <Icon name="arrow" />
            </a>
          </div>
          <ul className="bl-grid bl-grid--4">
            {relacionadas.map((p) => (
              <li key={p.id}>
                <PecaCard peca={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
