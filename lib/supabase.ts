const URL_SUPABASE = process.env.SUPABASE_URL;
const CHAVE = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function supabaseConfigurado() {
  return Boolean(URL_SUPABASE && CHAVE);
}

export function supabase(caminho: string, init: RequestInit & { next?: { tags?: string[]; revalidate?: number } } = {}) {
  const headers = new Headers(init.headers);
  headers.set("apikey", CHAVE!);
  headers.set("Authorization", `Bearer ${CHAVE}`);
  return fetch(`${URL_SUPABASE}${caminho}`, { ...init, headers });
}

export function urlPublica(bucket: string, caminho: string) {
  return `${URL_SUPABASE}/storage/v1/object/public/${bucket}/${caminho}`;
}

export function caminhoDaUrl(bucket: string, url: string) {
  const prefixo = `${URL_SUPABASE}/storage/v1/object/public/${bucket}/`;
  return url.startsWith(prefixo) ? url.slice(prefixo.length) : null;
}

export async function apagarArquivos(bucket: string, urls: string[]) {
  const caminhos = urls.map((u) => caminhoDaUrl(bucket, u)).filter((c): c is string => Boolean(c));
  if (!caminhos.length) return;
  await supabase(`/storage/v1/object/${bucket}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prefixes: caminhos }),
  }).catch(() => null);
}
