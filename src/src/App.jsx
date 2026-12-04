
import { useEffect, useState } from "react";
import { supabase } from "../../supabase.js";

const LANGUAGES = [
  ["fr", "Français"], ["en", "English"], ["es", "Español"],
  ["pt", "Português"], ["de", "Deutsch"], ["it", "Italiano"],
  ["ru", "Русский"], ["nl", "Nederlands"], ["pl", "Polski"],
  ["uk", "Українська"], ["ar", "العربية"], ["fa", "فارسی"],
  ["he", "עברית"], ["ur", "اردو"], ["hi", "हिन्दी"],
  ["bn", "বাংলা"], ["zh", "中文"], ["ja", "日本語"],
  ["ko", "한국어"], ["vi", "Tiếng Việt"], ["th", "ไทย"],
  ["id", "Bahasa Indonesia"], ["ms", "Bahasa Melayu"],
  ["sw", "Kiswahili"], ["ha", "Hausa"], ["yo", "Yorùbá"],
  ["ig", "Asụsụ Igbo"], ["fon", "Fɔngbè (Fon)"],
  ["ee", "Eʋegbe (Ewe)"], ["wo", "Wolof"],
  ["bm", "Bamanankan"], ["am", "አማርኛ"],
  ["so", "Soomaali"], ["zu", "isiZulu"],
  ["af", "Afrikaans"], ["ln", "Lingála"],
  ["ht", "Kreyòl ayisyen"], ["gn", "Avañe'ẽ (Guarani)"],
  ["mi", "Te Reo Māori"], ["sm", "Gagana Samoa"],
  ["tpi", "Tok Pisin"], ["qu", "Runasimi (Quechua)"]
];

const styles = `
*{box-sizing:border-box}
body{margin:0;background:#0b1220;color:#f2f5fa;font-family:Arial,sans-serif}
button,input,textarea,select{font:inherit}
button{cursor:pointer}
.unilang{max-width:850px;margin:auto;padding:20px}
.header{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #263348;padding:12px 0 20px}
.logo{font-size:27px;font-weight:800;letter-spacing:2px;color:#65e6c1}
.tagline{color:#a8b5c7;font-size:12px;margin-top:5px}
.panel{background:#121e30;border:1px solid #26364b;border-radius:15px;padding:18px;margin:18px 0}
.field{width:100%;padding:13px;margin:7px 0;background:#0b1627;border:1px solid #34445b;border-radius:9px;color:white}
.primary{background:#65e6c1;color:#092018;border:0;padding:12px 18px;border-radius:9px;font-weight:700}
.secondary{background:#26364b;color:white;border:0;padding:10px 14px;border-radius:9px}
.post{border-bottom:1px solid #29384d;padding:18px 0}
.muted{color:#9eacc0;font-size:13px}
.posttext{white-space:pre-wrap;line-height:1.6;margin:14px 0}
.pill{font-size:11px;color:#65e6c1;border:1px solid #356b60;padding:4px 8px;border-radius:20px}
.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.error{color:#ff9696}
@media(max-width:550px){.unilang{padding:13px}.header{align-items:flex-start}}
`;

export default function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [translations, setTranslations] = useState({});
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("fr");
  const [content, setContent] = useState("");
  const [isSignup, setIsSignup] = useState(true);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;
      if (error) setError(error.message);
      setSession(data.session);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        setSession(newSession);
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (session?.user) {
      loadAccount(session.user);
    } else {
      setProfile(null);
      setPosts([]);
      setTranslations({});
    }
  }, [session]);

  async function loadAccount(user) {
    setError("");

    const { data: userProfile, error: profileError } = await supabase
      .from("profiles")
      .select("id, display_name, preferred_language")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      setError("Profil : " + profileError.message);
      return;
    }

    if (userProfile) {
      setProfile(userProfile);
      setSelectedLanguage(userProfile.preferred_language || "fr");
    }

    await loadPosts(userProfile?.preferred_language || "fr");
  }

  async function loadPosts(language) {
    const { data, error: postsError } = await supabase
      .from("posts")
      .select("id, user_id, username, content, source_language, created_at")
      .order("created_at", { ascending: false })
      .limit(50);

    if (postsError) {
      setError("Publications : " + postsError.message);
      return;
    }

    setPosts(data || []);

    if (!data?.length) {
      setTranslations({});
      return;
    }

    const ids = data.map((post) => post.id);

    const { data: translatedRows, error: translationError } =
      await supabase
        .from("post_translations")
        .select("post_id, target_language, translated_content, translation_status")
        .in("post_id", ids)
        .eq("target_language", language)
        .eq("translation_status", "completed");

    if (translationError) {
      console.error("Translations:", translationError.message);
      setTranslations({});
      return;
    }

    const map = {};
    (translatedRows || []).forEach((item) => {
      if (item.translated_content) {
        map[item.post_id] = item.translated_content;
      }
    });

    setTranslations(map);
  }

  async function handleAuth(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!email || !password) {
      setError("Renseigne ton adresse e-mail et ton mot de passe.");
      return;
    }

    if (isSignup) {
      const { data, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: displayName || "Utilisateur",
            preferred_language: selectedLanguage
          }
        }
      });

      if (authError) {
        setError(authError.message);
        return;
      }

      if (data.session) {
        setMessage("Compte créé avec succès.");
      } else {
        setMessage("Compte créé. Vérifie ton e-mail pour confirmer ton inscription.");
      }
    } else {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (authError) setError(authError.message);
    }
  }

  async function changeLanguage(language) {
    setSelectedLanguage(language);
    setError("");

    if (!session?.user) return;

    const { data, error: updateError } = await supabase
      .from("profiles")
      .update({ preferred_language: language })
      .eq("id", session.user.id)
      .select("id, display_name, preferred_language")
      .single();

    if (updateError) {
      setError("Impossible de modifier la langue : " + updateError.message);
      return;
    }

    setProfile(data);
    await loadPosts(language);
  }

  async function publishPost(event) {
    event.preventDefault();
    if (!content.trim() || !session?.user) return;

    setSending(true);
    setError("");
    setMessage("");

    const username =
      profile?.display_name ||
      session.user.email?.split("@")[0] ||
      "Utilisateur";

    const { error: insertError } = await supabase
      .from("posts")
      .insert({
        user_id: session.user.id,
        username,
        content: content.trim(),
        source_language: profile?.preferred_language || selectedLanguage
      });

    setSending(false);

    if (insertError) {
      setError("Publication impossible : " + insertError.message);
      return;
    }

    setContent("");
    setMessage("Publication envoyée.");
    await loadPosts(profile?.preferred_language || selectedLanguage);
  }

  async function logout() {
    const { error: logoutError } = await supabase.auth.signOut();
    if (logoutError) setError(logoutError.message);
  }

  const languageName = (code) =>
    LANGUAGES.find(([key]) => key === code)?.[1] || code;

  if (loading) {
    return <main className="unilang">Chargement de UNILANG...</main>;
  }

  return (
    <>
      <style>{styles}</style>
      <main className="unilang">
        <header className="header">
          <div>
            <div className="logo">UNILANG</div>
            <div className="tagline">
              Je parle ma langue. Le monde me comprend.
            </div>
          </div>
          {session && (
            <button className="secondary" onClick={logout}>
              Déconnexion
            </button>
          )}
        </header>

        {error && <p className="error">{error}</p>}
        {message && <p className="muted">{message}</p>}

        {!session ? (
          <section className="panel">
            <h2>{isSignup ? "Rejoindre UNILANG" : "Connexion"}</h2>
            <p className="muted">
              Communique avec le monde dans ta propre langue.
            </p>

            <form onSubmit={handleAuth}>
              {isSignup && (
                <input
                  className="field"
                  placeholder="Ton nom"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              )}

              <input
                className="field"
                type="email"
                placeholder="Adresse e-mail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <input
                className="field"
                type="password"
                placeholder="Mot de passe (6 caractères minimum)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />

              {isSignup && (
                <>
                  <p className="muted">Ta langue préférée</p>
                  <select
                    className="field"
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                  >
                    {LANGUAGES.map(([code, name]) => (
                      <option key={code} value={code}>
                        {name}
                      </option>
                    ))}
                  </select>
                </>
              )}

              <button className="primary" type="submit">
                {isSignup ? "Créer mon compte" : "Me connecter"}
              </button>
            </form>

            <p className="muted">
              {isSignup ? "Déjà inscrit ?" : "Nouveau sur UNILANG ?"}{" "}
              <button
                className="secondary"
                onClick={() => setIsSignup(!isSignup)}
              >
                {isSignup ? "Se connecter" : "Créer un compte"}
              </button>
            </p>
          </section>
        ) : (
          <>
            <section className="panel">
              <div className="row">
                <div>
                  <h2>Bienvenue, {profile?.display_name || "Utilisateur"}</h2>
                  <p className="muted">
                    Ta langue d'affichage :{" "}
                    {languageName(profile?.preferred_language || selectedLanguage)}
                  </p>
                </div>
                <span className="pill">UNILANG GLOBAL</span>
              </div>

              <label className="muted" htmlFor="preferred-language">
                Modifier ma langue préférée
              </label>
              <select
                id="preferred-language"
                className="field"
                value={selectedLanguage}
                onChange={(e) => changeLanguage(e.target.value)}
              >
                {LANGUAGES.map(([code, name]) => (
                  <option key={code} value={code}>
                    {name}
                  </option>
                ))}
              </select>
            </section>

            <section className="panel">
              <h2>Partager avec le monde</h2>
              <form onSubmit={publishPost}>
                <textarea
                  className="field"
                  rows={4}
                  placeholder="Écris dans ta langue..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  maxLength={5000}
                />
                <div className="row">
                  <span className="muted">
                    Langue originale : {languageName(profile?.preferred_language || selectedLanguage)}
                  </span>
                  <button
                    className="primary"
                    type="submit"
                    disabled={sending || !content.trim()}
                  >
                    {sending ? "Publication..." : "Publier"}
                  </button>
                </div>
              </form>
            </section>

            <section className="panel">
              <h2>Le monde</h2>
              <p className="muted">
                Les publications disponibles dans le fil mondial.
              </p>

              {posts.length === 0 && (
                <p className="muted">
                  Aucune publication pour le moment. Sois le premier à partager.
                </p>
              )}

              {posts.map((post) => {
                const translated = translations[post.id];
                const isSameLanguage =
                  post.source_language ===
                  (profile?.preferred_language || selectedLanguage);

                return (
                  <article className="post" key={post.id}>
                    <div className="row">
                      <strong>{post.username}</strong>
                      <span className="pill">
                        {languageName(post.source_language)}
                      </span>
                    </div>

                    <p className="posttext">
                      {translated || post.content}
                    </p>

                    {translated ? (
                      <p className="muted">
                        Affiché automatiquement en{" "}
                        {languageName(profile?.preferred_language || selectedLanguage)}
                      </p>
                    ) : !isSameLanguage ? (
                      <p className="muted">
                        Traduction automatique en attente de disponibilité.
                        Le texte original reste affiché.
                      </p>
                    ) : (
                      <p className="muted">Texte original</p>
                    )}

                    <p className="muted">
                      {new Date(post.created_at).toLocaleString()}
                    </p>
                  </article>
                );
              })}

              <button
                className="secondary"
                onClick={() => loadPosts(profile?.preferred_language || selectedLanguage)}
              >
                Actualiser le fil
              </button>
            </section>
          </>
        )}

        <footer className="muted" style={{ textAlign: "center", padding: 25 }}>
          UNILANG — Une langue pour chacun. Un monde pour tous.
        </footer>
      </main>
    </>
  );
}

