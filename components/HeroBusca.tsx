"use client";

import { useState } from "react";
import { Icon } from "./Icons";

const sugestoes = ["Goku", "Itachi", "Luffy", "Spider-Man", "Kratos"];

export function HeroBusca() {
  const [q, setQ] = useState("");

  function buscar(termo: string) {
    const t = termo.trim();
    window.location.href = t ? `/catalogo?q=${encodeURIComponent(t)}` : "/catalogo";
  }

  return (
    <div className="bl-herosearch">
      <form
        className="bl-herosearch__form"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          buscar(q);
        }}
      >
        <Icon name="search" />
        <label htmlFor="hero-busca" className="bl-sr">
          Buscar personagem
        </label>
        <input id="hero-busca" type="search" placeholder="Qual personagem você procura?" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" />
        <button type="submit" className="bl-btn bl-btn--primary">
          Buscar
        </button>
      </form>
      <p className="bl-herosearch__tips">
        <span>Populares:</span>
        {sugestoes.map((s) => (
          <button key={s} type="button" onClick={() => buscar(s)}>
            {s}
          </button>
        ))}
      </p>
    </div>
  );
}
