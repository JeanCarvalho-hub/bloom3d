"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { formatarPreco, loja, whatsappLink } from "@/lib/loja";
import { pecaPorId } from "@/lib/pecas";
import { useAjustes } from "./Ajustes";
import { Icon } from "./Icons";

export type ItemLista = { id: string; cm: number };

type ListaCtx = {
  itens: ItemLista[];
  adicionar: (item: ItemLista) => void;
  remover: (item: ItemLista) => void;
  temNaLista: (id: string) => boolean;
  aberta: boolean;
  setAberta: (v: boolean) => void;
};

const Ctx = createContext<ListaCtx | null>(null);
const CHAVE = "bloom3d-lista";

export function ListaProvider({ children }: { children: React.ReactNode }) {
  const [itens, setItens] = useState<ItemLista[]>([]);
  const [aberta, setAberta] = useState(false);
  const [carregada, setCarregada] = useState(false);

  useEffect(() => {
    try {
      const salvo = window.localStorage.getItem(CHAVE);
      if (salvo) setItens(JSON.parse(salvo));
    } catch {}
    setCarregada(true);
  }, []);

  useEffect(() => {
    if (!carregada) return;
    try {
      window.localStorage.setItem(CHAVE, JSON.stringify(itens));
    } catch {}
  }, [itens, carregada]);

  useEffect(() => {
    if (!aberta) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setAberta(false);
    }
    document.addEventListener("keydown", onKey);
    document.body.classList.add("is-locked");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("is-locked");
    };
  }, [aberta]);

  function adicionar(item: ItemLista) {
    setItens((atual) => (atual.some((i) => i.id === item.id && i.cm === item.cm) ? atual : [...atual, item]));
  }

  function remover(item: ItemLista) {
    setItens((atual) => atual.filter((i) => !(i.id === item.id && i.cm === item.cm)));
  }

  function temNaLista(id: string) {
    return itens.some((i) => i.id === id);
  }

  return (
    <Ctx.Provider value={{ itens, adicionar, remover, temNaLista, aberta, setAberta }}>
      {children}
      <ListaDrawer />
    </Ctx.Provider>
  );
}

export function useLista() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useLista precisa do ListaProvider");
  return ctx;
}

export function BotaoLista() {
  const { itens, setAberta } = useLista();
  return (
    <button type="button" className="bl-listbtn" onClick={() => setAberta(true)} aria-label={`Minha lista, ${itens.length} peças`}>
      <Icon name="bag" />
      <span className="bl-listbtn__label">Minha lista</span>
      <span className="bl-listbtn__count" aria-hidden="true">
        {itens.length}
      </span>
    </button>
  );
}

function ListaDrawer() {
  const { itens, remover, aberta, setAberta } = useLista();
  const ajustes = useAjustes();
  const linhas = itens
    .map((item) => {
      const peca = pecaPorId(item.id, ajustes);
      const tamanho = peca?.tamanhos.find((t) => t.cm === item.cm);
      return peca && tamanho ? { item, peca, preco: tamanho.preco } : null;
    })
    .filter((l): l is NonNullable<typeof l> => l !== null);
  const total = linhas.reduce((soma, l) => soma + l.preco, 0);

  const mensagem =
    "Olá! Montei minha lista no site da Bloom 3D Studio:\n\n" +
    linhas.map((l, i) => `${i + 1}. ${l.peca.nome} (${l.peca.codigo}) · ${l.item.cm} cm · ${formatarPreco(l.preco)}`).join("\n") +
    `\n\nTotal estimado: ${formatarPreco(total)}\nPagamento: Pix ou cartão de crédito. Podem confirmar valores e prazo?`;

  return (
    <div className={`bl-drawer ${aberta ? "is-open" : ""}`} aria-hidden={!aberta}>
      <button type="button" className="bl-drawer__backdrop" tabIndex={aberta ? 0 : -1} aria-label="Fechar lista" onClick={() => setAberta(false)} />
      <aside className="bl-drawer__panel" role="dialog" aria-modal="true" aria-labelledby="lista-title">
        <header className="bl-drawer__head">
          <div>
            <p className="bl-mono">Encomenda</p>
            <h2 id="lista-title">Minha lista</h2>
          </div>
          <button type="button" className="bl-iconbtn" onClick={() => setAberta(false)} aria-label="Fechar" tabIndex={aberta ? 0 : -1}>
            <Icon name="close" />
          </button>
        </header>

        {linhas.length === 0 ? (
          <div className="bl-drawer__empty">
            <Icon name="bag" />
            <p>Sua lista está vazia.</p>
            <small>Escolha a peça e o tamanho e toque em “Adicionar à lista”.</small>
          </div>
        ) : (
          <ul className="bl-drawer__list">
            {linhas.map((l) => (
              <li key={l.item.id + l.item.cm}>
                <img src={l.peca.foto} alt="" width={64} height={80} loading="lazy" />
                <div>
                  <a href={`/peca/${l.peca.id}`} tabIndex={aberta ? 0 : -1}>
                    {l.peca.nome}
                  </a>
                  <small>
                    {l.peca.codigo} · {l.item.cm} cm
                  </small>
                  <strong>{formatarPreco(l.preco)}</strong>
                </div>
                <button type="button" className="bl-iconbtn" onClick={() => remover(l.item)} aria-label={`Remover ${l.peca.nome}`} tabIndex={aberta ? 0 : -1}>
                  <Icon name="trash" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {linhas.length > 0 && (
          <footer className="bl-drawer__foot">
            <p>
              <span>Total estimado</span>
              <strong>{formatarPreco(total)}</strong>
            </p>
            <a className="bl-btn bl-btn--primary bl-btn--block" href={whatsappLink(mensagem)} target="_blank" rel="noopener noreferrer" tabIndex={aberta ? 0 : -1}>
              <Icon name="whatsapp" /> Enviar lista no WhatsApp
            </a>
            <small>
              Prazo estimado de {loja.prazo} · Pix ou cartão de crédito · valores confirmados no atendimento.
            </small>
          </footer>
        )}
      </aside>
    </div>
  );
}
