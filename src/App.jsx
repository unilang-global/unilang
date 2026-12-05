import { useState, useEffect } from 'react'
import COUNTRIES from './data/countries'

const LANGS = [
  { id: 'fr', label: 'Français' },
  { id: 'fon', label: 'Fon' },
  { id: 'yo', label: 'Yoruba' },
  { id: 'en', label: 'English' },
  { id: 'es', label: 'Español' },
]

const EMOTIONS = [
  { id: 'joie', label: 'Joie' },
  { id: 'amour', label: 'Amour' },
  { id: 'colere', label: 'Colère' },
  { id: 'triste', label: 'Triste' },
]

export default function App() {
  const [prenom, setPrenom] = useState('')
  const [photo, setPhoto] = useState('')
  const [lang, setLang] = useState('fr')
  const [emotion, setEmotion] = useState('joie')
  const [country, setCountry] = useState('BJ')
  const [entered, setEntered] = useState(false)
  const [tab, setTab] = useState('action')
  const [text, setText] = useState('')
  const [posts, setPosts] = useState([])

  const countryObj = COUNTRIES.find(c => c.code === country)

  const handleEnter = () => {
    if (!prenom.trim()) return alert('Écris ton NOM et ton PRÉNOM')
    setEntered(true)
  }

  const handlePublish = () => {
    if (!text.trim()) return
    const newPost = {
      id: Date.now(),
      prenom,
      photo: photo || '🌍',
      country: countryObj?.flag || '🌍',
      text: text.trim(),
    }
    setPosts([newPost, ...posts])
    setText('')
  }

  if (!entered) {
    return (
      <div className="wrap">
        <header className="top">
          <div className="logo">🌍 <b>UNILANG</b> <span>7000 LANGUES</span></div>
          <p>TRADUCTION ÉMOTIONNELLE INSTANTANÉE</p>
        </header>

        <main className="card">
          <h1>TON NOM = TA LANGUE</h1>
          <p>7000 langues. Le monde entier te comprend.</p>

          <label>TON NOM + PRÉNOM</label>
          <input
            value={prenom}
            onChange={(e) => setPrenom(e.target.value)}
            placeholder="Ex: Ahouansou Marc"
          />

          <label>TA LANGUE MATERNELLE</label>
          <select value={lang} onChange={(e) => setLang(e.target.value)}>
            {LANGS.map(l => <option key={l.id} value={l.id}>{l.label}</option>)}
          </select>

          <label>TON ÉMOTION DU JOUR</label>
          <select value={emotion} onChange={(e) => setEmotion(e.target.value)}>
            {EMOTIONS.map(e => <option key={e.id} value={e.id}>{e.label}</option>)}
          </select>

          <label>TON PAYS</label>
          <select value={country} onChange={(e) => setCountry(e.target.value)}>
            {COUNTRIES.slice(0, 50).map(c => (
              <option key={c.code} value={c.code}>{c.flag} {c.name}</option>
            ))}
          </select>

          <label>TA PHOTO</label>
          <input
            value={photo}
            onChange={(e) => setPhoto(e.target.value)}
            placeholder="Colle un lien photo ou laisse vide"
          />

          <button className="btn" onClick={handleEnter}>
            ENTRER DANS UNILANG →
          </button>

          <p className="promise">
            Pas de Google Arbop. 7000 Langues Arbop. 195 Pays.
          </p>
        </main>
      </div>
    )
  }

  return (
    <div className="wrap">
      <header className="top">
        <div className="logo">🌍 <b>UNILANG</b> <span>7000 LANGUES</span></div>
        <div className="user">👤 {prenom} {countryObj?.flag}</div>
      </header>

      <div className="tabs">
        <button className={tab === 'action' ? 'active' : ''} onClick={() => setTab('action')}>ACTION</button>
        <button className={tab === 'monde' ? 'active' : ''} onClick={() => setTab('monde')}>MONDE</button>
        <button className={tab === 'ia' ? 'active' : ''} onClick={() => setTab('ia')}>IA UNILANG</button>
      </div>

      <main className="card">
        {tab === 'action' && (
          <>
            <h2>QU'EST-CE QUE TU VEUX FAIRE ?</h2>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Écris en ta langue... Le monde te comprendra."
            />
            <button className="btn" onClick={handlePublish}>PUBLIER → LE MONDE TE COMPREND</button>

            <div className="feed">
              {posts.length === 0 && <p>Aucun post encore. Sois le premier.</p>}
              {posts.map(p => (
                <div key={p.id} className="post">
                  <span>{p.photo} {p.prenom} {p.country}</span>
                  <p>{p.text}</p>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'monde' && (
          <>
            <h2>LE MONDE EST LÀ</h2>
            <p>{COUNTRIES.length} pays connectés. 7000 langues.</p>
            <div className="countries">
              {COUNTRIES.slice(0, 30).map(c => (
                <span key={c.code}>{c.flag} {c.name}</span>
              ))}
            </div>
          </>
        )}

        {tab === 'ia' && (
          <>
            <h2>IA UNILANG : ChatGPT + Grok</h2>
            <p>Pose une question en ta langue. L'IA te répond en ta langue et en émotion.</p>
            <textarea placeholder="Ex: Comment dire 'je t'aime' en Fon avec émotion ?" />
            <button className="btn">DEMANDER À L'IA</button>
          </>
        )}
      </main>
    </div>
  )
}
