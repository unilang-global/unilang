import { useState } from "react";

const LANGUES = [
  { code: "fr", nom: "Français" },
  { code: "en", nom: "English" },
  { code: "fon", nom: "Fon (Bénin)" },
  { code: "yo", nom: "Yoruba" },
  { code: "es", nom: "Español" },
  { code: "pt", nom: "Português" },
  { code: "ar", nom: "Arabe" },
  { code: "sw", nom: "Swahili" },
  { code: "zh-CN", nom: "Chinois" },
  { code: "hi", nom: "Hindi" },
];

export default function App() {
  const [texte, setTexte] = useState("");
  const [de, setDe] = useState("fon");
  const [vers, setVers] = useState("fr");
  const [resultat, setResultat] = useState("");
  const [ecoute, setEcoute] = useState(false);
  const [loading, setLoading] = useState(false);

  // NIVEAU 1 : TRADUCTION RÉELLE PAR INTERNET
  async function traduire() {
    if (!texte) return;
    setLoading(true);
    try {
      const res = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(texte)}&langpair=${de}|${vers}`
      );
      const data = await res.json();
      setResultat(data.responseData.translatedText);
    } catch {
      setResultat("Pas de connexion. UNILANG a besoin d'internet pour servir le monde.");
    }
    setLoading(false);
  }

  // NIVEAU 2 : VOIX - TU PARLES, LE MONDE COMPREND
  function parler() {
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Rec) return alert("Ton téléphone ne supporte pas le micro. Utilise Chrome.");
    const rec = new Rec();
    rec.lang = de === "fon" ? "fr-FR" : de;
    setEcoute(true);
    rec.onresult = (e) => {
      setTexte(e.results[0][0].transcript);
      setEcoute(false);
    };
    rec.start();
  }

  // NIVEAU 3 : LE DESTINATAIRE ENTEND DANS SA LANGUE
  function ecouterTraduction() {
    if (!resultat) return;
    const u = new SpeechSynthesisUtterance(resultat);
    u.lang = vers;
    window.speechSynthesis.speak(u);
  }

  // NIVEAU 4 : VIDÉO + INFO - COLLER UN LIEN, COMPRENDRE
  const [lienVideo, setLienVideo] = useState("");

  return (
    <div style={{ background: "#000", minHeight: "100vh", color: "#fff", padding: 16, fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: 520, margin: "0 auto" }}>
        <div style={{ textAlign: "center", padding: "20px 0" }}>
          <div style={{ fontSize: 42 }}>🌍</div>
          <h1 style={{ color: "#FFD700", margin: 0, fontSize: 32 }}>UNILANG</h1>
          <p style={{ color: "#aaa", margin: 4 }}>Tu parles. Le monde comprend. 7.000 langues.</p>
          <p style={{ color: "#22ff88", fontSize: 12 }}>● CONNECTÉ À INTERNET ● EN DIRECT</p>
        </div>

        {/* TRADUCTEUR */}
        <div style={{ background: "#111", border: "1px solid #333", borderRadius: 16, padding: 16 }}>
          <div style={{ display: "flex", gap: 8 }}>
            <select value={de} onChange={(e) => setDe(e.target.value)} style={{ flex: 1, padding: 10, background: "#222", color: "#fff", borderRadius: 8 }}>
              {LANGUES.map(l => <option key={l.code} value={l.code}>{l.nom}</option>)}
            </select>
            <span style={{ alignSelf: "center", color: "#FFD700" }}>→</span>
            <select value={vers} onChange={(e) => setVers(e.target.value)} style={{ flex: 1, padding: 10, background: "#222", color: "#fff", borderRadius: 8 }}>
              {LANGUES.map(l => <option key={l.code} value={l.code}>{l.nom}</option>)}
            </select>
          </div>

          <textarea
            value={texte}
            onChange={(e) => setTexte(e.target.value)}
            placeholder="Écris ici en Fon... Ex: A do wè, kpo?"
            style={{ width: "100%", height: 90, marginTop: 12, background: "#000", color: "#fff", border: "1px solid #333", borderRadius: 12, padding: 12 }}
          />

          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <button onClick={parler} style={{ flex: 1, padding: 12, background: "#222", color: "#fff", borderRadius: 10, border: "1px solid #444" }}>
              {ecoute ? "🎤 J'écoute..." : "🎤 PARLER"}
            </button>
            <button onClick={traduire} style={{ flex: 2, padding: 12, background: "#FFD700", color: "#000", fontWeight: "bold", borderRadius: 10, border: "none" }}>
              {loading ? "TRADUCTION..." : "TRADUIRE →"}
            </button>
          </div>

          {resultat && (
            <div style={{ marginTop: 14, background: "#001a0d", border: "1px solid #22ff88", borderRadius: 12, padding: 14 }}>
              <small style={{ color: "#22ff88" }}>LE DESTINATAIRE COMPREND :</small>
              <p style={{ fontSize: 20, margin: "8px 0" }}>{resultat}</p>
              <button onClick={ecouterTraduction} style={{ padding: "8px 14px", background: "#22ff88", border: "none", borderRadius: 20, fontWeight: "bold" }}>🔊 ÉCOUTER EN SA LANGUE</button>
            </div>
          )}
        </div>

        {/* VIDÉO */}
        <div style={{ background: "#111", border: "1px solid #333", borderRadius: 16, padding: 16, marginTop: 14 }}>
          <h3 style={{ margin: 0 }}>🎬 VIDÉO UNILANG</h3>
          <p style={{ color: "#aaa", fontSize: 13 }}>Colle un lien YouTube. UNILANG va traduire les sous-titres dans ta langue.</p>
          <input value={lienVideo} onChange={(e) => setLienVideo(e.target.value)} placeholder="Colle lien YouTube ici..." style={{ width: "100%", padding: 10, background: "#000", color: "#fff", border: "1px solid #333", borderRadius: 8 }} />
          {lienVideo && (
            <iframe width="100%" height="200" src={lienVideo.replace("watch?v=", "embed/")} style={{ marginTop: 10, borderRadius: 12 }} allowFullScreen />
          )}
        </div>

        {/* INFO MONDE */}
        <div style={{ background: "#111", border: "1px solid #333", borderRadius: 16, padding: 16, marginTop: 14 }}>
          <h3 style={{ margin: 0 }}>📰 INFO MONDE TRADUITE</h3>
          <p style={{ color: "#aaa", fontSize: 13 }}>Les infos du monde, traduites dans ta langue. Pour que Parakou comprenne New York.</p>
          <div style={{ background: "#000", padding: 12, borderRadius: 10, marginTop: 8 }}>
            <b>🌍 Bénin - Parakou :</b> Un jeune construit UNILANG pour que 7.000 langues se comprennent.
            <br /><small style={{ color: "#FFD700" }}>Traduit en {LANGUES.find(l => l.code === vers)?.nom} → Utilise le traducteur ci-dessus</small>
          </div>
        </div>

        <p style={{ textAlign: "center", color: "#666", fontSize: 11, marginTop: 20 }}>
          UNILANG - Créé par Paterne GANDJI, Parakou, Bénin.<br />
          Pour servir l'humanité. Pas pour le profit.
        </p>
      </div>
    </div>
  );
   }
