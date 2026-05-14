import { useState, useRef, useEffect } from "react";
import * as XLSX from "xlsx";

const DEMO_DATA = [
  { nome: "ANA PAULA CHAVES SOARES", meta: 2535.14 },
  { nome: "CARLA LETICIA SILVA ANDRADE", meta: 2648.30 },
  { nome: "ELISANGELA SATURNINO", meta: 3746.85 },
  { nome: "Fagner Magalhaes Fontes", meta: 171.87 },
  { nome: "Felipe Pereira Amaral", meta: 3424.36 },
  { nome: "Géssica dos Santos Araújo", meta: 564.33 },
  { nome: "IASMIN DOS SANTOS", meta: -32.09 },
  { nome: "Iraci Santana Santos", meta: 2138.14 },
  { nome: "LUCAS PINA DOS SANTOS", meta: 1540.62 },
  { nome: "MARIA ANA DE JESUS DOS SANTOS C", meta: 1888.24 },
  { nome: "ROGERIO DOS SANTOS", meta: 46.98 },
  { nome: "ROSEMARY DE JESUS SANTOS C", meta: 2500.02 },
  { nome: "TATIANE SOUZA FERNANDES", meta: 3239.78 },
  { nome: "THAIS DE JESUS DOS SANTOS", meta: 494.30 },
  { nome: "YANNI SANTOS GOTARDO", meta: 338.76 },
];

// Cache em memória: chave "nome|data" → { texto, ref }
const versiculoCache = {};

function gerarSenha(nome) {
  const p = nome.trim().split(/\s+/);
  return `${p[0].toLowerCase()}${p[p.length - 1].toLowerCase()}123`;
}

function getInitials(nome) {
  return nome.trim().split(/\s+/).slice(0, 2).map(p => p[0].toUpperCase()).join("");
}

function getStatus(meta) {
  if (meta >= 3000) return { label: "Excelente", color: "#22c55e", bg: "#dcfce7" };
  if (meta >= 2000) return { label: "Ótimo",     color: "#3b82f6", bg: "#dbeafe" };
  if (meta >= 1000) return { label: "Bom",       color: "#f59e0b", bg: "#fef3c7" };
  if (meta >= 0)    return { label: "Atenção",   color: "#f97316", bg: "#ffedd5" };
  return              { label: "Negativo",  color: "#ef4444", bg: "#fee2e2" };
}

function hashSeed(nome, data) {
  const s = nome.toLowerCase().replace(/\s+/g, "") + data;
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

async function buscarVersiculoIA(nome, data) {
  const key = `${nome}|${data}`;
  if (versiculoCache[key]) return versiculoCache[key];

  const semente = hashSeed(nome, data);
  const primeiro = nome.trim().split(/\s+/)[0];

  const prompt = `Você é um assistente cristão. Escolha UM versículo bíblico real para ${primeiro} no dia ${data}.

Use a semente ${semente} para variar — sementes altas exploram livros menos comuns da Bíblia.
O versículo deve ser motivador e encorajador para o dia de trabalho.
Explore toda a Bíblia: Salmos, Provérbios, Isaías, Jeremias, Josué, Gênesis, Deuteronômio, João, Romanos, Efésios, Filipenses, Colossenses, Hebreus, Apocalipse, etc.
NUNCA use Filipenses 4:13 ou João 3:16.

Responda APENAS com JSON puro, sem markdown, sem texto extra:
{"texto":"versículo completo aqui","ref":"Livro capítulo:versículo"}`;

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 300,
        messages: [{ role: "user", content: prompt }],
      }),
    });
    const json = await res.json();
    const raw = json.content?.map(b => b.text || "").join("").trim();
    const clean = raw.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);
    if (parsed.texto && parsed.ref) {
      versiculoCache[key] = parsed;
      return parsed;
    }
  } catch (_) {}

  return { texto: "O Senhor é o meu pastor e nada me faltará.", ref: "Salmos 23:1" };
}

// ── Componente versículo com shimmer ────────────────────────────
function VersiculoCard({ nome, data }) {
  const [v, setV] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    buscarVersiculoIA(nome, data).then(r => { setV(r); setLoading(false); });
  }, [nome, data]);

  return (
    <div style={{
      background: "linear-gradient(135deg,rgba(30,41,59,0.9),rgba(15,23,42,0.8))",
      backdropFilter: "blur(20px)", border: "1px solid rgba(167,139,250,0.25)",
      borderRadius: "20px", padding: "24px", marginBottom: "16px",
      boxShadow: "0 8px 32px rgba(0,0,0,0.3)", position: "relative",
      overflow: "hidden", minHeight: "110px"
    }}>
      <div style={{
        position: "absolute", top: "-8px", left: "16px", fontSize: "80px",
        color: "rgba(167,139,250,0.10)", fontFamily: "Georgia,serif",
        lineHeight: 1, pointerEvents: "none", userSelect: "none"
      }}>"</div>

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
          <span style={{ fontSize: "16px" }}>✝️</span>
          <span style={{ color: "#a78bfa", fontSize: "11px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1.5px" }}>
            Versículo do Dia
          </span>
          {loading && (
            <div style={{
              marginLeft: "auto", width: "14px", height: "14px", borderRadius: "50%",
              border: "2px solid rgba(167,139,250,0.25)", borderTopColor: "#a78bfa",
              animation: "spin .8s linear infinite"
            }} />
          )}
        </div>

        {loading ? (
          [95, 80, 55].map((w, i) => (
            <div key={i} style={{
              height: "13px", borderRadius: "6px", marginBottom: "9px",
              width: `${w}%`,
              background: "linear-gradient(90deg,rgba(167,139,250,0.07) 25%,rgba(167,139,250,0.18) 50%,rgba(167,139,250,0.07) 75%)",
              backgroundSize: "200% 100%", animation: `shimmer 1.4s infinite ${i * 0.1}s`
            }} />
          ))
        ) : (
          <>
            <p style={{ color: "#e2e8f0", fontSize: "15px", lineHeight: "1.75", margin: "0 0 14px", fontStyle: "italic", fontFamily: "Georgia,serif" }}>
              "{v.texto}"
            </p>
            <p style={{ color: "#a78bfa", fontSize: "12px", fontWeight: "700", margin: 0, textAlign: "right", letterSpacing: "0.5px" }}>
              — {v.ref}
            </p>
          </>
        )}
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
      `}</style>
    </div>
  );
}

// ── App principal ────────────────────────────────────────────────
export default function App() {
  const [usuarios, setUsuarios] = useState(DEMO_DATA);
  const [tela, setTela] = useState("login");
  const [usuarioLogado, setUsuarioLogado] = useState(null);
  const [loginInput, setLoginInput] = useState("");
  const [senhaInput, setSenhaInput] = useState("");
  const [erro, setErro] = useState("");
  const [uploading, setUploading] = useState(false);
  const [adminSenha, setAdminSenha] = useState("");
  const [erroAdmin, setErroAdmin] = useState("");
  const [mostraAdmin, setMostraAdmin] = useState(false);
  const fileRef = useRef();

  const hoje = new Date().toLocaleDateString("pt-BR", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  const dataHoje = new Date().toISOString().slice(0, 10);

  function handleLogin() {
    setErro("");
    const loginLimpo = loginInput.trim().toLowerCase();
    const u = usuarios.find(u => u.nome.trim().split(/\s+/)[0].toLowerCase() === loginLimpo);
    if (!u) { setErro("Usuário não encontrado."); return; }
    if (senhaInput !== gerarSenha(u.nome)) { setErro("Senha incorreta."); return; }
    setUsuarioLogado(u); setTela("painel");
    setLoginInput(""); setSenhaInput("");
  }

  function handleAdmin() {
    if (adminSenha === "admin2024") {
      setTela("admin"); setMostraAdmin(false); setAdminSenha(""); setErroAdmin("");
    } else setErroAdmin("Senha incorreta.");
  }

  function handleArquivo(e) {
    const file = e.target.files[0]; if (!file) return;
    setUploading(true);
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const wb = XLSX.read(evt.target.result, { type: "binary" });
        const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1 });
        const novos = rows.filter(r => r[0] && r[1] !== undefined)
          .map(r => ({ nome: String(r[0]).trim(), meta: parseFloat(r[1]) || 0 }));
        if (novos.length > 0) { setUsuarios(novos); alert(`✅ ${novos.length} usuários carregados!`); }
        else alert("Nenhum dado encontrado.");
      } catch { alert("Erro ao ler o arquivo."); }
      setUploading(false);
    };
    reader.readAsBinaryString(file);
    e.target.value = "";
  }

  const inp = {
    width: "100%", boxSizing: "border-box", padding: "12px 16px",
    background: "rgba(15,23,42,0.6)", border: "1px solid rgba(99,102,241,0.3)",
    borderRadius: "10px", color: "#f1f5f9", fontSize: "15px", outline: "none"
  };
  const lbl = { color: "#94a3b8", fontSize: "12px", fontWeight: "600", letterSpacing: "1px", textTransform: "uppercase", display: "block", marginBottom: "8px" };

  // ── LOGIN ──────────────────────────────────────────────────────
  if (tela === "login") return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg,#0f172a 0%,#1e293b 50%,#0f172a 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Georgia,serif", padding: "20px" }}>
      <div style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        {[...Array(6)].map((_, i) => (
          <div key={i} style={{ position: "absolute", borderRadius: "50%", background: "radial-gradient(circle,rgba(99,102,241,0.08) 0%,transparent 70%)", width: `${300+i*100}px`, height: `${300+i*100}px`, top: `${[10,60,30,70,20,80][i]}%`, left: `${[20,70,50,10,80,40][i]}%`, transform: "translate(-50%,-50%)" }} />
        ))}
      </div>

      <div style={{ width: "100%", maxWidth: "400px", position: "relative" }}>
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{ width: "72px", height: "72px", borderRadius: "20px", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "16px", boxShadow: "0 0 40px rgba(99,102,241,0.4)" }}>
            <span style={{ fontSize: "32px" }}>🎯</span>
          </div>
          <h1 style={{ color: "#f1f5f9", fontSize: "26px", margin: "0 0 6px", fontWeight: "700", letterSpacing: "-0.5px" }}>Painel de Metas</h1>
          <p style={{ color: "#64748b", fontSize: "14px", margin: 0 }}>Acesse sua meta diária</p>
        </div>

        <div style={{ background: "rgba(30,41,59,0.8)", backdropFilter: "blur(20px)", border: "1px solid rgba(99,102,241,0.2)", borderRadius: "20px", padding: "32px", boxShadow: "0 25px 60px rgba(0,0,0,0.4)" }}>
          <div style={{ marginBottom: "20px" }}>
            <label style={lbl}>Usuário</label>
            <input value={loginInput} onChange={e => setLoginInput(e.target.value)} onKeyDown={e => e.key === "Enter" && handleLogin()} placeholder="Seu primeiro nome" style={inp} />
          </div>
          <div style={{ marginBottom: "24px" }}>
            <label style={lbl}>Senha</label>
            <input type="password" value={senhaInput} onChange={e => setSenhaInput(e.target.value)} onKeyDown={e => e.key === "Enter" && handleLogin()} placeholder="••••••••" style={inp} />
          </div>

          {erro && <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "8px", padding: "10px 14px", marginBottom: "16px", color: "#fca5a5", fontSize: "13px" }}>⚠️ {erro}</div>}

          <button onClick={handleLogin} style={{ width: "100%", padding: "14px", borderRadius: "10px", border: "none", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "white", fontSize: "15px", fontWeight: "700", cursor: "pointer", boxShadow: "0 4px 20px rgba(99,102,241,0.4)", letterSpacing: "0.5px" }}>
            Entrar
          </button>

          <div style={{ marginTop: "20px", padding: "12px 14px", background: "rgba(99,102,241,0.08)", borderRadius: "8px", border: "1px solid rgba(99,102,241,0.15)" }}>
            <p style={{ color: "#94a3b8", fontSize: "11px", margin: 0, lineHeight: "1.6" }}>
              💡 <strong style={{ color: "#a5b4fc" }}>Senha padrão:</strong> primeironome + últimonome + 123<br />
              Ex: <em>Ana Paula Santos</em> → <em>anasantos123</em>
            </p>
          </div>
        </div>

        <div style={{ textAlign: "center", marginTop: "20px" }}>
          <button onClick={() => setMostraAdmin(!mostraAdmin)} style={{ background: "none", border: "none", color: "#475569", fontSize: "12px", cursor: "pointer", textDecoration: "underline" }}>
            Acesso Administrador
          </button>
        </div>

        {mostraAdmin && (
          <div style={{ marginTop: "12px", background: "rgba(30,41,59,0.9)", border: "1px solid rgba(99,102,241,0.2)", borderRadius: "12px", padding: "20px" }}>
            <input type="password" value={adminSenha} onChange={e => setAdminSenha(e.target.value)} onKeyDown={e => e.key === "Enter" && handleAdmin()} placeholder="Senha do administrador"
              style={{ ...inp, fontSize: "14px", marginBottom: "10px" }} />
            {erroAdmin && <p style={{ color: "#fca5a5", fontSize: "12px", margin: "0 0 8px" }}>{erroAdmin}</p>}
            <button onClick={handleAdmin} style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "none", background: "rgba(99,102,241,0.3)", color: "#a5b4fc", fontSize: "13px", fontWeight: "600", cursor: "pointer" }}>
              Entrar como Admin
            </button>
            <p style={{ color: "#475569", fontSize: "11px", textAlign: "center", margin: "8px 0 0" }}>Senha padrão: admin2024</p>
          </div>
        )}
      </div>
    </div>
  );

  // ── PAINEL USUÁRIO ─────────────────────────────────────────────
  if (tela === "painel" && usuarioLogado) {
    const st = getStatus(usuarioLogado.meta);
    const metaFmt = usuarioLogado.meta.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    const initials = getInitials(usuarioLogado.nome);

    return (
      <div style={{ minHeight: "100vh", background: "linear-gradient(135deg,#0f172a 0%,#1e293b 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Georgia,serif", padding: "20px" }}>
        <div style={{ width: "100%", maxWidth: "460px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
            <div>
              <p style={{ color: "#64748b", fontSize: "12px", margin: "0 0 2px", textTransform: "uppercase", letterSpacing: "1px" }}>{hoje}</p>
              <h2 style={{ color: "#f1f5f9", fontSize: "18px", margin: 0, fontWeight: "700" }}>Sua Meta Diária</h2>
            </div>
            <button onClick={() => { setTela("login"); setUsuarioLogado(null); }} style={{ background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.3)", color: "#a5b4fc", padding: "8px 16px", borderRadius: "8px", cursor: "pointer", fontSize: "12px", fontWeight: "600" }}>
              Sair
            </button>
          </div>

          <div style={{ background: "rgba(30,41,59,0.8)", backdropFilter: "blur(20px)", border: "1px solid rgba(99,102,241,0.2)", borderRadius: "24px", padding: "32px", boxShadow: "0 25px 60px rgba(0,0,0,0.4)", marginBottom: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "32px" }}>
              <div style={{ width: "60px", height: "60px", borderRadius: "16px", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px", fontWeight: "800", color: "white", boxShadow: "0 4px 20px rgba(99,102,241,0.4)", flexShrink: 0 }}>
                {initials}
              </div>
              <div>
                <p style={{ color: "#94a3b8", fontSize: "11px", margin: "0 0 3px", textTransform: "uppercase", letterSpacing: "1px" }}>Bem-vindo(a)</p>
                <h3 style={{ color: "#f1f5f9", fontSize: "16px", margin: 0, fontWeight: "700", lineHeight: "1.3" }}>{usuarioLogado.nome}</h3>
              </div>
            </div>

            <div style={{ background: "rgba(15,23,42,0.5)", borderRadius: "16px", padding: "32px 24px", textAlign: "center", border: `1px solid ${st.color}30` }}>
              <p style={{ color: "#64748b", fontSize: "12px", margin: "0 0 12px", textTransform: "uppercase", letterSpacing: "1px" }}>Meta do Dia</p>
              <div style={{ fontSize: "48px", fontWeight: "800", letterSpacing: "-2px", background: `linear-gradient(135deg,${st.color},${st.color}aa)`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", marginBottom: "12px" }}>
                {metaFmt}
              </div>
              <span style={{ background: st.bg, color: st.color, padding: "5px 14px", borderRadius: "20px", fontSize: "12px", fontWeight: "700" }}>{st.label}</span>
            </div>
          </div>

          <VersiculoCard nome={usuarioLogado.nome} data={dataHoje} />

          <div style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)", borderRadius: "12px", padding: "16px", textAlign: "center" }}>
            <p style={{ color: "#94a3b8", fontSize: "13px", margin: 0 }}>📌 Estes são seus dados exclusivos. Para dúvidas, fale com seu gestor.</p>
          </div>
        </div>
      </div>
    );
  }

  // ── ADMIN ──────────────────────────────────────────────────────
  if (tela === "admin") return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg,#0f172a 0%,#1e293b 100%)", fontFamily: "Georgia,serif", padding: "24px" }}>
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "28px" }}>
          <div>
            <h1 style={{ color: "#f1f5f9", fontSize: "24px", margin: "0 0 4px", fontWeight: "800" }}>🛠️ Painel Administrador</h1>
            <p style={{ color: "#64748b", fontSize: "13px", margin: 0 }}>{usuarios.length} usuários cadastrados</p>
          </div>
          <button onClick={() => setTela("login")} style={{ background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.3)", color: "#a5b4fc", padding: "10px 20px", borderRadius: "10px", cursor: "pointer", fontSize: "13px", fontWeight: "600" }}>
            ← Voltar ao Login
          </button>
        </div>

        <div style={{ background: "rgba(30,41,59,0.8)", border: "2px dashed rgba(99,102,241,0.4)", borderRadius: "20px", padding: "28px", marginBottom: "24px", textAlign: "center" }}>
          <div style={{ fontSize: "40px", marginBottom: "12px" }}>📊</div>
          <h3 style={{ color: "#f1f5f9", margin: "0 0 8px", fontSize: "17px" }}>Atualizar Planilha</h3>
          <p style={{ color: "#64748b", fontSize: "13px", margin: "0 0 20px" }}>
            Envie um .xlsx com duas colunas: <strong style={{ color: "#a5b4fc" }}>Nome</strong> e <strong style={{ color: "#a5b4fc" }}>Meta</strong>
          </p>
          <input ref={fileRef} type="file" accept=".xlsx,.xls" onChange={handleArquivo} style={{ display: "none" }} />
          <button onClick={() => fileRef.current.click()} style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", color: "white", padding: "12px 28px", borderRadius: "10px", cursor: "pointer", fontSize: "14px", fontWeight: "700", boxShadow: "0 4px 20px rgba(99,102,241,0.4)" }}>
            {uploading ? "Carregando..." : "📁 Selecionar Arquivo .xlsx"}
          </button>
        </div>

        <div style={{ background: "rgba(30,41,59,0.8)", border: "1px solid rgba(99,102,241,0.2)", borderRadius: "20px", overflow: "hidden" }}>
          <div style={{ padding: "20px 24px", borderBottom: "1px solid rgba(99,102,241,0.15)" }}>
            <h3 style={{ color: "#f1f5f9", margin: 0, fontSize: "15px", fontWeight: "700" }}>Lista de Usuários e Credenciais</h3>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "rgba(15,23,42,0.5)" }}>
                  {["Nome", "Login (1º Nome)", "Senha", "Meta", "Status"].map(h => (
                    <th key={h} style={{ padding: "12px 16px", color: "#64748b", fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px", textAlign: "left", fontWeight: "600", whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {usuarios.map((u, i) => {
                  const st = getStatus(u.meta);
                  return (
                    <tr key={i} style={{ borderTop: "1px solid rgba(99,102,241,0.08)" }}
                      onMouseOver={e => e.currentTarget.style.background = "rgba(99,102,241,0.05)"}
                      onMouseOut={e => e.currentTarget.style.background = "transparent"}>
                      <td style={{ padding: "12px 16px", color: "#f1f5f9", fontSize: "13px", fontWeight: "600" }}>{u.nome}</td>
                      <td style={{ padding: "12px 16px" }}>
                        <code style={{ background: "rgba(99,102,241,0.15)", color: "#a5b4fc", padding: "3px 8px", borderRadius: "6px", fontSize: "12px" }}>
                          {u.nome.trim().split(/\s+/)[0].toLowerCase()}
                        </code>
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <code style={{ background: "rgba(15,23,42,0.5)", color: "#94a3b8", padding: "3px 8px", borderRadius: "6px", fontSize: "12px" }}>
                          {gerarSenha(u.nome)}
                        </code>
                      </td>
                      <td style={{ padding: "12px 16px", fontSize: "13px", fontWeight: "800", color: st.color }}>
                        {u.meta.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <span style={{ background: st.bg, color: st.color, padding: "3px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "700" }}>{st.label}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div style={{ marginTop: "16px", padding: "14px 16px", background: "rgba(99,102,241,0.08)", borderRadius: "10px", border: "1px solid rgba(99,102,241,0.2)" }}>
          <p style={{ color: "#94a3b8", fontSize: "12px", margin: 0 }}>
            🔐 <strong style={{ color: "#a5b4fc" }}>Senha padrão:</strong> primeira palavra + última palavra + 123.
          </p>
        </div>
      </div>
    </div>
  );

  return null;
}
