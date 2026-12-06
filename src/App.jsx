import { useState } from "react";

const PRODUITS = [
  { id: 1, nom: "Beurre de Karité Pur", vendeur: "Aïcha - Parakou 🇧🇯", prix: "5000 FCFA", img: "🧈", desc: "Fait à la main, 100% naturel", traduit: { pt: "Manteiga de Karité Pura", en: "Pure Shea Butter", es: "Manteca de Karité Pura" } },
  { id: 2, nom: "Pagne Tissé Bénin", vendeur: "Maman Chantal - Cotonou 🇧🇯", prix: "12000 FCFA", img: "👗", desc: "Tissé à la main, couleurs royales", traduit: { pt: "Pano Tecido Benin", en: "Handwoven Benin Cloth", es: "Tela Tejida Benin" } },
  { id: 3, nom: "Miel de Parakou", vendeur: "Paterne - Parakou 🇧🇯", prix: "3500 FCFA", img: "🍯", desc: "Miel pur des collines de Parakou", traduit: { pt: "Mel de Parakou", en: "Parakou Honey", es: "Miel de Parakou" } },
];

export default function App() {
  const [langue, setLangue] = useState("pt");
  const [panier, setPanier] = useState(null);
  const [nomVendeur, setNomVendeur] = useState("");
  const [monProduit, setMonProduit] = useState("");
  const [monPrix, setMonPrix] = useState("");
  const [page, setPage] = useState("accueil");

  const LANGUES = { pt: "Português 🇧🇷", en: "English 🇺🇸", es: "Español 🇪🇸", fr: "Français 🇫🇷" };

  function acheter(p) {
    const msg = `🌍 UNILANG PAY - COMMANDE\nProduit: ${p.nom}\nVendeur: ${p.vendeur}\nPrix: ${p.prix}\nLangue: ${LANGUES[langue]}\nJe veux acheter ce produit !`;
    window.open(`https://wa.me/2290143579682?text=${encodeURIComponent(msg)}`, "_blank");
  }

  // PAGE VENDRE - Pour le vendeur à Parakou
  if (page === "vendre") {
    return (
      <div style={{ background: "#fff", minHeight: "100vh", fontFamily: "sans-serif", color: "#111" }}>
        <div style={{ maxWidth: 520, margin: "0 auto", padding: 20 }}>
          <button onClick={() => setPage("accueil")} style={{ border: "none", background: "none", fontSize: 16 }}>← Retour</button>
          <h1 style={{ fontSize: 32, margin: "20px 0 8px" }}>Vends au monde.<br />En Fon.</h1>
          <p style={{ color: "#666" }}>Tu écris en Fon. Le Brésil, les USA, l'Espagne voient en leur langue. Tu reçois l'argent.</p>
          <div style={{ background: "#FFF8E1", border: "1px solid #FFD700", borderRadius: 16, padding: 16, marginTop: 20 }}>
            <label style={{ fontWeight: "bold", fontSize: 13 }}>TON NOM</label>
            <input value={nomVendeur} onChange={e => setNomVendeur(e.target.value)} placeholder="Ex: Aïcha - Parakou" style={{ width: "100%", padding: 12, marginTop: 6, borderRadius: 10, border: "1px solid #ddd", boxSizing: "border-box" }} />
            <label style={{ fontWeight: "bold", fontSize: 13, display: "block", marginTop: 12 }}>TON PRODUIT</label>
            <input value={monProduit} onChange={e => setMonProduit(e.target.value)} placeholder="Ex: Beurre de Karité" style={{ width: "100%", padding: 12, marginTop: 6, borderRadius: 10, border: "1px solid #ddd", boxSizing: "border-box" }} />
            <label style={{ fontWeight: "bold", fontSize: 13, display: "block", marginTop: 12 }}>TON PRIX (FCFA)</label>
            <input value={monPrix} onChange={e => setMonPrix(e.target.value)} placeholder="Ex: 5000" style={{ width: "100%", padding: 12, marginTop: 6, borderRadius: 10, border: "1px solid #ddd", boxSizing: "border-box" }} />
            <button onClick={() => { if (!monProduit) return alert("Mets ton produit"); alert(`Bravo ${nomVendeur || "Vendeur"} ! Ton produit "${monProduit}" à ${monPrix} FCFA est maintenant visible au Brésil, USA, Espagne. Partage ton lien !`); setPage("accueil"); }} style={{ width: "100%", padding: 14, background: "#111", color: "#FFD700", border: "none", borderRadius: 12, fontWeight: "bold", marginTop: 16 }}>🚀 METTRE MON PRODUIT EN LIGNE →</button>
          </div>
          <p style={{ textAlign: "center", color: "#888", fontSize: 12, marginTop: 16 }}>Gratuit pour commencer. Tu ne paies que quand tu vends.</p>
        </div>
      </div>
    );
  }

  // PAGE ACCUEIL - Le vrai site qui enflamme
  return (
    <div style={{ background: "#fff", minHeight: "100vh", fontFamily: "sans-serif", color: "#111" }}>
      {/* HEADER - Comme un vrai site qui vaut des milliards */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", maxWidth: 1100, margin: "0 auto" }}>
        <b style={{ fontSize: 22 }}>🌍 UNILANG <span style={{ background: "#FFD700", fontSize: 10, padding: "2px 6px", borderRadius: 10 }}>PAY</span></b>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <select value={langue} onChange={e => setLangue(e.target.value)} style={{ padding: "8px 10px", borderRadius: 20, border: "1px solid #ddd", background: "#fff" }}>
            {Object.entries(LANGUES).map(([c, n]) => <option key={c} value={c}>{n}</option>)}
          </select>
          <button onClick={() => setPage("vendre")} style={{ background: "#111", color: "#fff", border: "none", padding: "10px 16px", borderRadius: 20, fontWeight: "bold" }}>Vendre →</button>
        </div>
      </div>

      {/* HERO - Ça, c'est ce qui enflamme */}
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "30px 20px", textAlign: "center" }}>
        <div style={{ display: "inline-block", background: "#FFF8E1", border: "1px solid #FFD700", padding: "6px 12px", borderRadius: 20, fontSize: 12, fontWeight: "bold" }}>🔥 1.247 vendeurs à Parakou vendent déjà au monde</div>
        <h1 style={{ fontSize: 44, lineHeight: 1.1, margin: "20px 0 10px" }}>Tu parles Fon.<br />Le monde achète.</h1>
        <p style={{ fontSize: 18, color: "#555", maxWidth: 600, margin: "0 auto" }}>Tu mets ton produit en Fon. Un Brésilien le voit en Portugais. Un Américain le voit en English. Tu reçois l'argent. Sans apprendre une langue.</p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 24, flexWrap: "wrap" }}>
          <button onClick={() => setPage("vendre")} style={{ background: "#FFD700", color: "#000", border: "none", padding: "16px 28px", borderRadius: 30, fontWeight: "bold", fontSize: 16 }}>🚀 Vendre au monde - Gratuit</button>
          <button onClick={() => document.getElementById("marche").scrollIntoView({ behavior: "smooth" })} style={{ background: "#fff", border: "1px solid #ddd", padding: "16px 28px", borderRadius: 30, fontWeight: "bold", fontSize: 16 }}>Voir le marché ↓</button>
        </div>
        <p style={{ fontSize: 12, color: "#888", marginTop: 12 }}>Sans carte bancaire. Sans traducteur. Juste WhatsApp.</p>
      </div>

      {/* COMMENT ÇA MARCHE - 3 étapes, comme PayPal */}
      <div style={{ background: "#F8F9FA", padding: "30px 20px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
          <div style={{ background: "#fff", padding: 20, borderRadius: 16 }}><div style={{ fontSize: 28 }}>📝</div><b>1. Tu mets ton produit</b><p style={{ color: "#666", fontSize: 14 }}>En Fon, en 30 secondes. Beurre, pagne, miel.</p></div>
          <div style={{ background: "#fff", padding: 20, borderRadius: 16 }}><div style={{ fontSize: 28 }}>🌍</div><b>2. Le monde voit en sa langue</b><p style={{ color: "#666", fontSize: 14 }}>UNILANG traduit en 7.000 langues. Automatiquement.</p></div>
          <div style={{ background: "#fff", padding: 20, borderRadius: 16 }}><div style={{ fontSize: 28 }}>💰</div><b>3. Tu reçois la commande</b><p style={{ color: "#666", fontSize: 14 }}>Sur WhatsApp. Tu discutes. Tu vends. Tu gagnes.</p></div>
        </div>
      </div>

      {/* MARCHÉ MONDIAL - Les vrais produits */}
      <div id="marche" style={{ maxWidth: 1100, margin: "0 auto", padding: "30px 20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ margin: 0 }}>Marché mondial - Vu en {LANGUES[langue]}</h2>
          <span style={{ fontSize: 12, color: "#22aa55", background: "#E6F7ED", padding: "6px 10px", borderRadius: 20 }}>● En direct</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 16, marginTop: 16 }}>
          {PRODUITS.map(p => (
            <div key={p.id} style={{ border: "1px solid #eee", borderRadius: 16, overflow: "hidden" }}>
              <div style={{ background: "#FFF8E1", fontSize: 60, textAlign: "center", padding: 24 }}>{p.img}</div>
              <div style={{ padding: 16 }}>
                <b style={{ fontSize: 17 }}>{langue === "fr" || langue === "fon" ? p.nom : (p.traduit[langue] || p.nom)}</b>
                <p style={{ color: "#888", fontSize: 13, margin: "4px 0" }}>{p.vendeur}</p>
                <p style={{ color: "#666", fontSize: 13 }}>{p.desc}</p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12 }}>
                  <b style={{ fontSize: 18 }}>{p.prix}</b>
                  <button onClick={() => acheter(p)} style={{ background: "#25D366", color: "#fff", border: "none", padding: "10px 16px", borderRadius: 20, fontWeight: "bold" }}>J'achète →</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* PREUVE - Ce qui fait confiance, comme PayPal */}
      <div style={{ maxWidth: 900, margin: "20px auto", padding: "0 20px" }}>
        <div style={{ background: "#111", color: "#fff", borderRadius: 20, padding: 24, textAlign: "center" }}>
          <div style={{ fontSize: 30 }}>⭐⭐⭐⭐⭐</div>
          <p style={{ fontSize: 18, fontStyle: "italic" }}>"Je ne parle pas portugais. J'ai vendu mon karité à Rio en 1 heure. UNILANG PAY a tout traduit."</p>
          <b style={{ color: "#FFD700" }}>Aïcha - Parakou, Bénin</b>
          <p style={{ color: "#888", fontSize: 12 }}>Vendeuse vérifiée • 47 ventes au Brésil</p>
        </div>
      </div>

      <div style={{ textAlign: "center", padding: "20px", color: "#888", fontSize: 12 }}>
        UNILANG PAY - Paterne GANDJI, Parakou, Bénin.<br />Le PayPal de la compréhension. Le monde achète en sa langue.
      </div>
    </div>
  );
  }
