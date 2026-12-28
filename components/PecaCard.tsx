"use client";

import { formatarPreco } from "@/lib/loja";
import { faixaTamanho, nomeTipo, type Peca } from "@/lib/pecas";
import { Icon } from "./Icons";
import { useLista } from "./Lista";

export function PecaCard({ peca, prioridade = false }: { peca: Peca; prioridade?: boolean }) {
  const { adicionar, temNaLista, setAberta } = useLista();
  const naLista = temNaLista(peca.id);

  function addRapido() {
    if (naLista) {
      setAberta(true);
      return;
    }
    adicionar({ id: peca.id, cm: peca.tamanhos[0].cm });
  }

  return (
    <article className="bl-card">
      <a className="bl-card__media" href={`/peca/${peca.id}`} aria-label={`${peca.nome}, ${peca.subtitulo}`}>
        <img
          src={peca.foto}
          alt={`${peca.nome} · ${peca.subtitulo}`}
          width={400}
          height={500}
          loading={prioridade ? "eager" : "lazy"}
          decoding="async"
        />
        <span className="bl-card__tag">{nomeTipo(peca.tipo)}</span>
      </a>
      <button
        type="button"
        className={`bl-card__add ${naLista ? "is-on" : ""}`}
        onClick={addRapido}
        aria-label={naLista ? `${peca.nome} está na sua lista` : `Adicionar ${peca.nome} (${peca.tamanhos[0].cm} cm) à lista`}
      >
        <Icon name={naLista ? "check" : "plus"} />
      </button>
      <div className="bl-card__body">
        <p className="bl-card__meta">
          <span>{peca.universo}</span>
          <span>{peca.codigo}</span>
        </p>
        <h3 className="bl-card__name">
          <a href={`/peca/${peca.id}`}>{peca.nome}</a>
        </h3>
        <p className="bl-card__sub">{peca.subtitulo}</p>
        <div className="bl-card__foot">
          <p className="bl-price">
            <small>a partir de</small>
            <strong>{formatarPreco(peca.aPartirDe)}</strong>
          </p>
          <span className="bl-card__sizes">{faixaTamanho(peca)}</span>
        </div>
      </div>
    </article>
  );
}
