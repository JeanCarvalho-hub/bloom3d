"use client";

import { useEffect, useRef, useState } from "react";
import { formatarPreco } from "@/lib/loja";
import { Icon } from "./Icons";

type Card = { id: string; nome: string; universo: string; foto: string; aPartirDe: number };

export type Slide = {
  nome: string;
  fundo: string;
  imagem: string;
  largura: number;
  altura: number;
  cor: string;
  peca: Card;
  par: Card;
};

const DURACAO = 4000;

function CardFlutuante({ peca, className }: { peca: Card; className: string }) {
  return (
    <a className={`bl-float-card ${className}`} href={`/peca/${peca.id}`}>
      <img src={peca.foto} alt="" width={64} height={80} />
      <span>
        <small>{peca.universo}</small>
        <strong>{peca.nome}</strong>
        <em>a partir de {formatarPreco(peca.aPartirDe)}</em>
      </span>
      <Icon name="arrowUp" />
    </a>
  );
}

export function HeroVitrine({ slides }: { slides: Slide[] }) {
  const [atual, setAtual] = useState(0);
  const [anterior, setAnterior] = useState<number | null>(null);
  const [pausado, setPausado] = useState(false);
  const [parado, setParado] = useState(false);
  const [reduzido, setReduzido] = useState(false);
  const [visivel, setVisivel] = useState(true);
  const [prontas, setProntas] = useState<boolean[]>(() => slides.map((_, i) => i === 0));
  const barra = useRef<HTMLSpanElement>(null);
  const decorrido = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduzido(mq.matches);
    const onMq = () => setReduzido(mq.matches);
    mq.addEventListener("change", onMq);
    const onVis = () => setVisivel(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    let ativo = true;
    slides.forEach((s, i) => {
      const img = new Image();
      img.src = s.imagem;
      const marcar = () => {
        if (ativo) setProntas((p) => (p[i] ? p : p.map((v, j) => (j === i ? true : v))));
      };
      img.decode().then(marcar, marcar);
    });
    return () => {
      ativo = false;
      mq.removeEventListener("change", onMq);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [slides]);

  function ir(i: number) {
    const proximo = (i + slides.length) % slides.length;
    if (proximo === atual) return;
    decorrido.current = 0;
    setAnterior(atual);
    setAtual(proximo);
  }

  const rodando = !reduzido && !parado && !pausado && visivel;
  const slide = slides[atual];
  const seguinte = (atual + 1) % slides.length;

  useEffect(() => {
    if (barra.current) barra.current.style.transform = `scaleX(${Math.min(1, decorrido.current / DURACAO)})`;
    if (!rodando) return;
    let ultimo = performance.now();
    let quadro = 0;
    const passo = (agora: number) => {
      decorrido.current += Math.min(agora - ultimo, 100);
      ultimo = agora;
      const progresso = Math.min(1, decorrido.current / DURACAO);
      if (barra.current) barra.current.style.transform = `scaleX(${progresso})`;
      if (progresso >= 1 && prontas[seguinte]) {
        ir(seguinte);
        return;
      }
      quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [rodando, atual, prontas, seguinte]);

  return (
    <>
      <div className="bl-hero__glow" aria-hidden="true" style={{ ["--bl-cor" as string]: slide.cor }} />
      <div className="bl-hero__ghosts" aria-hidden="true">
        {slides.map((s, i) => (
          <p key={s.fundo} className={`bl-hero__ghost ${i === atual ? "is-on" : ""}`}>
            {s.fundo}
          </p>
        ))}
      </div>

      <div
        className="bl-hero__stage"
        role="region"
        aria-roledescription="vitrine"
        aria-label="Peças em destaque"
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") setPausado(true);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") setPausado(false);
        }}
      >
        <div className="bl-hero__ring" aria-hidden="true" />
        <div key={`pulso-${atual}`} className="bl-hero__pulse" aria-hidden="true" style={{ ["--bl-cor" as string]: slide.cor }} />

        <div className="bl-hero__figs">
          {slides.map((s, i) => (
            <img
              key={s.imagem}
              className={`bl-hero__figure ${i === atual ? "is-on" : i === anterior ? "is-out" : ""}`}
              src={s.imagem}
              alt={i === atual ? `Figure de ${s.nome} em resina, pintada à mão` : ""}
              aria-hidden={i === atual ? undefined : true}
              width={s.largura}
              height={s.altura}
              fetchPriority={i === 0 ? "high" : "auto"}
              loading="eager"
              style={{ ["--bl-cor" as string]: s.cor }}
            />
          ))}
        </div>

        <CardFlutuante key={`a-${atual}`} peca={slide.peca} className="bl-float-card--a" />
        <CardFlutuante key={`b-${atual}`} peca={slide.par} className="bl-float-card--b" />

        <p className="bl-hero__chip">
          <Icon name="brush" /> Pintura à mão no pincel
        </p>
        <a className="bl-hero__badge" href="/catalogo" aria-label="Ver o catálogo completo">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <defs>
              <path id="circ" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" />
            </defs>
            <text>
              <textPath href="#circ" textLength="286" lengthAdjust="spacing">
                VER CATÁLOGO · BLOOM 3D STUDIO ·{" "}
              </textPath>
            </text>
          </svg>
          <Icon name="arrowUp" />
        </a>

        <div className="bl-vitrine">
          <button
            type="button"
            className="bl-vitrine__play"
            onClick={() => setParado((v) => !v)}
            aria-label={parado ? "Continuar a vitrine" : "Pausar a vitrine"}
          >
            <span className={parado || reduzido ? "is-play" : "is-pause"} aria-hidden="true" />
          </button>
          <ol className="bl-vitrine__dots">
            {slides.map((s, i) => (
              <li key={s.nome}>
                <button type="button" onClick={() => ir(i)} aria-label={`Mostrar ${s.nome}`} aria-current={i === atual ? "true" : undefined} className={i === atual ? "is-on" : ""}>
                  {i === atual && <span ref={barra} className="bl-vitrine__bar" style={{ transform: "scaleX(0)" }} />}
                </button>
              </li>
            ))}
          </ol>
          <p className="bl-vitrine__name" aria-live={rodando ? "off" : "polite"}>
            <span key={`nome-${atual}`}>{slide.nome}</span>
          </p>
        </div>
      </div>
    </>
  );
}
