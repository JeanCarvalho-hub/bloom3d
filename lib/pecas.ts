import dados from "./pecas.json";

export type Tipo = "figure" | "busto" | "diorama";

export type Peca = {
  id: string;
  codigo: string;
  nome: string;
  subtitulo: string;
  universo: string;
  colecao: string;
  tipo: Tipo;
  tamanhos: { cm: number; preco: number }[];
  aPartirDe: number;
  foto: string;
  fotoReal: boolean;
  galeria: { src: string; real: boolean }[];
};

export type Ajuste = { tamanhos?: { cm: number; preco: number }[] | null; fotos?: string[] | null };

export type Ajustes = Record<string, Ajuste>;

type Bruto = { id: string; c: string; n: string; s: string; f: string; k: string; t: string; p: number[][] };

export const pecas: Peca[] = (dados as Bruto[]).map((b) => {
  const tamanhos = b.p.map(([cm, preco]) => ({ cm, preco })).sort((a, z) => a.cm - z.cm);
  return {
    id: b.id,
    codigo: b.c,
    nome: b.n,
    subtitulo: b.s,
    universo: b.f,
    colecao: b.k,
    tipo: b.t as Tipo,
    tamanhos,
    aPartirDe: Math.min(...tamanhos.map((t) => t.preco)),
    foto: `/pecas/${b.id}.webp`,
    fotoReal: false,
    galeria: [{ src: `/pecas/${b.id}.webp`, real: false }],
  };
});

const porId = new Map(pecas.map((p) => [p.id, p]));

export function aplicarAjuste(peca: Peca, ajuste?: Ajuste): Peca {
  if (!ajuste) return peca;
  const precos = new Map((ajuste.tamanhos ?? []).map((t) => [t.cm, t.preco]));
  const reais = (ajuste.fotos ?? []).filter(Boolean);
  const tamanhos = peca.tamanhos.map((t) => ({ cm: t.cm, preco: precos.get(t.cm) ?? t.preco }));
  return {
    ...peca,
    tamanhos,
    aPartirDe: Math.min(...tamanhos.map((t) => t.preco)),
    foto: reais[0] ?? peca.foto,
    fotoReal: reais.length > 0,
    galeria: [...reais.map((src) => ({ src, real: true })), ...peca.galeria],
  };
}

export function comAjustes(lista: Peca[], ajustes: Ajustes) {
  return lista.map((p) => aplicarAjuste(p, ajustes[p.id]));
}

export const tipos: { id: Tipo; nome: string }[] = [
  { id: "figure", nome: "Figures" },
  { id: "busto", nome: "Bustos" },
  { id: "diorama", nome: "Dioramas" },
];

export const universos = Array.from(new Set(pecas.map((p) => p.universo))).sort((a, b) => a.localeCompare(b, "pt-BR"));

export const tamanhosDisponiveis = Array.from(new Set(pecas.flatMap((p) => p.tamanhos.map((t) => t.cm)))).sort((a, b) => a - b);

export const faixasPreco = [
  { id: "ate-300", nome: "Até R$ 300", min: 0, max: 300 },
  { id: "300-500", nome: "R$ 300 a R$ 500", min: 300, max: 500 },
  { id: "500-800", nome: "R$ 500 a R$ 800", min: 500, max: 800 },
  { id: "800-mais", nome: "Acima de R$ 800", min: 800, max: Infinity },
];

export function pecaPorId(id: string, ajustes?: Ajustes) {
  const peca = porId.get(id);
  return peca && ajustes ? aplicarAjuste(peca, ajustes[id]) : peca;
}

export function normalizar(texto: string) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function imagemPeca(id: string) {
  return `/pecas/${id}.webp`;
}

export function faixaTamanho(p: Peca) {
  const menor = p.tamanhos[0]?.cm;
  const maior = p.tamanhos[p.tamanhos.length - 1]?.cm;
  return menor === maior ? `${menor} cm` : `${menor} a ${maior} cm`;
}

export function nomeTipo(tipo: Tipo) {
  return tipo === "busto" ? "Busto" : tipo === "diorama" ? "Diorama" : "Figure";
}
