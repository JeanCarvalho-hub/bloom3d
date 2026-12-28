"use client";

import { useEffect, useState } from "react";
import { BotaoLista } from "./Lista";
import { Icon } from "./Icons";

const links = [
  { href: "/catalogo", label: "Catálogo" },
  { href: "/#colecoes", label: "Coleções" },
  { href: "/#fabricacao", label: "Como fazemos" },
  { href: "/#contato", label: "Contato" },
];

export function Header() {
  const [aberto, setAberto] = useState(false);
  const [rolou, setRolou] = useState(false);

  useEffect(() => {
    function onScroll() {
      setRolou(window.scrollY > 12);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!aberto) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setAberto(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [aberto]);

  return (
    <header className={`bl-header ${rolou ? "is-scrolled" : ""}`}>
      <div className="bl-header__inner">
        <a className="bl-brand" href="/" aria-label="Bloom 3D Studio, página inicial">
          <img src="/logo.webp" alt="" width={40} height={40} />
          <span>
            <span>
              Bloom <b>3D</b>
            </span>
            <small>Studio</small>
          </span>
        </a>

        <nav className="bl-nav" aria-label="Principal">
          <ul>
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="bl-header__actions">
          <a className="bl-iconbtn bl-header__search" href="/catalogo#busca" aria-label="Buscar peças">
            <Icon name="search" />
          </a>
          <BotaoLista />
          <button
            type="button"
            className="bl-iconbtn bl-header__toggle"
            aria-expanded={aberto}
            aria-controls="menu-mobile"
            aria-label={aberto ? "Fechar menu" : "Abrir menu"}
            onClick={() => setAberto((v) => !v)}
          >
            <Icon name={aberto ? "close" : "menu"} />
          </button>
        </div>
      </div>

      <nav id="menu-mobile" className={`bl-mobile ${aberto ? "is-open" : ""}`} aria-label="Menu">
        <ul>
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={() => setAberto(false)}>
                {l.label} <Icon name="arrow" />
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
