"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { login, saveSession } from "@/lib/api";

const EMAIL_KEY = "ecosinos_email";

function Feature({ title, text }: { title: string; text: string }) {
  return (
    <li>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" opacity=".35" /><path d="M8 12.5l2.7 2.7L16 9.5" /></svg>
      <div><b>{title}</b><span>{text}</span></div>
    </li>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try { const e = localStorage.getItem(EMAIL_KEY); if (e) setEmail(e); } catch {}
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const session = await login(email.trim(), password);
      saveSession(session);
      try { remember ? localStorage.setItem(EMAIL_KEY, email.trim()) : localStorage.removeItem(EMAIL_KEY); } catch {}
      router.push("/");
    } catch (err: any) {
      setError(err.message || "Falha ao entrar.");
      setLoading(false);
    }
  }

  return (
    <div className="auth">
      <section className="auth-brand" aria-hidden={false}>
        <div className="logo">
          <i>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg>
          </i>
          EcoSinos
        </div>

        <div>
          <h2>Acompanhe a coleta seletiva em tempo real.</h2>
          <p>Painel de rastreamento do veículo de coleta: posição sobre os pontos cadastrados, histórico de trajetos e reprodução do percurso.</p>
          <ul className="auth-feats">
            <Feature title="Posição ao vivo" text="Atualizada a cada 3 segundos a partir do GPS do celular." />
            <Feature title="Replay de trajetos" text="Reveja cada percurso com perfil de velocidade e distância." />
            <Feature title="Operação offline" text="Pontos gravados sem sinal são sincronizados em lote e identificados no mapa." />
          </ul>
        </div>

        <div className="auth-foot">Projeto Final – Análise e Desenvolvimento de Sistemas · UNISINOS</div>

        <svg className="auth-route" viewBox="0 0 420 300" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 270 C 80 250, 90 160, 160 170 S 250 250, 290 150 S 360 60, 410 40" strokeDasharray="2 14" />
          <circle cx="160" cy="170" r="12" fill="#fff" stroke="none" />
          <circle cx="290" cy="150" r="12" fill="#fff" stroke="none" />
          <circle cx="410" cy="40" r="12" fill="#fff" stroke="none" />
        </svg>
      </section>

      <section className="auth-form-wrap">
        <form className="auth-form" onSubmit={onSubmit} noValidate>
          <h1>Entrar</h1>
          <p className="lead">Use o mesmo e-mail e senha do aplicativo EcoSinos.</p>

          <label className="field">
            <span>E-mail</span>
            <input className="input" type="email" autoComplete="username" placeholder="voce@exemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </label>

          <label className="field">
            <span>Senha</span>
            <div className="pw">
              <input className="input" type={show ? "text" : "password"} autoComplete="current-password" placeholder="Sua senha" value={password} onChange={(e) => setPassword(e.target.value)} required />
              <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Ocultar senha" : "Mostrar senha"}>{show ? "Ocultar" : "Mostrar"}</button>
            </div>
          </label>

          <label className="check">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Lembrar meu e-mail neste computador
          </label>

          {error && <div className="alert" role="alert">{error}</div>}

          <button className="btn block" disabled={loading || !email || !password}>{loading ? "Entrando..." : "Entrar"}</button>
          <p className="auth-note">A sessão expira em 1 hora, por segurança.</p>
        </form>
      </section>
    </div>
  );
}
