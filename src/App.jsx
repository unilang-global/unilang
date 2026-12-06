import { useState } from "react";

// VRAI DICTIONNAIRE FON - Parakou - Construit par toi, pas par une API qui ne connaît pas le Fon
const FON = {
  "bonjour": "A do wè",
  "comment tu vas": "A do wè, a fɔn a ?",
  "je suis un prince": "Un nyi axɔsuvi",
  "je t'aime": "Un yiwǎn we",
  "merci": "Awanu",
  "au revoir": "E na yi",
  "tu parles": "A do",
  "le monde comprend": "Gbɛtɔ bi mɔ",
  "paix": "Fifa",
  "famille": "Xwédo",
};

const LANGUES = [
  { code: "fon", nom: "Fon" },
  { code: "fr", nom: "Français" },
  { code: "en", nom: "English" },
  { code: "yo", nom: "Yoruba" },
  { code: "es", nom: "Español" },
  { code: "pt", nom: "Português" },
];

export default function App() {
  const [texteHaut, setTexteHaut] = useState("");
  const [texteBas, setTexteBas] = useState("");
  const [langueHaut, setLangueHaut] = useState("fon");
  const [langueBas, setLangueBas] = useState("fr");
  const [tradHaut, setTradHaut] = useState("");
  const [tradBas, setTradBas] = useState("");

  // TRADUCTION UNILANG - Si c'est du Fon, on utilise TON dictionnaire. Si c'est une autre langue, on utilise internet.
  async function traduireHaut() {
    if (!texteHaut.trim()) return;
    const bas = texteHaut.toLowerCase().trim();
    if (langueHaut === "fon" && FON[bas]) {
      setTradHaut(FON[bas] === bas ? "" : FON[bas]);
      // Si tu écris en Français vers Fon, on cherche l'inverse
      return;
    }
    if (langueBas === "fon") {
      // Français -> Fon : on cherche dans le dictionnaire
      const trouve = Object.keys(FON).find(k => k === bas);
      if (trouve) { setTradHaut(FON[trouve]); return; }
      // On cherche aussi l'inverse
      const inv = Object.entries(FON).find(([fr, fon]) => fr === bas);
      if (inv) { setTradHaut(inv[1]); return; }
    }
    // Autres langues : internet, en direct
    try {
      const r = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(texteHaut)}&langpair=${langueHaut === "fon" ? "fr" : langueHaut}|${langueBas === "fon" ? "fr" : langueBas}`);
      const d = await r.json();
      setTradHaut(d.responseData?.translatedText || "");
    } catch { setTradHaut("Pas de connexion."); }
  }

  async function traduireBas() {
    if (!texteBas.trim()) return;
    try {
      const r = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(texteBas)}&langpair=${langueBas === "fon" ? "fr" : langueBas}|${langueHaut === "fon" ? "fr" : langueHaut}`);
      const d = await r.json();
      setTradBas(d.responseData?.translatedText || "");
    } catch { setTradBas("Pas de connexion."); }
  }

  function parler(txt, lang) {
    if (!txt) return;
    const u = new SpeechSynthesisUtterance(txt);
    u.lang = lang === "fon" ? "fr-FR" : lang;
    window.speechSynthesis.speak(u);
  }

  return (
    <div style={{ background: "#0A0A0A", minHeight: "100vh", color: "#fff", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: 520, margin: "0 auto", padding: 16 }}>
        <div style={{ textAlign: "center", padding: "16px 0 8px" }}>
          <div style={{ fontSize: 32 }}>🌍</div>
          <h1 style={{ color: "#FFD700", margin: 0, fontSize: 30, letterSpacing: 2 }}>UNILANG</h1>
          <p style={{ color: "#aaa", margin: 4, fontSize: 13 }}>Deux humains. Deux langues. Une compréhension.</p>
        </div>

        {/* PARTIE HAUT - TOI */}
        <div style={{ background: "#FFD700", borderRadius: "20px 20px 0 0", padding: 16, color: "#000" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <b>TOI</b>
            <select value={langueHaut} onChange={e => setLangueHaut(e.target.value)} style={{ padding: 8, borderRadius: 20, border: "none", background: "#000", color: "#FFD700", fontWeight: "bold" }}>
              {LANGUES.map(l => <option key={l.code} value={l.code}>{l.nom}</option>)}
            </select>
          </div>
          <input value={texteHaut} onChange={e => setTexteHaut(e.target.value)} placeholder="Ex: bonjour, je suis un prince, merci..." style={{ width: "100%", padding: 14, marginTop: 10, borderRadius: 12, border: "none", fontSize: 16, boxSizing: "border-box" }} />
          <button onClick={traduireHaut} style={{ width: "100%", padding: 12, marginTop: 8, background: "#000", color: "#FFD700", border: "none", borderRadius: 12, fontWeight: "bold" }}>IL COMPREND ↓</button>
          {tradHaut && (
            <div style={{ background: "#000", color: "#fff", borderRadius: 12, padding: 12, marginTop: 10 }}>
              <small style={{ color: "#FFD700" }}>IL VOIT EN {LANGUES.find(l => l.code === langueBas)?.nom} :</small>
              <p style={{ fontSize: 20, margin: "6px 0" }}>{tradHaut}</p>
              <button onClick={() => parler(tradHaut, langueBas)} style={{ background: "#FFD700", border: "none", padding: "8px 14px", borderRadius: 20, fontWeight: "bold" }}>🔊 IL ÉCOUTE</button>
            </div>
          )}
        </div>

        <div style={{ textAlign: "center", background: "#000", padding: 6, fontSize: 20 }}>⇅</div>

        {/* PARTIE BAS - LUI */}
        <div style={{ background: "#1A1A1A", borderRadius: "0 0 20px 20px", padding: 16, border: "1px solid #333", borderTop: "none" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <b style={{ color: "#22ff88" }}>LUI</b>
            <select value={langueBas} onChange={e => setLangueBas(e.target.value)} style={{ padding: 8, borderRadius: 20, border: "1px solid #444", background: "#000", color: "#fff" }}>
              {LANGUES.map(l => <option key={l.code} value={l.code}>{l.nom}</option>)}
            </select>
          </div>
          <input value={texteBas} onChange={e => setTexteBas(e.target.value)} placeholder="Il te répond ici..." style={{ width: "100%", padding: 14, marginTop: 10, borderRadius: 12, border: "1px solid #333", background: "#000", color: "#fff", fontSize: 16, boxSizing: "border-box" }} />
          <button onClick={traduireBas} style={{ width: "100%", padding: 12, marginTop: 8, background: "#22ff88", color: "#000", border: "none", borderRadius: 12, fontWeight: "bold" }}>TU COMPRENDS ↑</button>
          {tradBas && (
            <div style={{ background: "#000", border: "1px solid #22ff88", borderRadius: 12, padding: 12, marginTop: 10 }}>
              <small style={{ color: "#22ff88" }}>TU VOIS EN {LANGUES.find(l => l.code === langueHaut)?.nom} :</small>
              <p style={{ fontSize: 20, margin: "6px 0" }}>{tradBas}</p>
              <button onClick={() => parler(tradBas, langueHaut)} style={{ background: "#22ff88", border: "none", padding: "8px 14px", borderRadius: 20, fontWeight: "bold" }}>🔊 TU ÉCOUTES</button>
            </div>
          )}
        </div>

        {/* CE QUE LE MONDE N'A PAS */}
        <div style={{ marginTop: 16, background: "#111", border: "1px solid #333", borderRadius: 16, padding: 14 }}>
          <b style={{ color: "#FFD700" }}>Ce que le monde n'a pas :</b>
          <p style={{ color: "#bbb", fontSize: 13, lineHeight: 1.6, margin: "8px 0 0" }}>
            Un enfant à Parakou dit "A do wè" et un enfant à Paris entend "Bonjour" dans sa langue, sans apprendre le Fon.
            Une mère à Parakou dit "Un yiwǎn we" et sa fille à New York entend "I love you".
            <br />C'est ça UNILANG. Pas un traducteur. Une rencontre.
          </p>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10 }}>
            {Object.entries(FON).slice(0, 6).map(([fr, fon]) => (
              <span key={fr} style={{ background: "#222", padding: "6px 10px", borderRadius: 20, fontSize: 11 }}>{fr} = {fon}</span>
            ))}
          </div>
        </div>

        <p style={{ textAlign: "center", color: "#555", fontSize: 11, marginTop: 16 }}>UNILANG - Paterne GANDJI, Parakou, Bénin. Pour l'humanité.</p>
      </div>
    </div>
  );
  }
