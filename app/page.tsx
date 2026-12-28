import { HeroBusca } from "@/components/HeroBusca";
import { EtapaIcone } from "@/components/EtapaIcone";
import { HeroVitrine, type Slide } from "@/components/HeroVitrine";
import { Icon } from "@/components/Icons";
import { PecaCard } from "@/components/PecaCard";
import { colecoes, etapasFabricacao, fotosReais, loja, vitrine, whatsappLink } from "@/lib/loja";
import { carregarAjustes } from "@/lib/ajustes";
import { pecaPorId, pecas, tamanhosDisponiveis, universos, type Peca } from "@/lib/pecas";

const destaquesIds = ["db-081", "nar-013", "op-050", "mar-021", "gow-001", "dc-031", "ds-016", "re-028"];

export default async function Home() {
  const ajustes = await carregarAjustes();
  const destaques = destaquesIds.map((id) => pecaPorId(id, ajustes)).filter((p): p is Peca => Boolean(p));
  const card = (id: string) => {
    const p = pecaPorId(id, ajustes)!;
    return { id: p.id, nome: p.nome, universo: p.universo, foto: p.foto, aPartirDe: p.aPartirDe };
  };
  const slides: Slide[] = vitrine.map((v) => ({
    nome: v.nome,
    fundo: v.fundo,
    imagem: v.imagem,
    largura: v.largura,
    altura: v.altura,
    cor: v.cor,
    peca: { ...card(v.id), nome: v.nome },
    par: card(v.par),
  }));
  const menorCm = tamanhosDisponiveis[0];
  const maiorCm = tamanhosDisponiveis[tamanhosDisponiveis.length - 1];
  const faixa = universos;

  return (
    <>
      <section className="bl-hero" aria-labelledby="hero-title">
        <div className="bl-hero__text">
          <p className="bl-eyebrow">
            <Icon name="sparkle" /> Figures · arte · precisão
          </p>
          <h1 id="hero-title" className="bl-hero__title">
            Seu universo.
            <em>Em 3D.</em>
          </h1>
          <p className="bl-hero__lead">
            Figures, bustos e dioramas impressos em resina e pintados à mão. Encontre seu personagem, escolha o tamanho e veja o preço na hora.
          </p>
          <HeroBusca />
          <ul className="bl-hero__stats">
            <li>
              <strong>{pecas.length.toLocaleString("pt-BR")}</strong> peças
            </li>
            <li>
              <strong>{universos.length}</strong> universos
            </li>
            <li>
              <strong>
                {menorCm}–{maiorCm}
              </strong>{" "}
              cm
            </li>
          </ul>
        </div>

        <HeroVitrine slides={slides} />
      </section>

      <section className="bl-universes" aria-label="Universos">
        <div className="bl-marquee">
          {[0, 1].map((copia) => (
            <ul key={copia} className="bl-marquee__group" aria-hidden={copia === 1 ? true : undefined}>
              {faixa.map((u) => (
                <li key={u}>
                  <a href={`/catalogo?universo=${encodeURIComponent(u)}`} tabIndex={copia === 1 ? -1 : undefined}>
                    {u}
                  </a>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </section>

      <section className="bl-trust" aria-label="Por que comprar com a gente">
        <ul>
          <li>
            <Icon name="home" />
            <span>
              <strong>Produção própria</strong>
              <small>Impressão, acabamento e pintura no nosso estúdio</small>
            </span>
          </li>
          <li>
            <Icon name="clock" />
            <span>
              <strong>{loja.prazo}</strong>
              <small>Prazo estimado de produção e entrega</small>
            </span>
          </li>
          <li>
            <Icon name="card" />
            <span>
              <strong>Pix e cartão de crédito</strong>
              <small>Escolha como prefere pagar</small>
            </span>
          </li>
          <li>
            <Icon name="box" />
            <span>
              <strong>Envio para todo o Brasil</strong>
              <small>Embalagem com proteção</small>
            </span>
          </li>
        </ul>
      </section>

      <section id="colecoes" className="bl-section" aria-labelledby="colecoes-title">
        <div className="bl-head" data-reveal>
          <div>
            <p className="bl-mono">01 / Coleções</p>
            <h2 id="colecoes-title" className="bl-title">
              Escolha seu <em>universo.</em>
            </h2>
          </div>
          <p>Cada coleção reúne peças selecionadas para impressão em resina, acabamento manual e pintura no pincel.</p>
        </div>

        <ul className="bl-cols">
          {colecoes.map((c, i) => {
            const total = pecas.filter((p) => p.colecao === c.id).length;
            return (
              <li key={c.id} className="bl-col" data-reveal style={{ ["--d" as string]: `${(i % 2) * 90}ms` }}>
                <a className="bl-col__media" href={`/catalogo?colecao=${c.id}`} aria-label={`Ver peças de ${c.titulo}`}>
                  <span className="bl-col__glow" aria-hidden="true" />
                  <span className="bl-col__word" aria-hidden="true">
                    {c.palavra}
                  </span>
                  <img src={c.imagem} alt={`Figure de ${c.figura}`} width={400} height={500} loading="lazy" />
                  <span className="bl-col__num">{String(i + 1).padStart(2, "0")}</span>
                </a>
                <div className="bl-col__body">
                  <h3>{c.titulo}</h3>
                  <p>{c.descricao}</p>
                  <div className="bl-col__foot">
                    <p className="bl-mono">{total} peças</p>
                    <a className="bl-btn bl-btn--primary" href={`/catalogo?colecao=${c.id}`}>
                      Ver peças <Icon name="arrow" />
                    </a>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="bl-section" aria-labelledby="destaques-title">
        <div className="bl-head" data-reveal>
          <div>
            <p className="bl-mono">02 / Destaques</p>
            <h2 id="destaques-title" className="bl-title">
              Peças que <em>chamam atenção.</em>
            </h2>
          </div>
          <a className="bl-btn bl-btn--ghost" href="/catalogo">
            Ver todas as {pecas.length.toLocaleString("pt-BR")} peças <Icon name="arrow" />
          </a>
        </div>
        <ul className="bl-grid bl-grid--4">
          {destaques.map((p) => (
            <li key={p.id} data-reveal>
              <PecaCard peca={p} />
            </li>
          ))}
        </ul>
      </section>

      <section id="fabricacao" className="bl-section bl-steps" aria-labelledby="fab-title">
        <div className="bl-head" data-reveal>
          <div>
            <p className="bl-mono">03 / Como fabricamos</p>
            <h2 id="fab-title" className="bl-title">
              Do arquivo 3D <em>à sua estante.</em>
            </h2>
          </div>
          <p>Cada peça é produzida aqui, sob encomenda, a partir do arquivo 3D. Prazo estimado de {loja.prazo} entre a confirmação e a entrega, com envio para todo o Brasil.</p>
        </div>
        <ol className="bl-steps__list">
          {etapasFabricacao.map((s, i) => (
            <li key={s.titulo} data-reveal style={{ ["--d" as string]: `${(i % 3) * 110}ms` }}>
              <div className="bl-steps__top">
                <span className="bl-steps__icon">
                  <EtapaIcone nome={s.icone} />
                </span>
                <span className="bl-steps__num">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <h3>{s.titulo}</h3>
              <p>{s.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="feitas" className="bl-section bl-section--tight" aria-labelledby="reais-title">
        <div className="bl-head" data-reveal>
          <div>
            <p className="bl-mono">O resultado</p>
            <h2 id="reais-title" className="bl-title">
              Peças reais, <em>saídas do estúdio.</em>
            </h2>
          </div>
          <a className="bl-btn bl-btn--ghost" href={loja.instagram} target="_blank" rel="noopener noreferrer">
            <Icon name="instagram" /> Ver mais no Instagram
          </a>
        </div>
        <ul className="bl-real">
          {fotosReais.map((f, i) => (
            <li key={f.arquivo} className="bl-real__item" data-reveal style={{ ["--d" as string]: `${(i % 5) * 60}ms` }}>
              <a href={f.post} target="_blank" rel="noopener noreferrer">
                <img src={`/reais/${f.arquivo}.webp`} alt={`Figure de ${f.titulo} produzida e pintada pela Bloom 3D Studio`} width={440} height={783} loading="lazy" />
                <span className="bl-real__cap">
                  <strong>{f.titulo}</strong>
                  <small>{f.universo}</small>
                </span>
                <span className="bl-real__badge">
                  <Icon name="camera" /> Foto real
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section id="contato" className="bl-section" aria-labelledby="contato-title">
        <div className="bl-contact" data-reveal>
          <div className="bl-contact__media">
            <figure className="bl-contact__photo">
              <img src={loja.fotoEstudio} alt={`Figure de Malenia finalizada no estúdio da ${loja.nome}`} width={440} height={783} loading="lazy" />
              <figcaption>
                <Icon name="home" /> Nosso estúdio no Pará
              </figcaption>
            </figure>
            <img className="bl-contact__mini bl-contact__mini--a" src="/reais/leon-re4.webp" alt="" width={588} height={787} loading="lazy" />
            <img className="bl-contact__mini bl-contact__mini--b" src="/reais/invincible.webp" alt="" width={588} height={787} loading="lazy" />
            <p className="bl-contact__seal" aria-hidden="true">
              <Icon name="brush" /> Feito à mão no Pará
            </p>
          </div>

          <div className="bl-contact__body">
            <p className="bl-mono">Contato</p>
            <h2 id="contato-title" className="bl-title">
              Vamos criar <em>a sua peça?</em>
            </h2>
            <p className="bl-contact__lead">Conte qual personagem você quer, o tamanho e se prefere pintada. Respondemos com o valor e o prazo, e também fazemos personagens que não estão no catálogo.</p>

            <ul className="bl-contact__cards">
              <li>
                <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="bl-contact__card bl-contact__card--wa">
                  <span className="bl-contact__ico">
                    <Icon name="whatsapp" />
                  </span>
                  <span>
                    <small>WhatsApp</small>
                    <strong>{loja.whatsappExibicao}</strong>
                  </span>
                  <Icon name="arrowUp" />
                </a>
              </li>
              <li>
                <a href={loja.instagram} target="_blank" rel="noopener noreferrer" className="bl-contact__card">
                  <span className="bl-contact__ico">
                    <Icon name="instagram" />
                  </span>
                  <span>
                    <small>Instagram</small>
                    <strong>{loja.instagramUser}</strong>
                  </span>
                  <Icon name="arrowUp" />
                </a>
              </li>
              <li>
                <div className="bl-contact__card bl-contact__card--info">
                  <span className="bl-contact__ico">
                    <Icon name="home" />
                  </span>
                  <span>
                    <small>Onde estamos</small>
                    <strong>{loja.cidades}</strong>
                  </span>
                </div>
              </li>
              <li>
                <div className="bl-contact__card bl-contact__card--info">
                  <span className="bl-contact__ico">
                    <Icon name="box" />
                  </span>
                  <span>
                    <small>Entrega</small>
                    <strong>{loja.prazo} · todo o Brasil</strong>
                  </span>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section id="estudio" className="bl-section bl-studio" aria-labelledby="estudio-title">
        <div className="bl-studio__text" data-reveal>
          <p className="bl-mono">04 / O estúdio</p>
          <h2 id="estudio-title" className="bl-title">
            Feito para quem <em>coleciona histórias.</em>
          </h2>
          <p>Da impressão em resina ao último detalhe pintado à mão, cada figure Bloom 3D Studio nasce para transformar paixão em presença.</p>
        </div>
        <div className="bl-studio__stat" data-reveal>
          <strong>100%</strong>
          <span>acabamento manual</span>
        </div>
      </section>
    </>
  );
}
