const desenhos: Record<string, React.ReactNode> = {
  arquivo: (
    <>
      <path d="M24 5 7 14.5v19L24 43l17-9.5v-19z" />
      <path d="M7 14.5 24 24l17-9.5" />
      <path d="M24 24v19" />
      <path d="M15.5 9.8 32.5 19.2" strokeDasharray="2 3" />
    </>
  ),
  camadas: (
    <>
      <path d="M24 6 6 15l18 9 18-9z" />
      <path d="M6 22.5 24 31.5l18-9" />
      <path d="M6 30 24 39l18-9" />
      <path d="M14 11v6M34 11v6" strokeDasharray="1.5 2.5" />
    </>
  ),
  impressora: (
    <>
      <path d="M9 5h30v8H9z" />
      <path d="M24 13v11" />
      <path d="M16 24h16" />
      <path d="M19 24v4.5c0 2.8 2.2 5 5 5s5-2.2 5-5V24" />
      <path d="M7 36h34v7H7z" />
      <path d="M13 39.5h22" strokeDasharray="2 2.5" />
    </>
  ),
  cura: (
    <>
      <path d="M24 17a7 7 0 1 1 0 14 7 7 0 0 1 0-14z" />
      <path d="M24 5v5M24 38v5M5 24h5M38 24h5M10.6 10.6l3.5 3.5M33.9 33.9l3.5 3.5M10.6 37.4l3.5-3.5M33.9 14.1l3.5-3.5" />
    </>
  ),
  lixa: (
    <>
      <path d="m27 7 14 14-17.5 17.5a3 3 0 0 1-4.2 0l-9.8-9.8a3 3 0 0 1 0-4.2z" />
      <path d="m21.5 12.5 14 14M17 17l3 3M13.5 21.5l3 3M22 22l3 3" />
      <path d="M6 42h14" />
    </>
  ),
  pincel: (
    <>
      <path d="M36.5 6.5a3.5 3.5 0 0 1 5 5L25 28l-5-5z" />
      <path d="M20 23c-3.6 0-6.2 2.6-6.2 6.2 0 2.7-1.5 4.2-3.3 5 2.4 1.4 5.2 1.8 7.7 1.8 4.2 0 7.3-3.3 7.3-7" />
      <path d="M8 42h16" strokeDasharray="2 3" />
    </>
  ),
};

export function EtapaIcone({ nome }: { nome: string }) {
  return (
    <svg className="bl-draw" viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {desenhos[nome]}
    </svg>
  );
}
