"use client";

import { createContext, useContext } from "react";
import type { Ajustes } from "@/lib/pecas";

const Ctx = createContext<Ajustes>({});

export function AjustesProvider({ ajustes, children }: { ajustes: Ajustes; children: React.ReactNode }) {
  return <Ctx.Provider value={ajustes}>{children}</Ctx.Provider>;
}

export function useAjustes() {
  return useContext(Ctx);
}
