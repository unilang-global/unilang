
import { useEffect, useState } from "react";
import { supabase } from "../supabase";

const LANGUAGES = [
  
const LANGUAGES = [
  ["fr", "Français"],
  ["en", "English"],
  ["es", "Español"],
  ["pt", "Português"],
  ["de", "Deutsch"],
  ["it", "Italiano"],
  ["ru", "Русский"],
  ["nl", "Nederlands"],
  ["pl", "Polski"],
  ["uk", "Українська"],
  ["ar", "العربية"],
  ["fa", "فارسی"],
  ["he", "עברית"],
  ["ur", "اردو"],
  ["hi", "हिन्दी"],
  ["bn", "বাংলা"],
  ["zh", "中文"],
  ["ja", "日本語"],
  ["ko", "한국어"],
  ["vi", "Tiếng Việt"],
  ["th", "ไทย"],
  ["id", "Bahasa Indonesia"],
  ["ms", "Bahasa Melayu"],
  ["sw", "Kiswahili"],
  ["ha", "Hausa"],
  ["yo", "Yorùbá"],
  ["ig", "Asụsụ Igbo"],
  ["fon", "Fɔngbè (Fon)"],
  ["ee", "Eʋegbe (Ewe)"],
  ["wo", "Wolof"],
  ["bm", "Bamanankan"],
  ["am", "አማርኛ"],
  ["so", "Soomaali"],
  ["zu", "isiZulu"],
  ["af", "Afrikaans"],
  ["ln", "Lingála"],
  ["ht", "Kreyòl ayisyen"],
  ["gn", "Avañe'ẽ (Guarani)"],
  ["mi", "Te Reo Māori"],
  ["sm", "Gagana Samoa"],
  ["tpi", "Tok Pisin"],
  ["qu", "Runasimi (Quechua)"]
];

];

export default function App() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [content, setContent] = useState("");
  const [language, setLanguage] = useState("fr");
  const [mode, setMode] = useState("login");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function loadData(currentUser) {
    const { data: profileData, error: profileError } =
      await supabase
        .from("profiles")
        .select("id, display_name, preferred_language")
        .eq("id", currentUser.id)
        .maybeSingle();

    if (profileError) {
      setMessage(profileError.message);
    } else if (profileData) {
      setProfile(profileData);
      setLanguage(profileData.preferred_language || "fr");
    }

    const { data: postData, error: postError } =
      await supabase
        .from("posts")
        .select("id, user_id, username, content, source_language, created_at")
        .order("created_at", { ascending: false })
        .limit(50);

    if (postError) {
      setMessage(postError.message);
    } else {
      setPosts(postData || []);
    }
  }

  useEffect(() => {
    let active = true;

    async function initialize() {
      const { data } = await supabase.auth.getSession();

      if (active && data.session) {
        setUser(data.session.user);
        await loadData(data.session.user);
      }

      if (active) setLoading(false);
    }

    initialize();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!active) return;

        const currentUser = session?.user || null;
        setUser(currentUser);

        if (!currentUser) {
          setProfile(null);
          setPosts([]);
        } else if (event === "SIGNED_IN") {
          setTimeout(() => {
            if (active) loadData(currentUser);
          }, 0);
        }
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function handleAuth(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              display_name: displayName.trim(),
              preferred_language: language,
            },
          },
        });

        if (error) throw error;

        if (data.session) {
          setMessage("Bienvenue sur UNILANG !");
        } else {
          setMessage(
            "Inscription enregistrée. Vérifie ton e-mail pour confirmer ton compte."
          );
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;
      }
    } catch (error) {
      setMessage(error.message || "Une erreur est survenue.");
    } finally {
      setBusy(false);
    }
  }

  async function publishPost(event) {
    event.preventDefault();

    if (!content.trim() || !user) return;

    setBusy(true);
    setMessage("");

    try {
      const username =
        profile?.display_name ||
        user.email?.split("@")[0] ||
        "Utilisateur";

      const { error } = await supabase.from("posts").insert({
        user_id: user.id,
        username,
        content: content.trim(),
        source_language: profile?.preferred_language || language,
      });

      if (error) throw error;

      setContent("");
      await loadData(user);
      setMessage("Publication envoyée !");
    } catch (error) {
      setMessage(error.message || "Publication impossible.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    const { error } = await supabase.auth.signOut();
    if (error) setMessage(error.message);
  }

  if (loading) {
    return <main className="loading">UNILANG · Chargement...</main>;
  }

  if (!user) {
    return (
      <main className="auth-page">
        <section className="auth-card">
          <div className="brand-mark">U</div>
          <p className="eyebrow">THE WORLD, UNDERSTOOD</p>
          <h1>UNILANG</h1>
          <p className="tagline">
            Je parle ma langue. Le monde me comprend.
          </p>

          <div className="auth-tabs">
            <button
              className={mode === "login" ? "active" : ""}
              onClick={() => setMode("login")}
            >
              Connexion
            </button>
            <button
              className={mode === "signup" ? "active" : ""}
              onClick={() => setMode("signup")}
            >
              Inscription
            </button>
          </div>

          <form onSubmit={handleAuth}>
            {mode === "signup" && (
              <>
                <label>Nom affiché</label>
                <input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Ton nom"
                  required
                />

                <label>Ta langue préférée</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                >
                  {LANGUAGES.map(([code, name]) => (
                    <option key={code} value={code}>
                      {name}
                    </option>
                  ))}
                </select>
              </>
            )}

            <label>Adresse e-mail</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="exemple@email.com"
              autoComplete="email"
              required
            />

            <label>Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Au moins 6 caractères"
              autoComplete={
                mode === "signup" ? "new-password" : "current-password"
              }
              minLength={6}
              required
            />

            <button className="primary-button" disabled={busy}>
              {busy
                ? "Patiente..."
                : mode === "signup"
                  ? "Créer mon compte"
                  : "Se connecter"}
            </button>
          </form>

          {message && <p className="notice">{message}</p>}
          <p className="auth-footer">
            Une plateforme. Des langues. Un monde connecté.
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="wordmark" href="#">
          <span>U</span> UNILANG
        </a>
        <button className="logout-button" onClick={logout}>
          Déconnexion
        </button>
      </header>

      <section className="welcome">
        <p className="eyebrow">GLOBAL COMMUNICATION NETWORK</p>
        <h1>Le monde commence ici.</h1>
        <p>
          Bienvenue, {profile?.display_name || user.email}.
        </p>
      </section>

      <section className="feed-layout">
        <div className="feed-main">
          <form className="composer" onSubmit={publishPost}>
            <h2>Partager une idée</h2>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Écris dans ta langue..."
              rows={4}
              maxLength={5000}
              required
            />
            <div className="composer-footer">
              <span>
                Langue : {profile?.preferred_language || language}
              </span>
              <button
                className="primary-button"
                disabled={busy || !content.trim()}
              >
                Publier
              </button>
            </div>
          </form>

          <div className="feed-heading">
            <h2>Fil mondial</h2>
            <span>{posts.length} publications affichées</span>
          </div>

          {posts.length === 0 ? (
            <div className="empty-state">
              <h3>Le début d'une conversation mondiale.</h3>
              <p>Sois parmi les premiers à publier sur UNILANG.</p>
            </div>
          ) : (
            posts.map((post) => (
              <article className="post-card" key={post.id}>
                <div className="post-meta">
                  <strong>{post.username}</strong>
                  <span>{post.source_language}</span>
                </div>
                <p className="post-content">{post.content}</p>
                <time>
                  {new Date(post.created_at).toLocaleString()}
                </time>
              </article>
            ))
          )}
        </div>

        <aside className="profile-panel">
          <p className="eyebrow">TON ESPACE</p>
          <h3>{profile?.display_name || "Utilisateur"}</h3>
          <p>{user.email}</p>
          <div className="language-chip">
            Langue préférée : {profile?.preferred_language || "fr"}
          </div>
          <p className="panel-note">
            Le texte original est conservé. La traduction automatique sera
            activée lorsqu'un véritable moteur de traduction sera connecté.
          </p>
        </aside>
      </section>

      {message && <p className="notice app-notice">{message}</p>}

      <footer className="app-footer">
        UNILANG © {new Date().getFullYear()} — Je parle ma langue. Le monde me comprend.
      </footer>
    </main>
  );
}
