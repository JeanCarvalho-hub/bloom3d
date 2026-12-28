"use client";

import { useEffect, useRef, useState } from "react";
import { colecoes, whatsappLink } from "@/lib/loja";
import { aplicarAjuste, faixasPreco, normalizar, pecas, tamanhosDisponiveis, tipos, type Ajustes, type Peca, type Tipo } from "@/lib/pecas";
import { useAjustes } from "./Ajustes";
import { Icon } from "./Icons";
import { PecaCard } from "./PecaCard";

type Ordem = "relevancia" | "menor" | "maior" | "az";

const POR_PAGINA = 24;

const indice = pecas.map((p) => ({ peca: p, palavras: normalizar(`${p.nome} ${p.subtitulo} ${p.universo} ${p.codigo} ${p.codigo.replace("-", "")}`).split(/[^a-z0-9]+/).filter(Boolean) }));

function filtrar(ajustes: Ajustes, q: string, colecao: string, universosSel: string[], tiposSel: Tipo[], tamanho: number | null, faixa: string, ordem: Ordem) {
  const termos = normalizar(q).split(/[^a-z0-9]+/).filter(Boolean);
  const f = faixasPreco.find((x) => x.id === faixa);
  let lista: Peca[] = indice
    .map(({ peca, palavras }) => ({ peca: aplicarAjuste(peca, ajustes[peca.id]), palavras }))
    .filter(({ peca, palavras }) => {
      if (termos.length && !termos.every((t) => palavras.some((w) => w.startsWith(t)))) return false;
      if (colecao && peca.colecao !== colecao) return false;
      if (universosSel.length && !universosSel.includes(peca.universo)) return false;
      if (tiposSel.length && !tiposSel.includes(peca.tipo)) return false;
      if (tamanho && !peca.tamanhos.some((t) => t.cm === tamanho)) return false;
      if (f && !(peca.aPartirDe >= f.min && peca.aPartirDe < f.max)) return false;
      return true;
    })
    .map(({ peca }) => peca);
  if (ordem === "menor") lista = [...lista].sort((a, b) => a.aPartirDe - b.aPartirDe);
  if (ordem === "maior") lista = [...lista].sort((a, b) => b.aPartirDe - a.aPartirDe);
  if (ordem === "az") lista = [...lista].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  return lista;
}

export function Catalogo() {
  const ajustes = useAjustes();
  const [q, setQ] = useState("");
  const [colecao, setColecao] = useState("");
  const [universosSel, setUniversosSel] = useState<string[]>([]);
  const [tiposSel, setTiposSel] = useState<Tipo[]>([]);
  const [tamanho, setTamanho] = useState<number | null>(null);
  const [faixa, setFaixa] = useState("");
  const [ordem, setOrdem] = useState<Ordem>("relevancia");
  const [visiveis, setVisiveis] = useState(POR_PAGINA);
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);
  const [pronto, setPronto] = useState(false);
  const buscaRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    setQ(sp.get("q") ?? "");
    setColecao(sp.get("colecao") ?? "");
    setUniversosSel(sp.getAll("universo"));
    setTiposSel(sp.getAll("tipo") as Tipo[]);
    const t = Number(sp.get("tamanho"));
    setTamanho(t || null);
    setFaixa(sp.get("preco") ?? "");
    setOrdem((sp.get("ordem") as Ordem) || "relevancia");
    setPronto(true);
    if (window.location.hash === "#busca") buscaRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!pronto) return;
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (colecao) sp.set("colecao", colecao);
    universosSel.forEach((u) => sp.append("universo", u));
    tiposSel.forEach((t) => sp.append("tipo", t));
    if (tamanho) sp.set("tamanho", String(tamanho));
    if (faixa) sp.set("preco", faixa);
    if (ordem !== "relevancia") sp.set("ordem", ordem);
    const qs = sp.toString();
    window.history.replaceState(null, "", qs ? `/catalogo?${qs}` : "/catalogo");
    setVisiveis(POR_PAGINA);
  }, [q, colecao, universosSel, tiposSel, tamanho, faixa, ordem, pronto]);

  useEffect(() => {
    if (!filtrosAbertos) return;
    document.body.classList.add("is-locked");
    return () => document.body.classList.remove("is-locked");
  }, [filtrosAbertos]);

  const resultado = filtrar(ajustes, q, colecao, universosSel, tiposSel, tamanho, faixa, ordem);
  const universosDaColecao = Array.from(
    new Set(pecas.filter((p) => !colecao || p.colecao === colecao).map((p) => p.universo))
  ).sort((a, b) => a.localeCompare(b, "pt-BR"));
  const ativos = (colecao ? 1 : 0) + universosSel.length + tiposSel.length + (tamanho ? 1 : 0) + (faixa ? 1 : 0);

  function alternar<T>(lista: T[], valor: T, set: (v: T[]) => void) {
    set(lista.includes(valor) ? lista.filter((x) => x !== valor) : [...lista, valor]);
  }

  function limpar() {
    setColecao("");
    setUniversosSel([]);
    setTiposSel([]);
    setTamanho(null);
    setFaixa("");
  }

  function escolherColecao(id: string) {
    setColecao(id === colecao ? "" : id);
    setUniversosSel([]);
  }

  return (
    <div className="bl-shop">
      <div className="bl-shop__top">
        <label className="bl-search" htmlFor="busca">
          <Icon name="search" />
          <input
            ref={buscaRef}
            id="busca"
            type="search"
            placeholder="Buscar personagem, anime, game ou código…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            autoComplete="off"
          />
          {q && (
            <button type="button" className="bl-search__clear" onClick={() => setQ("")} aria-label="Limpar busca">
              <Icon name="close" />
            </button>
          )}
        </label>

        <div className="bl-shop__bar">
          <button type="button" className="bl-btn bl-btn--ghost bl-shop__filterbtn" onClick={() => setFiltrosAbertos(true)}>
            <Icon name="filter" /> Filtros{ativos ? ` (${ativos})` : ""}
          </button>
          <p className="bl-shop__count" aria-live="polite">
            <strong>{resultado.length.toLocaleString("pt-BR")}</strong> {resultado.length === 1 ? "peça" : "peças"}
          </p>
          <label className="bl-select">
            <span className="bl-sr">Ordenar por</span>
            <select value={ordem} onChange={(e) => setOrdem(e.target.value as Ordem)}>
              <option value="relevancia">Ordem do catálogo</option>
              <option value="menor">Menor preço</option>
              <option value="maior">Maior preço</option>
              <option value="az">Nome (A–Z)</option>
            </select>
          </label>
        </div>

        <div className="bl-chips" role="group" aria-label="Coleções">
          <button type="button" className={`bl-chip ${!colecao ? "is-on" : ""}`} onClick={() => escolherColecao("")}>
            Todas
          </button>
          {colecoes.map((c) => (
            <button key={c.id} type="button" className={`bl-chip ${colecao === c.id ? "is-on" : ""}`} onClick={() => escolherColecao(c.id)}>
              {c.curto}
            </button>
          ))}
        </div>
      </div>

      <div className="bl-shop__body">
        <div className={`bl-filters ${filtrosAbertos ? "is-open" : ""}`}>
          <button type="button" className="bl-filters__backdrop" aria-label="Fechar filtros" onClick={() => setFiltrosAbertos(false)} />
          <aside className="bl-filters__panel" aria-label="Filtros">
            <div className="bl-filters__head">
              <h2>Filtros</h2>
              <button type="button" className="bl-iconbtn" onClick={() => setFiltrosAbertos(false)} aria-label="Fechar filtros">
                <Icon name="close" />
              </button>
            </div>

            <fieldset className="bl-fgroup">
              <legend>Tipo</legend>
              {tipos.map((t) => (
                <label key={t.id} className="bl-check">
                  <input type="checkbox" checked={tiposSel.includes(t.id)} onChange={() => alternar(tiposSel, t.id, setTiposSel)} />
                  <span>{t.nome}</span>
                  <small>{pecas.filter((p) => p.tipo === t.id && (!colecao || p.colecao === colecao)).length}</small>
                </label>
              ))}
            </fieldset>

            <fieldset className="bl-fgroup">
              <legend>Tamanho</legend>
              <div className="bl-sizes">
                {tamanhosDisponiveis.map((cm) => (
                  <button key={cm} type="button" className={`bl-size ${tamanho === cm ? "is-on" : ""}`} aria-pressed={tamanho === cm} onClick={() => setTamanho(tamanho === cm ? null : cm)}>
                    {cm} cm
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="bl-fgroup">
              <legend>Preço inicial</legend>
              {faixasPreco.map((f) => (
                <label key={f.id} className="bl-check">
                  <input type="radio" name="faixa" checked={faixa === f.id} onChange={() => setFaixa(f.id)} />
                  <span>{f.nome}</span>
                </label>
              ))}
              {faixa && (
                <button type="button" className="bl-linkbtn" onClick={() => setFaixa("")}>
                  Qualquer preço
                </button>
              )}
            </fieldset>

            <fieldset className="bl-fgroup">
              <legend>Universo</legend>
              <div className="bl-fgroup__scroll">
                {universosDaColecao.map((u) => (
                  <label key={u} className="bl-check">
                    <input type="checkbox" checked={universosSel.includes(u)} onChange={() => alternar(universosSel, u, setUniversosSel)} />
                    <span>{u}</span>
                    <small>{pecas.filter((p) => p.universo === u).length}</small>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="bl-filters__foot">
              <button type="button" className="bl-btn bl-btn--ghost" onClick={limpar} disabled={!ativos}>
                Limpar
              </button>
              <button type="button" className="bl-btn bl-btn--primary bl-filters__apply" onClick={() => setFiltrosAbertos(false)}>
                Ver {resultado.length} peças
              </button>
            </div>
          </aside>
        </div>

        <div className="bl-shop__results">
          {resultado.length === 0 ? (
            <div className="bl-empty">
              <Icon name="search" />
              <h3>Nenhuma peça encontrada</h3>
              <p>Tente outro nome ou limpe os filtros. Se o personagem não estiver aqui, a gente pode encontrar para você.</p>
              <div className="bl-empty__actions">
                <button type="button" className="bl-btn bl-btn--ghost" onClick={() => { setQ(""); limpar(); }}>
                  Limpar tudo
                </button>
                <a className="bl-btn bl-btn--primary" href={whatsappLink(`Olá! Procuro uma figure de ${q || "um personagem"} e não achei no catálogo.`)} target="_blank" rel="noopener noreferrer">
                  <Icon name="whatsapp" /> Pedir personagem
                </a>
              </div>
            </div>
          ) : (
            <>
              <ul className="bl-grid">
                {resultado.slice(0, visiveis).map((p, i) => (
                  <li key={p.id}>
                    <PecaCard peca={p} prioridade={i < 4} />
                  </li>
                ))}
              </ul>
              {visiveis < resultado.length && (
                <div className="bl-more">
                  <p>
                    Mostrando {visiveis} de {resultado.length}
                  </p>
                  <button type="button" className="bl-btn bl-btn--ghost" onClick={() => setVisiveis((v) => v + POR_PAGINA)}>
                    Carregar mais peças
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
