import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { autorizado } from "@/lib/admin";
import { TAG_AJUSTES } from "@/lib/ajustes";
import { pecaPorId } from "@/lib/pecas";
import { apagarArquivos, supabase, urlPublica } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const BUCKET = "pecas";
const TIPOS = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 2 * 1024 * 1024;
const MAX_FOTOS = 8;

type Linha = { peca_id: string; tamanhos: { cm: number; preco: number }[] | null; fotos: string[] | null; updated_at: string };

const negado = () => NextResponse.json({ erro: "Entre no painel de novo." }, { status: 401 });

async function linhaAtual(id: string) {
  const r = await supabase(`/rest/v1/pecas_ajustes?peca_id=eq.${encodeURIComponent(id)}&select=peca_id,tamanhos,fotos,updated_at`, { cache: "no-store" });
  if (!r.ok) return null;
  const linhas = (await r.json()) as Linha[];
  return linhas[0] ?? null;
}

export async function GET() {
  if (!(await autorizado())) return negado();
  const r = await supabase("/rest/v1/pecas_ajustes?select=peca_id,tamanhos,fotos,updated_at&order=updated_at.desc", { cache: "no-store" });
  if (!r.ok) return NextResponse.json({ erro: "Não foi possível carregar as alterações." }, { status: 502 });
  return NextResponse.json({ ajustes: await r.json() }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  if (!(await autorizado())) return negado();
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ erro: "Não foi possível ler o envio." }, { status: 400 });
  }

  const id = String(form.get("peca") ?? "");
  const peca = pecaPorId(id);
  if (!peca) return NextResponse.json({ erro: "Peça não encontrada." }, { status: 400 });

  let precos: { cm: number; preco: number }[];
  let ordem: string[];
  try {
    precos = JSON.parse(String(form.get("tamanhos") ?? "[]"));
    ordem = JSON.parse(String(form.get("ordem") ?? "[]"));
  } catch {
    return NextResponse.json({ erro: "Dados inválidos." }, { status: 400 });
  }
  if (!Array.isArray(ordem) || ordem.some((o) => typeof o !== "string")) return NextResponse.json({ erro: "Dados inválidos." }, { status: 400 });

  const tamanhos = peca.tamanhos.map((t) => {
    const novo = precos.find((p) => p.cm === t.cm);
    return { cm: t.cm, preco: novo ? Number(novo.preco) : t.preco };
  });
  if (tamanhos.some((t) => !Number.isInteger(t.preco) || t.preco < 1 || t.preco > 100000)) {
    return NextResponse.json({ erro: "Use valores inteiros entre R$ 1 e R$ 100.000." }, { status: 400 });
  }
  if (tamanhos.some((t, i) => i > 0 && t.preco <= tamanhos[i - 1].preco)) {
    return NextResponse.json({ erro: "O preço precisa subir a cada tamanho maior." }, { status: 400 });
  }
  const mudouPreco = tamanhos.some((t, i) => t.preco !== peca.tamanhos[i].preco);

  const arquivos = form.getAll("novas").filter((f): f is File => f instanceof File && f.size > 0);
  if (ordem.length > MAX_FOTOS) return NextResponse.json({ erro: `Use no máximo ${MAX_FOTOS} fotos por peça.` }, { status: 400 });
  for (const arquivo of arquivos) {
    if (!TIPOS.has(arquivo.type)) return NextResponse.json({ erro: "As fotos precisam ser JPG, PNG ou WebP." }, { status: 400 });
    if (arquivo.size > MAX_BYTES) return NextResponse.json({ erro: "Uma das fotos ficou grande demais." }, { status: 400 });
  }

  const atual = await linhaAtual(id);
  const salvas = atual?.fotos ?? [];
  const enviadas: string[] = [];
  for (const arquivo of arquivos) {
    const ext = arquivo.type === "image/png" ? "png" : arquivo.type === "image/webp" ? "webp" : "jpg";
    const caminho = `${id}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    const up = await supabase(`/storage/v1/object/${BUCKET}/${caminho}`, {
      method: "POST",
      headers: { "Content-Type": arquivo.type, "x-upsert": "false" },
      body: Buffer.from(await arquivo.arrayBuffer()),
    });
    if (!up.ok) {
      await apagarArquivos(BUCKET, enviadas);
      return NextResponse.json({ erro: "Não foi possível enviar as fotos." }, { status: 502 });
    }
    enviadas.push(urlPublica(BUCKET, caminho));
  }

  const fotos: string[] = [];
  for (const item of ordem) {
    if (item.startsWith("s:") && salvas.includes(item.slice(2))) fotos.push(item.slice(2));
    if (item.startsWith("n:")) {
      const url = enviadas[Number(item.slice(2))];
      if (url) fotos.push(url);
    }
  }
  const removidas = salvas.filter((u) => !fotos.includes(u));
  const naoUsadas = enviadas.filter((u) => !fotos.includes(u));

  if (!mudouPreco && fotos.length === 0) {
    const del = await supabase(`/rest/v1/pecas_ajustes?peca_id=eq.${encodeURIComponent(id)}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
    if (!del.ok) return NextResponse.json({ erro: "Não foi possível salvar." }, { status: 502 });
  } else {
    const r = await supabase("/rest/v1/pecas_ajustes?on_conflict=peca_id", {
      method: "POST",
      headers: { "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ peca_id: id, tamanhos: mudouPreco ? tamanhos : null, fotos, updated_at: new Date().toISOString() }),
    });
    if (!r.ok) {
      await apagarArquivos(BUCKET, enviadas);
      return NextResponse.json({ erro: "Não foi possível salvar." }, { status: 502 });
    }
  }

  await apagarArquivos(BUCKET, [...removidas, ...naoUsadas]);
  revalidateTag(TAG_AJUSTES);
  return NextResponse.json({ ok: true, ajuste: { peca_id: id, tamanhos: mudouPreco ? tamanhos : null, fotos } });
}

export async function DELETE(req: Request) {
  if (!(await autorizado())) return negado();
  const id = new URL(req.url).searchParams.get("peca") ?? "";
  if (!pecaPorId(id)) return NextResponse.json({ erro: "Peça não encontrada." }, { status: 400 });
  const atual = await linhaAtual(id);
  const r = await supabase(`/rest/v1/pecas_ajustes?peca_id=eq.${encodeURIComponent(id)}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
  if (!r.ok) return NextResponse.json({ erro: "Não foi possível restaurar." }, { status: 502 });
  await apagarArquivos(BUCKET, atual?.fotos ?? []);
  revalidateTag(TAG_AJUSTES);
  return NextResponse.json({ ok: true });
}
