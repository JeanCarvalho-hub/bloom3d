"use client";

import { useEffect, useState } from "react";
import { formatarPreco } from "@/lib/loja";
import { normalizar, pecaPorId, pecas, type Peca } from "@/lib/pecas";
import { Icon } from "./Icons";

type Tamanho = { cm: number; preco: number };
type Linha = { peca_id: string; tamanhos: Tamanho[] | null; fotos: string[] | null; updated_at?: string };
type ItemFoto = { chave: string; src: string; arquivo?: File };

const MAX_FOTOS = 8;
async function pedir<T>(url: string, init?: RequestInit): Promise<T> {
  const r = await fetch(url, { ...init, cache: "no-store" });
  const dados = await r.json().catch(() => ({}));
  if (r.status === 401 && !url.endsWith("/login")) {
    window.location.reload();
    throw new Error("Sessão expirada.");
  }
  if (!r.ok) throw new Error((dados as { erro?: string }).erro ?? "Algo deu errado. Tente de novo.");
  return dados as T;
}

async function reduzirFoto(arquivo: File): Promise<File> {
  const bitmap = await createImageBitmap(arquivo);
  const max = 1600;
  const escala = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * escala);
  canvas.height = Math.round(bitmap.height * escala);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob: Blob = await new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("falha"))), "image/jpeg", 0.85));
  return new File([blob], arquivo.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
}

const indice = pecas.map((p) => ({ peca: p, texto: normalizar(`${p.codigo} ${p.codigo.replace("-", "")} ${p.nome} ${p.subtitulo} ${p.universo}`) }));

export function AdminLogin() {
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setErro("");
    try {
      await pedir("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ senha }) });
      window.location.reload();
    } catch (err) {
      setErro((err as Error).message);
      setEnviando(false);
    }
  }

  return (
    <form className="bl-admin__login" onSubmit={entrar}>
      <p className="bl-mono">Área restrita</p>
      <h1 className="bl-title">
        Painel da <em>loja.</em>
      </h1>
      <label className="bl-field">
        <span>Senha</span>
        <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" required autoFocus />
      </label>
      {erro && (
        <p className="bl-rform__msg" role="alert">
          {erro}
        </p>
      )}
      <button type="submit" className="bl-btn bl-btn--primary bl-btn--lg bl-btn--block" disabled={enviando || !senha}>
        {enviando ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}

export function AdminPainel() {
  async function sair() {
    await fetch("/api/admin/login", { method: "DELETE" }).catch(() => null);
    window.location.reload();
  }

  return (
    <div className="bl-admin__wrap">
      <header className="bl-admin__head">
        <div>
          <p className="bl-mono">Preços e fotos</p>
          <h1 className="bl-title">
            Painel da <em>loja.</em>
          </h1>
        </div>
        <button type="button" className="bl-btn bl-btn--ghost" onClick={sair}>
          Sair
        </button>
      </header>
      <PainelPecas />
    </div>
  );
}

function PainelPecas() {
  const [ajustes, setAjustes] = useState<Linha[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [busca, setBusca] = useState("");
  const [selecionada, setSelecionada] = useState<string | null>(null);

  useEffect(() => {
    pedir<{ ajustes: Linha[] }>("/api/admin/pecas")
      .then((d) => setAjustes(d.ajustes))
      .catch((e) => setErro((e as Error).message))
      .finally(() => setCarregando(false));
  }, []);

  const termos = normalizar(busca).split(/[^a-z0-9]+/).filter(Boolean);
  const resultados = termos.length ? indice.filter((i) => termos.every((t) => i.texto.includes(t))).slice(0, 30) : [];
  const peca = selecionada ? pecaPorId(selecionada) : null;

  function salvo(id: string, linha: Linha | null) {
    setAjustes((l) => [...(linha ? [linha] : []), ...l.filter((x) => x.peca_id !== id)]);
  }

  if (peca) {
    return (
      <EditorPeca
        key={peca.id}
        peca={peca}
        ajuste={ajustes.find((a) => a.peca_id === peca.id) ?? null}
        onSalvo={(linha) => salvo(peca.id, linha)}
        onFechar={() => setSelecionada(null)}
      />
    );
  }

  return (
    <section className="bl-admin__panel" aria-label="Preços e fotos">
      <label className="bl-admin__search">
        <Icon name="search" />
        <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Busque pelo código ou nome da peça (ex.: NAR-001, Itachi)" aria-label="Buscar peça" />
      </label>

      {resultados.length > 0 && (
        <ul className="bl-admin__results">
          {resultados.map(({ peca: p }) => (
            <li key={p.id}>
              <button type="button" onClick={() => setSelecionada(p.id)}>
                <img src={p.foto} alt="" width={48} height={60} loading="lazy" />
                <span>
                  <strong>{p.nome}</strong>
                  <small>
                    {p.codigo} · {p.subtitulo}
                  </small>
                </span>
                <Icon name="arrow" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {termos.length > 0 && resultados.length === 0 && <p className="bl-admin__empty">Nenhuma peça encontrada.</p>}

      <h2 className="bl-admin__sub">Peças alteradas no painel</h2>
      {erro && (
        <p className="bl-rform__msg" role="alert">
          {erro}
        </p>
      )}
      {carregando ? (
        <p className="bl-admin__empty">Carregando…</p>
      ) : ajustes.length === 0 ? (
        <p className="bl-admin__empty">Nenhuma peça alterada ainda. Busque uma peça acima para mudar o preço ou colocar fotos reais.</p>
      ) : (
        <ul className="bl-admin__results">
          {ajustes.map((a) => {
            const p = pecaPorId(a.peca_id);
            if (!p) return null;
            return (
              <li key={a.peca_id}>
                <button type="button" onClick={() => setSelecionada(p.id)}>
                  <img src={a.fotos?.[0] ?? p.foto} alt="" width={48} height={60} loading="lazy" />
                  <span>
                    <strong>{p.nome}</strong>
                    <small>
                      {p.codigo} · {[a.tamanhos ? "preço alterado" : "", a.fotos?.length ? `${a.fotos.length} ${a.fotos.length > 1 ? "fotos reais" : "foto real"}` : ""].filter(Boolean).join(" · ")}
                    </small>
                  </span>
                  <Icon name="arrow" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function EditorPeca({ peca, ajuste, onSalvo, onFechar }: { peca: Peca; ajuste: Linha | null; onSalvo: (l: Linha | null) => void; onFechar: () => void }) {
  const inicial = (cm: number) => String(ajuste?.tamanhos?.find((t) => t.cm === cm)?.preco ?? peca.tamanhos.find((t) => t.cm === cm)!.preco);
  const [precos, setPrecos] = useState<Record<number, string>>(Object.fromEntries(peca.tamanhos.map((t) => [t.cm, inicial(t.cm)])));
  const [fotos, setFotos] = useState<ItemFoto[]>((ajuste?.fotos ?? []).map((src) => ({ chave: `s:${src}`, src })));
  const [estado, setEstado] = useState<"livre" | "salvando" | "ok">("livre");
  const [erro, setErro] = useState("");
  const [confirmarRestaurar, setConfirmarRestaurar] = useState(false);

  async function adicionar(lista: FileList | null) {
    if (!lista?.length) return;
    setErro("");
    const vagas = MAX_FOTOS - fotos.length;
    if (vagas <= 0) {
      setErro(`Cada peça pode ter até ${MAX_FOTOS} fotos.`);
      return;
    }
    const novas: ItemFoto[] = [];
    for (const arquivo of Array.from(lista).slice(0, vagas)) {
      try {
        const reduzida = await reduzirFoto(arquivo);
        novas.push({ chave: `n:${crypto.randomUUID()}`, src: URL.createObjectURL(reduzida), arquivo: reduzida });
      } catch {
        setErro("Não foi possível abrir uma das imagens. Use fotos JPG ou PNG.");
      }
    }
    if (lista.length > vagas) setErro(`Cada peça pode ter até ${MAX_FOTOS} fotos. Algumas ficaram de fora.`);
    setFotos((f) => [...f, ...novas]);
    setEstado("livre");
  }

  function remover(chave: string) {
    setFotos((f) => {
      const item = f.find((x) => x.chave === chave);
      if (item?.arquivo) URL.revokeObjectURL(item.src);
      return f.filter((x) => x.chave !== chave);
    });
    setEstado("livre");
  }

  function mover(chave: string, passo: number) {
    setFotos((f) => {
      const i = f.findIndex((x) => x.chave === chave);
      const j = i + passo;
      if (i < 0 || j < 0 || j >= f.length) return f;
      const copia = [...f];
      [copia[i], copia[j]] = [copia[j], copia[i]];
      return copia;
    });
    setEstado("livre");
  }

  async function salvar() {
    setErro("");
    const tamanhos = peca.tamanhos.map((t) => ({ cm: t.cm, preco: Number(precos[t.cm]) }));
    if (tamanhos.some((t) => !Number.isInteger(t.preco) || t.preco < 1)) {
      setErro("Preencha todos os preços com valores inteiros.");
      return;
    }
    if (tamanhos.some((t, i) => i > 0 && t.preco <= tamanhos[i - 1].preco)) {
      setErro("O preço precisa subir a cada tamanho maior.");
      return;
    }
    setEstado("salvando");
    const form = new FormData();
    form.set("peca", peca.id);
    form.set("tamanhos", JSON.stringify(tamanhos));
    const ordem: string[] = [];
    let n = 0;
    for (const f of fotos) {
      if (f.arquivo) {
        form.append("novas", f.arquivo);
        ordem.push(`n:${n}`);
        n += 1;
      } else {
        ordem.push(`s:${f.src}`);
      }
    }
    form.set("ordem", JSON.stringify(ordem));
    try {
      const r = await pedir<{ ajuste: Linha }>("/api/admin/pecas", { method: "POST", body: form });
      const salvas = r.ajuste.fotos ?? [];
      onSalvo(!r.ajuste.tamanhos && salvas.length === 0 ? null : r.ajuste);
      fotos.forEach((f) => f.arquivo && URL.revokeObjectURL(f.src));
      setFotos(salvas.map((src) => ({ chave: `s:${src}`, src })));
      setEstado("ok");
    } catch (e) {
      setErro((e as Error).message);
      setEstado("livre");
    }
  }

  async function restaurar() {
    setErro("");
    setEstado("salvando");
    try {
      await pedir(`/api/admin/pecas?peca=${encodeURIComponent(peca.id)}`, { method: "DELETE" });
      onSalvo(null);
      setPrecos(Object.fromEntries(peca.tamanhos.map((t) => [t.cm, String(t.preco)])));
      fotos.forEach((f) => f.arquivo && URL.revokeObjectURL(f.src));
      setFotos([]);
      setConfirmarRestaurar(false);
      setEstado("ok");
    } catch (e) {
      setErro((e as Error).message);
      setEstado("livre");
    }
  }

  return (
    <section className="bl-admin__panel" aria-label={`Editar ${peca.nome}`}>
      <button type="button" className="bl-admin__back" onClick={onFechar}>
        <Icon name="arrow" /> Voltar à busca
      </button>

      <div className="bl-admin__editor">
        <div className="bl-admin__media">
          <img src={fotos[0]?.src ?? peca.foto} alt={peca.nome} width={320} height={400} />
          <p className="bl-admin__tag">{fotos.length ? "Capa: foto real" : "Imagem do catálogo (PDF)"}</p>

          <div className="bl-admin__gallery">
            <p className="bl-admin__label">
              Fotos reais <small>{fotos.length}/{MAX_FOTOS}</small>
            </p>
            {fotos.length > 0 && (
              <ul className="bl-admin__thumbs-edit">
                {fotos.map((f, i) => (
                  <li key={f.chave}>
                    <img src={f.src} alt={`Foto ${i + 1}`} width={72} height={90} />
                    {i === 0 && <span className="bl-admin__cover">Capa</span>}
                    <div className="bl-admin__thumb-actions">
                      <button type="button" onClick={() => mover(f.chave, -1)} disabled={i === 0} aria-label={`Mover a foto ${i + 1} para a esquerda`}>
                        ‹
                      </button>
                      <button type="button" onClick={() => remover(f.chave)} aria-label={`Remover a foto ${i + 1}`}>
                        <Icon name="close" />
                      </button>
                      <button type="button" onClick={() => mover(f.chave, 1)} disabled={i === fotos.length - 1} aria-label={`Mover a foto ${i + 1} para a direita`}>
                        ›
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {fotos.length < MAX_FOTOS && (
              <label className="bl-btn bl-btn--ghost">
                <Icon name="camera" /> {fotos.length ? "Adicionar ângulos" : "Colocar fotos reais"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  hidden
                  onChange={(e) => {
                    adicionar(e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>
            )}
            <p className="bl-admin__muted bl-admin__hint">A primeira foto vira a capa no catálogo. As outras aparecem como ângulos na página da peça, junto com a imagem do catálogo.</p>
          </div>
        </div>

        <div className="bl-admin__form">
          <p className="bl-mono">{peca.codigo}</p>
          <h2>{peca.nome}</h2>
          <p className="bl-admin__muted">{peca.subtitulo}</p>

          <table className="bl-admin__table">
            <thead>
              <tr>
                <th scope="col">Tamanho</th>
                <th scope="col">Preço original</th>
                <th scope="col">Preço no site (R$)</th>
              </tr>
            </thead>
            <tbody>
              {peca.tamanhos.map((t) => (
                <tr key={t.cm}>
                  <td>{t.cm} cm</td>
                  <td>{formatarPreco(t.preco)}</td>
                  <td>
                    <input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      step={10}
                      value={precos[t.cm]}
                      aria-label={`Preço de ${t.cm} cm`}
                      onChange={(e) => {
                        setPrecos((p) => ({ ...p, [t.cm]: e.target.value }));
                        setEstado("livre");
                      }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {erro && (
            <p className="bl-rform__msg" role="alert">
              {erro}
            </p>
          )}
          {estado === "ok" && (
            <p className="bl-admin__ok" role="status">
              <Icon name="check" /> Salvo. O site mostra a mudança em até 1 minuto.
            </p>
          )}

          <div className="bl-admin__actions">
            <button type="button" className="bl-btn bl-btn--primary bl-btn--lg" disabled={estado === "salvando"} onClick={salvar}>
              {estado === "salvando" ? "Salvando…" : "Salvar"}
            </button>
            <a className="bl-btn bl-btn--ghost" href={`/peca/${peca.id}`} target="_blank" rel="noopener noreferrer">
              Ver no site
            </a>
          </div>

          {ajuste && (
            <div className="bl-admin__restore">
              {confirmarRestaurar ? (
                <>
                  <span>Voltar aos preços originais e tirar as fotos reais?</span>
                  <button type="button" className="bl-btn bl-admin__danger" disabled={estado === "salvando"} onClick={restaurar}>
                    Sim, restaurar
                  </button>
                  <button type="button" className="bl-btn bl-btn--ghost" onClick={() => setConfirmarRestaurar(false)}>
                    Cancelar
                  </button>
                </>
              ) : (
                <button type="button" className="bl-admin__link" onClick={() => setConfirmarRestaurar(true)}>
                  Restaurar o original
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
