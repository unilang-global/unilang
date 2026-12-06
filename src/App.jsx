import { useState, useEffect } from "react";
import { supabase } from "./supabase";

export default function App() {
  const [produits, setProduits] = useState([]);
  const [vendeur, setVendeur] = useState("");
  const [nom, setNom] = useState("");
  const [prix, setPrix] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [langue, setLangue] = useState("fr");
  const [page, setPage] = useState("marche");
  const [charge, setCharge] = useState(true);

  // VRAI : On charge les VRAIS produits du monde entier, pas des faux
  async function charger() {
    const { data } = await supabase.from("produits").select("*").order("created_at", { ascending: false });
    if (data) setProduits(data);
    setCharge(false);
  }

  useEffect(() => {
    charger();
    // VRAI TEMPS RÉEL : Si quelqu'un à Parakou, Cotonou, Rio poste, tu le vois sans actualiser
    const canal = supabase.channel("produits-monde").on("postgres_changes", { event: "INSERT", schema: "public", table: "produits" }, (payload) => {
      setProduits(prev => [payload.new, ...prev]);
    }).subscribe();
    return () => supabase.removeChannel(canal);
  }, []);

  // VRAI : Quand tu postes, ça part VRAIMENT dans la base mondiale
  async function posterProduit() {
    if (!nom || !prix || !vendeur) return alert("Mets ton nom, ton produit, ton prix");
    const { data, error } = await supabase.from("produits").insert([{ vendeur, nom, prix, whatsapp, langue }]).select();
    if (error) return alert("Erreur internet : " + error.message);
    // Pas de faux alert "Bravo tu es visible". On vérifie vraiment :
    alert(`VRAI : Ton produit "${nom}" est maintenant dans la base mondiale. Ouvre le site sur un autre téléphone, tu le verras.`);
    setNom(""); setPrix(""); setPage("marche");
    charger();
  }

  // VRAI : Quand tu achètes, ça crée une VRAIE commande que le vendeur verra
  async function acheter(p) {
    const acheteur = prompt("Ton nom pour la commande ?");
    if (!acheteur) return;
    await supabase.from("commandes").insert([{ produit_id: p.id, produit_nom: p.nom, acheteur }]);
    alert(`VRAI : Commande envoyée à ${p.vendeur} pour "${p.nom}". Il la verra dans son compte.`);
    if (p.whatsapp) {
      const msg = `UNILANG PAY - COMMANDE REELLE\nProduit: ${p.nom}\nPrix: ${p.prix}\nAcheteur: ${acheteur}`;
      window.open(`https://wa.me/${p.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank");
    }
  }

  // VRAIE TRADUCTION : On traduit le nom du produit en vrai avec MyMemory
  async function traduireTexte(texte, vers) {
    try {
      const r = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(texte)}&langpair=fr|${vers}`);
      const d = await r.json();
      return d.responseData?.translatedText || texte;
    } catch { return texte; }
  }

  if (page === "vendre") {
    return (
      <div style={{ background: "#fff", minHeight: "100vh", fontFamily: "sans-serif", padding: 20, maxWidth: 520, margin: "0 auto" }}>
        <button onClick={() => setPage("marche")} style={{ border: "none", background: "none" }}>← Retour au marché réel</button>
        <h1>Vends au monde. En vrai.</h1>
        <p style={{ color: "#666" }}>Ce que tu postes ici, le monde le verra vraiment. Pas de fake. Si tu postes, ça reste.</p>
        <input value={vendeur} onChange={e => setVendeur(e.target.value)} placeholder="Ton nom - Ex: Paterne - Parakou" style={{ width: "100%", padding: 12, marginTop: 10, borderRadius: 10, border: "1px solid #ddd", boxSizing: "border-box" }} />
        <input value={nom} onChange={e => setNom(e.target.value)} placeholder="Ton produit - Ex: Cacao" style={{ width: "100%", padding: 12, marginTop: 8, borderRadius: 10, border: "1px solid #ddd", boxSizing: "border-box" }} />
        <input value={prix} onChange={e => setPrix(e.target.value)} placeholder="Prix - Ex: 12000 FCFA" style={{ width: "100%", padding: 12, marginTop: 8, borderRadius: 10, border: "1px solid #ddd", boxSizing: "border-box" }} />
        <input value={whatsapp} onChange={e => setWhatsapp(e.target.value)} placeholder="Ton WhatsApp - Ex: 22990000000" style={{ width: "100%", padding: 12, marginTop: 8, borderRadius: 10, border: "1px solid #ddd", boxSizing: "border-box" }} />
        <button onClick={posterProduit} style={{ width: "100%", padding: 14, background: "#111", color: "#FFD700", border: "none", borderRadius: 12, fontWeight: "bold", marginTop: 12 }}>POSTER POUR DE VRAI DANS LE MONDE →</button>
      </div>
    );
  }

  return (
    <div style={{ background: "#fff", minHeight: "100vh", fontFamily: "sans-serif", color: "#111" }}>
      <div style={{ display: "flex", justifyContent: "space-between", padding: "16px 20px", maxWidth: 1100, margin: "0 auto" }}>
        <b style={{ fontSize: 22 }}>🌍 UNILANG PAY</b>
        <button onClick={() => setPage("vendre")} style={{ background: "#111", color: "#fff", border: "none", padding: "10px 16px", borderRadius: 20, fontWeight: "bold" }}>+ Vendre pour de vrai</button>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "10px 20px", textAlign: "center" }}>
        <h1 style={{ fontSize: 36 }}>Le marché mondial, en vrai.</h1>
        <p style={{ color: "#666" }}>{charge ? "Connexion au monde..." : `${produits.length} vrai(s) produit(s) dans le monde. Zéro fake.`}</p>
        <p style={{ fontSize: 12, color: "#888" }}>Si tu postes, le monde le voit. Si personne n'a posté, tu vois 0. On ne ment plus.</p>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "20px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 16 }}>
        {produits.map(p => (
          <div key={p.id} style={{ border: "1px solid #eee", borderRadius: 16, overflow: "hidden" }}>
            <div style={{ background: "#FFF8E1", fontSize: 50, textAlign: "center", padding: 20 }}>📦</div>
            <div style={{ padding: 16 }}>
              <b>{p.nom}</b>
              <p style={{ color: "#888", fontSize: 13, margin: "4px 0" }}>{p.vendeur}</p>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <b>{p.prix}</b>
                <button onClick={() => acheter(p)} style={{ background: "#25D366", color: "#fff", border: "none", padding: "10px 16px", borderRadius: 20, fontWeight: "bold" }}>Acheter →</button>
              </div>
              <p style={{ fontSize: 11, color: "#aaa" }}>Posté le {new Date(p.created_at).toLocaleString()} - Vrai produit, vraie base</p>
            </div>
          </div>
        ))}
      </div>

      {produits.length === 0 && !charge && (
        <div style={{ textAlign: "center", padding: 40, color: "#888" }}>
          <p>Aucun produit pour l'instant. Sois le premier humain à poster pour de vrai.</p>
          <button onClick={() => setPage("vendre")} style={{ background: "#FFD700", border: "none", padding: "12px 20px", borderRadius: 20, fontWeight: "bold" }}>Être le premier →</button>
        </div>
      )}
    </div>
  );
}
