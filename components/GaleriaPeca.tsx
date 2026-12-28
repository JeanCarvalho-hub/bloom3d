"use client";

import { useState } from "react";
import { Icon } from "./Icons";

type Imagem = { src: string; real: boolean };

export function GaleriaPeca({ imagens, alt }: { imagens: Imagem[]; alt: string }) {
  const [atual, setAtual] = useState(0);
  const imagem = imagens[atual];
  const varias = imagens.length > 1;

  function ir(passo: number) {
    setAtual((i) => (i + passo + imagens.length) % imagens.length);
  }

  return (
    <>
      <div
        className="bl-gal__main"
        onKeyDown={(e) => {
          if (!varias) return;
          if (e.key === "ArrowRight") ir(1);
          if (e.key === "ArrowLeft") ir(-1);
        }}
      >
        <img key={imagem.src} src={imagem.src} alt={varias ? `${alt} · foto ${atual + 1} de ${imagens.length}` : alt} width={640} height={800} fetchPriority={atual === 0 ? "high" : undefined} />
        {varias && (
          <>
            <button type="button" className="bl-gal__nav bl-gal__nav--prev" onClick={() => ir(-1)} aria-label="Foto anterior">
              <Icon name="arrow" />
            </button>
            <button type="button" className="bl-gal__nav bl-gal__nav--next" onClick={() => ir(1)} aria-label="Próxima foto">
              <Icon name="arrow" />
            </button>
            <span className="bl-gal__count" aria-hidden="true">
              {atual + 1}/{imagens.length}
            </span>
          </>
        )}
      </div>
      {varias && (
        <ul className="bl-gal__thumbs" aria-label="Ângulos da peça">
          {imagens.map((im, i) => (
            <li key={im.src}>
              <button type="button" onClick={() => setAtual(i)} aria-label={`Ver foto ${i + 1}`} aria-current={i === atual ? "true" : undefined}>
                <img src={im.src} alt="" width={64} height={80} loading="lazy" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="bl-product__note">{imagem.real ? "Foto real da peça, feita no estúdio." : "Imagem ilustrativa do modelo."}</p>
    </>
  );
}
