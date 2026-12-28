import type { Metadata } from "next";
import { AdminLogin, AdminPainel } from "@/components/Admin";
import { adminConfigurado, autorizado } from "@/lib/admin";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Painel",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  if (!adminConfigurado()) {
    return (
      <section className="bl-section bl-admin">
        <div className="bl-admin__login">
          <p className="bl-mono">Área restrita</p>
          <h1 className="bl-title">
            Painel da <em>loja.</em>
          </h1>
          <p className="bl-admin__muted">
            O painel ainda não foi ativado. Configure o Supabase e a variável ADMIN_SENHA (veja o README do projeto) e publique o site de novo.
          </p>
        </div>
      </section>
    );
  }

  return <section className="bl-section bl-admin">{(await autorizado()) ? <AdminPainel /> : <AdminLogin />}</section>;
}
