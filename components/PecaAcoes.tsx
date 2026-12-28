"use client";

import { useState } from "react";
import { formatarPreco, whatsappLink } from "@/lib/loja";
import type { Peca } from "@/lib/pecas";
import { Icon } from "./Icons";
import { useLista } from "./Lista";

export function PecaAcoes({ peca }: { peca: Peca }) {
  const padrao = peca.tamanhos.find((t) => t.cm === 20) ?? peca.tamanhos[0];
  const [cm, setCm] = useState(padrao.cm);
  const { adicionar, itens, setAberta } = useLista();
  const escolhido = peca.tamanhos.find((t) => t.cm === cm) ?? padrao;
  const jaNaLista = itens.some((i) => i.id === peca.id && i.cm === cm);

  const mensagem = `Olá! Quero encomendar a figure ${peca.nome} (${peca.codigo}) · ${peca.subtitulo}\nTamanho: ${cm} cm · ${formatarPreco(escolhido.preco)}\nPagamento: Pix ou cartão de crédito. Podem confirmar valor e prazo?`;

  return (
    <div className="bl-buy">
      <div className="bl-buy__price">
        <small>Valor para {cm} cm</small>
        <strong>{formatarPreco(escolhido.preco)}</strong>
      </div>

      <fieldset className="bl-buy__sizes">
        <legend>Escolha o tamanho</legend>
        <div>
          {peca.tamanhos.map((t) => (
            <button key={t.cm} type="button" className={`bl-sizeopt ${t.cm === cm ? "is-on" : ""}`} aria-pressed={t.cm === cm} onClick={() => setCm(t.cm)}>
              <span>{t.cm} cm</span>
              <small>{formatarPreco(t.preco)}</small>
            </button>
          ))}
        </div>
      </fieldset>

      <div className="bl-buy__actions">
        <a className="bl-btn bl-btn--primary bl-btn--lg" href={whatsappLink(mensagem)} target="_blank" rel="noopener noreferrer">
          <Icon name="whatsapp" /> Encomendar no WhatsApp
        </a>
        <button
          type="button"
          className="bl-btn bl-btn--ghost bl-btn--lg"
          onClick={() => (jaNaLista ? setAberta(true) : adicionar({ id: peca.id, cm }))}
        >
          <Icon name={jaNaLista ? "check" : "plus"} /> {jaNaLista ? "Na sua lista · ver" : "Adicionar à lista"}
        </button>
      </div>
    </div>
  );
}
