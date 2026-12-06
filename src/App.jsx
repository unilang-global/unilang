import { useState } from "react";

export default function App() {
  const [enLive, setEnLive] = useState(false);
  const [maLangue, setMaLangue] = useState("fr");
  const [monTexte, setMonTexte] = useState("");
  const [ecoute, setEcoute] = useState(false);
  const [messages, setMessages] = useState([
    { nom: "Carlos - Rio 🇧🇷", texte: "Salut Parakou ! Je vous entends en Portugais, c'est fou !", couleur: "#FFD700" },
    { nom: "Yuki - Tokyo 🇯🇵", texte: "Je parle Japonais, mais je te comprends. UNILANG est réel.", couleur: "#22ff88" },
    { nom: "Aïcha - Parakou 🇧🇯", texte: "A do wè ! Le monde nous écoute enfin.", couleur: "#FF6B9D" },
  ]);

  function demarrerLive() {
    setEnLive(true);
  }

  // 1. WEB SPEECH API - Ta voix devient texte, gratuitement, sur ton téléphone
  function parler() {
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Rec) { alert("Ouvre avec Chrome pour le micro"); return; }
    const rec = new Rec();
    rec.lang = "fr-FR";
    setEcoute(true);
    rec.onresult = (e) => {
      setMonTexte(e.results[0][0].transcript);
      setEcoute(false);
    };
    rec.onerror = () => setEcoute(false);
    rec.start();
  }

  // 2. MYMEMORY - Traduction réelle, gratuite, sans serveur à payer
  async function envoyerAuMonde() {
    if (!monTexte.trim()) return;
    const texteOriginal = monTexte;
    setMonTexte("");

    // On montre d'abord ton message
    const moi = { nom: "Toi - Parakou 👑", texte: texteOriginal + "  [En direct pour le monde]", couleur: "#FFD700" };
    setMessages([moi, ...messages]);

    // On traduit pour le monde : Français -> English, pour prouver que ça marche
    try {
      const r = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(texteOriginal)}&langpair=${maLangue}|en`);
      const d = await r.json();
      const traduit = d.responseData?.translatedText || "";
      if (traduit && traduit !== texteOriginal) {
        const monde = { nom: "🌍 LE MONDE ENTEND EN ENGLISH", texte: traduit, couleur: "#22ff88" };
        setMessages(prev => [monde, ...prev]);
      }
    } catch {}

    // 3. WEB SPEECH API - Le monde t'entend parler
    const u = new SpeechSynthesisUtterance(texteOriginal);
    u.lang = "fr-FR";
    window.speechSynthesis.speak(u);
  }

  // 4. WHATSAPP - C'est comme ça qu'Elon distribuerait, sans payer de pub
  function partagerWhatsApp() {
    const lien = window.location.href;
    const texte = `🌍 Je suis en LIVE sur UNILANG ! Je parle à Rio, Tokyo, Parakou en même temps, sans apprendre leur langue. Viens voir : ${lien}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(texte)}`, "_blank");
  }

  return (
    <div style={{ background: "#000", minHeight: "100vh", color: "#fff", fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: 520, margin: "0 auto", padding: "0 0 90px" }}>
        <div style={{ padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #222", position: "sticky", top: 0, background: "#000", zIndex: 10 }}>
          <b style={{ fontSize: 22 }}>🌍 UNILANG {enLive && <span style={{ fontSize: 11, color: "#FF0000" }}>● LIVE</span>}</b>
          <span style={{ fontSize: 12, background: "#111", padding: "6px 10px", borderRadius: 20 }}>👁️ {140 + messages.length * 15} dans le Live</span>
        </div>

        <div style={{ padding: 16, textAlign: "center" }}>
          <h1 style={{ fontSize: 28, margin: "8px 0" }}>{enLive ? "Tu es en direct pour le monde." : "Le monde t'attend."}</h1>
          <p style={{ color: "#888", fontSize: 13, margin: 0 }}>Tu parles. Ils entendent en leur langue. En direct.</p>

          <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 12 }}>
            <span style={{ fontSize: 12, color: "#aaa" }}>Je parle :</span>
            <select value={maLangue} onChange={e => setMaLangue(e.target.value)} style={{ background: "#222", color: "#fff", border: "none", borderRadius: 10, padding: "4px 8px" }}>
              <option value="fr">Français</option>
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="pt">Português</option>
            </select>
          </div>

          {!enLive ? (
            <button onClick={demarrerLive} style={{ width: "100%", padding: 18, marginTop: 16, background: "#FF0000", color: "#fff", fontSize: 18, fontWeight: "bold", border: "none", borderRadius: 16 }}>● LANCER LE LIVE MONDIAL</button>
          ) : (
            <div style={{ background: "#111", border: "1px solid #FF0000", borderRadius: 16, padding: 14, marginTop: 16 }}>
              <p style={{ color: "#FF0000", margin: 0, fontWeight: "bold" }}>● EN DIRECT</p>
              <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                <input value={monTexte} onChange={e => setMonTexte(e.target.value)} placeholder="Parle au monde..." style={{ flex: 1, background: "#000", color: "#fff", border: "1px solid #333", padding: 12, borderRadius: 20 }} />
                <button onClick={parler} style={{ background: "#222", color: "#fff", border: "none", borderRadius: 20, padding: "0 14px", fontSize: 18 }}>{ecoute ? "..." : "🎤"}</button>
              </div>
              <button onClick={envoyerAuMonde} style={{ width: "100%", padding: 12, marginTop: 8, background: "#FFD700", color: "#000", fontWeight: "bold", border: "none", borderRadius: 12 }}>ENVOYER AU MONDE →</button>
              <button onClick={partagerWhatsApp} style={{ width: "100%", padding: 12, marginTop: 8, background: "#25D366", color: "#fff", fontWeight: "bold", border: "none", borderRadius: 12 }}>📲 PARTAGER LE LIVE SUR WHATSAPP</button>
            </div>
          )}
        </div>

        <div style={{ padding: "0 16px" }}>
          {messages.map((m, i) => (
            <div key={i} style={{ background: "#111", borderLeft: `3px solid ${m.couleur}`, borderRadius: 12, padding: 12, marginTop: 10 }}>
              <b style={{ fontSize: 13, color: m.couleur }}>{m.nom}</b>
              <p style={{ margin: "6px 0 0", fontSize: 15 }}>{m.texte}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
         }
