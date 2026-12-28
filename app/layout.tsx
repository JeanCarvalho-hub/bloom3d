import type { Metadata, Viewport } from "next";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "@fontsource/manrope/800.css";
import "@fontsource/playfair-display/600-italic.css";
import "@fontsource/dm-mono/400.css";
import "@fontsource/dm-mono/500.css";
import { AjustesProvider } from "@/components/Ajustes";
import { Header } from "@/components/Header";
import { Icon } from "@/components/Icons";
import { ListaProvider } from "@/components/Lista";
import { ScrollEffects } from "@/components/ScrollEffects";
import { carregarAjustes } from "@/lib/ajustes";
import { colecoes, loja, whatsappLink } from "@/lib/loja";
import "./globals.css";

const description =
  "Figures, bustos e dioramas impressos em 3D na resina, com acabamento manual e pintura no pincel. Busque seu personagem e encomende pelo WhatsApp.";

export const metadata: Metadata = {
  metadataBase: new URL(loja.url),
  title: { default: "Bloom 3D Studio | Figures em resina pintadas à mão", template: "%s | Bloom 3D Studio" },
  description,
  openGraph: { type: "website", locale: "pt_BR", siteName: loja.nome, description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0c0b10",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const ajustes = await carregarAjustes();
  const ano = new Date().getFullYear();
  return (
    <html lang="pt-BR">
      <body>
        <AjustesProvider ajustes={ajustes}>
        <ListaProvider>
          <a className="bl-skip" href="#conteudo">
            Pular para o conteúdo
          </a>
          <Header />
          <main id="conteudo">{children}</main>

          <footer id="rodape" className="bl-footer">
            <div className="bl-footer__inner">
              <div className="bl-footer__brand">
                <img src="/logo.webp" alt="Bloom 3D Studio" width={96} height={96} loading="lazy" />
                <p>Impressão 3D em resina · acabamento manual · pintura no pincel.</p>
                <p className="bl-footer__place">
                  {loja.regiao}. {loja.envio}.
                </p>
                <ul className="bl-pay" aria-label="Formas de pagamento">
                  <li>
                    <Icon name="pix" /> Pix
                  </li>
                  <li>
                    <Icon name="card" /> Cartão de crédito
                  </li>
                  <li>
                    <Icon name="clock" /> {loja.prazo}
                  </li>
                </ul>
              </div>
              <nav aria-label="Coleções">
                <p className="bl-mono">Coleções</p>
                <ul>
                  {colecoes.map((c) => (
                    <li key={c.id}>
                      <a href={`/catalogo?colecao=${c.id}`}>{c.curto}</a>
                    </li>
                  ))}
                </ul>
              </nav>
              <div>
                <p className="bl-mono">Contato</p>
                <ul>
                  <li>
                    <a href={whatsappLink()} target="_blank" rel="noopener noreferrer">
                      <Icon name="whatsapp" /> {loja.whatsappExibicao}
                    </a>
                  </li>
                  <li>
                    <a href={loja.instagram} target="_blank" rel="noopener noreferrer">
                      <Icon name="instagram" /> {loja.instagramUser}
                    </a>
                  </li>
                </ul>
              </div>
            </div>
            <div className="bl-footer__bottom">
              <p>
                © {ano} {loja.nome}
              </p>
              <p>Imagens ilustrativas dos modelos. Valores confirmados no atendimento.</p>
            </div>
          </footer>

          <a className="bl-float" href={whatsappLink()} target="_blank" rel="noopener noreferrer" aria-label="Falar no WhatsApp">
            <Icon name="whatsapp" />
          </a>
          <ScrollEffects />
        </ListaProvider>
        </AjustesProvider>
      </body>
    </html>
  );
}
