import type { Metadata } from "next";
import { Catalogo } from "@/components/Catalogo";
import { pecas } from "@/lib/pecas";

export const metadata: Metadata = {
  title: "Catálogo",
  description: "Busque entre todas as figures, bustos e dioramas da Bloom 3D Studio, com preço por tamanho.",
};

export default function CatalogoPage() {
  return (
    <section className="bl-section bl-catalog" aria-labelledby="catalogo-title">
      <div className="bl-catalog__head">
        <p className="bl-mono">Catálogo online</p>
        <h1 id="catalogo-title" className="bl-title">
          Todas as <em>peças.</em>
        </h1>
        <p>
          {pecas.length.toLocaleString("pt-BR")} figures, bustos e dioramas com preço por tamanho. Filtre por coleção, universo, tipo, tamanho ou preço.
        </p>
      </div>
      <Catalogo />
    </section>
  );
}
