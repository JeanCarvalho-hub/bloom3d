import type { Ajustes } from "./pecas";
import { supabase, supabaseConfigurado } from "./supabase";

export const TAG_AJUSTES = "ajustes";

type Linha = { peca_id: string; tamanhos: { cm: number; preco: number }[] | null; fotos: string[] | null };

export async function carregarAjustes(): Promise<Ajustes> {
  if (!supabaseConfigurado()) return {};
  try {
    const r = await supabase("/rest/v1/pecas_ajustes?select=peca_id,tamanhos,fotos", {
      cache: "force-cache",
      next: { tags: [TAG_AJUSTES], revalidate: 3600 },
    });
    if (!r.ok) return {};
    const linhas = (await r.json()) as Linha[];
    const ajustes: Ajustes = {};
    for (const l of linhas) ajustes[l.peca_id] = { tamanhos: l.tamanhos, fotos: l.fotos };
    return ajustes;
  } catch {
    return {};
  }
}
