import { useState, useEffect } from "react";

const LANGUES = [
  { code: "fr", nom: "Français" },
  { code: "en", nom: "English" },
  { code: "es", nom: "Español" },
  { code: "pt", nom: "Português" },
  { code: "ar", nom: "Arabe" },
  { code: "yo", nom: "Yoruba" },
  { code: "sw", nom: "Swahili" },
  { code: "zh-CN", nom: "Chinois" },
];

export default function App() {
  const [texte, setTexte] = useState("Je suis un prince");
  const [de, setDe] = useState("fr");
  const [vers, setVers] = useState("en");
  const [resultat, setResultat] = useState("");
  const [loading, setLoading] = useState(false);
  const [charge, setCharge] = useState(true);

  useEffect(() => { setTimeout(() => setCharge(false), 700); }, []);

  async function traduire() {
    if (de === vers) { setResultat("Choisis 2 langues différentes."); return; }
    if (!texte.trim()) return;
    setLoading(true); setResultat("");
    try {
      const r = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(texte)}&langpair=${de}|${vers}`);
      const d = await r.json();
      let t = d.responseData?.translatedText || "";
      if (t.toLowerCase().includes("please select")) t = "Choisis 2 langues différentes.";
      setResultat(t);
    } catch { setResultat("Pas de connexion internet."); }
    setLoading(false);
  }

  if (charge) {
    return <div style={{ background: "#fff", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "sans-serif" }}><div style={{ textAlign: "center" }}><div style={{ fontSize: 40 }}>🌍</div><p>UNILANG charge...</p><div style={{ width: 180, height: 8, background: "#eee", borderRadius: 10, margin: "0 auto" }}><div style={{ width: "60%", height: 8, background: "#1a73e8", borderRadius: 10 }} /></div></div></div>;
  }

  return (
    <div style={{ background: "#fff", minHeight: "100vh", fontFamily: "sans-serif", color: "#202124" }}>
      {/* HEADER COMME GOOGLE */}
      <div style={{ display: "flex", justifyContent: "space-between", padding: "14px 20px", borderBottom: "1px solid #eee", alignItems: "center" }}>
        <b style={{ fontSize: 20 }}><span style={{ color: "#4285F4" }}>U</span><span style={{ color: "#EA4335" }}>N</span><span style={{ color: "#FBBC05" }}>I</span><span style={{ color: "#34A853" }}>LANG</span></b>
        <span style={{ fontSize: 12, background: "#e8f0fe", color: "#1a73e8", padding: "6px 12px", borderRadius: 20 }}>● Connecté</span>
      </div>

      <div style={{ maxWidth: 600, margin: "30px auto", padding: "0 16px" }}>
        <h1 style={{ textAlign: "center", fontSize: 26, fontWeight: 400 }}>Tu parles. Le monde comprend.</h1>
        <p style={{ textAlign: "center", color: "#5f6368" }}>Comme DeepSeek. Une seule chose, qui marche.</p>

        <div style={{ border: "1px solid #dadce0", borderRadius: 16, overflow: "hidden", marginTop: 20, boxShadow: "0 2px 10px rgba(0,0,0,0.08)" }}>
          <div style={{ display: "flex", borderBottom: "1px solid #eee" }}>
            <select value={de} onChange={e => setDe(e.target.value)} style={{ flex: 1, padding: 14, border: "none", fontSize: 15, background: "#fff" }}>{LANGUES.map(l => <option key={l.code} value={l.code}>{l.nom}</option>)}</select>
            <button onClick={() => { setDe(vers); setVers(de); setResultat(""); }} style={{ border: "none", background: "#fff", fontSize: 20, padding: "0 10px" }}>⇄</button>
            <select value={vers} onChange={e => setVers(e.target.value)} style={{ flex: 1, padding: 14, border: "none", fontSize: 15, background: "#fff" }}>{LANGUES.map(l => <option key={l.code} value={l.code}>{l.nom}</option>)}</select>
          </div>
          <textarea value={texte} onChange={e => setTexte(e.target.value)} style={{ width: "100%", height: 110, border: "none", padding: 16, fontSize: 18, outline: "none", resize: "none", boxSizing: "border-box" }} />
          <div style={{ padding: "0 16px 16px", display: "flex", justifyContent: "flex-end" }}>
            <button onClick={traduire} style={{ background: "#1a73e8", color: "#fff", border: "none", padding: "10px 22px", borderRadius: 20, fontWeight: "bold" }}>{loading ? "Traduction..." : "Traduire →"}</button>
          </div>
          {resultat && <div style={{ background: "#f8f9fa", padding: 16, borderTop: "1px solid #eee" }}><small style={{ color: "#1a73e8" }}>TRADUCTION :</small><p style={{ fontSize: 20, margin: "8px 0" }}>{resultat}</p><button onClick={() => { const u = new SpeechSynthesisUtterance(resultat); u.lang = vers; speechSynthesis.speak(u); }} style={{ background: "#fff", border: "1px solid #dadce0", padding: "8px 14px", borderRadius: 20 }}>🔊 Écouter</button></div>}
        </div>

        <p style={{ textAlign: "center", color: "#9aa0a6", fontSize: 12, marginTop: 30 }}>UNILANG - Paterne GANDJI, Parakou, Bénin. Pour servir l'humanité.</p>
      </div>
    </div>
  );
}
