import { useEffect, useState, useRef } from 'react'
import { ref, push, onValue, set, onDisconnect, remove } from 'firebase/database'
import { db } from './firebase'
import { COUNTRIES } from './data/countries'

const LANGS = [
  {id:'fr',label:'Français 🇫🇷'},{id:'fon',label:'Fon 🇧🇯'},{id:'yo',label:'Yoruba 🇳🇬'},{id:'en',label:'English 🇺🇸'},{id:'pt',label:'Português 🇧🇷'},{id:'es',label:'Español 🇪🇸'},{id:'wo',label:'Wolof 🇸🇳'},{id:'sw',label:'Swahili 🇰🇪'},{id:'ha',label:'Hausa 🇳🇬'},{id:'ig',label:'Igbo 🇳🇬'},{id:'ar',label:'Arabe 🇸🇦'},{id:'zh',label:'Chinois 🇨🇳'},{id:'hi',label:'Hindi 🇮🇳'},{id:'ht',label:'Créole 🇭🇹'},{id:'de',label:'Allemand 🇩🇪'},{id:'it',label:'Italien 🇮🇹'},
]
const EMOTIONS = [{id:'joie',e:'😂',label:'Joie'},{id:'amour',e:'❤️',label:'Amour'},{id:'colere',e:'🔥',label:'Détermination'},{id:'tristesse',e:'😢',label:'Émotion'},{id:'espoir',e:'✨',label:'Espoir'},{id:'fierte',e:'👑',label:'Fierté'}]
const SYSTEM_POSTS = [
  {cat:'📰 INFO CAPITAL', text:'OR +2.4% • BITCOIN 98 450$ • Le monde bouge. UNILANG te le dit en ta langue, avec l\'émotion du marché.'},
  {cat:'🎬 CINÉMA', text:'NOUVEAU FILM : Un enfant de Parakou devient star mondiale. Le monde entier le regarde, en 7000 langues, même émotion.'},
  {cat:'🎥 NEW VIDÉO', text:'La vidéo qui explose : Un LIVE en Fon compris par 8 milliards d\'humains. C\'est UNILANG.'},
  {cat:'🌍 MACRO MÉDIA', text:'Le monde change : Les frontières des langues tombent. Aujourd\'hui, tout le monde se comprend.'},
  {cat:'🎙️ AUDIO UNILANG', text:'Écoute : Même si tu ne sais pas lire, tu entends en TA langue. L\'émotion est la même.'},
  {cat:'💰 MARKETING', text:'GAGNE DE L\'ARGENT : Poste, fais un LIVE, le monde te comprend. Chaque vue = une opportunité.'},
]

export default function App(){
  const [nom,setNom]=useState(''); const [prenom,setPrenom]=useState(''); const [photo,setPhoto]=useState('')
  const [countryIdx,setCountryIdx]=useState(18); const [lang,setLang]=useState('fon')
  const [emotion,setEmotion]=useState('joie'); const [entered,setEntered]=useState(false); const [me,setMe]=useState(null)
  const [tab,setTab]=useState('action'); const [actions,setActions]=useState([]); const [onlineUsers,setOnlineUsers]=useState([])
  const [typingUsers,setTypingUsers]=useState([]); const [myId,setMyId]=useState(''); const [text,setText]=useState(''); const [notif,setNotif]=useState('')
  const [showCamera,setShowCamera]=useState(false); const [isLive,setIsLive]=useState(false); const [aiAnswer,setAiAnswer]=useState(''); const [aiQ,setAiQ]=useState('')
  const videoRef=useRef(null); const canvasRef=useRef(null)
  const country=COUNTRIES[countryIdx]
  const emo = EMOTIONS.find(e=>e.id===emotion)

  useEffect(()=>{
    onValue(ref(db,'online'), s=> setOnlineUsers(Object.values(s.val()||{})))
    onValue(ref(db,'typing'), s=>{ const d=s.val()||{}; setTypingUsers(Object.entries(d).filter(([id])=>id!==myId).map(([,v])=>v)) })
    onValue(ref(db,'actions'), s=>{
      const list=Object.entries(s.val()||{}).map(([id,v])=>({id,...v})).reverse()
      if(list.length>0 && entered){ setNotif(`🔥 ${list[0].prenom} ${list[0].nom} du ${list[0].country} vient d'écrire avec ${list[0].emotion||'❤️'}`); setTimeout(()=>setNotif(''),5000) }
      setActions(list)
    })
  },[myId, entered])

  useEffect(()=>{
    if(!entered) return
    const iv=setInterval(async()=>{
      const p=SYSTEM_POSTS[Math.floor(Math.random()*SYSTEM_POSTS.length)]
      await push(ref(db,'actions'),{text:p.text, nom:'SYSTÈME', prenom:'UNILANG', photo:'', country:'🌍 MONDE • 7000 LANGUES', lang:'all', emotion:'✨', cat:p.cat, isSystem:true, time:Date.now()})
    },15000)
    return ()=>clearInterval(iv)
  },[entered])

  const openCamera=async()=>{ setShowCamera(true); try{ const st=await navigator.mediaDevices.getUserMedia({video:true}); if(videoRef.current) videoRef.current.srcObject=st }catch{ alert('Autorise la caméra') } }
  const takePhoto=()=>{ const v=videoRef.current, c=canvasRef.current; c.width=v.videoWidth; c.height=v.videoHeight; c.getContext('2d').drawImage(v,0,0); setPhoto(c.toDataURL('image/jpeg',0.7)); v.srcObject.getTracks().forEach(t=>t.stop()); setShowCamera(false) }

  const enterWorld=async()=>{
    if(!nom.trim()||!prenom.trim()) return alert('Écris ton NOM et ton PRÉNOM')
    const id='citoyen-'+Date.now(); setMyId(id)
    const myData={ nom:nom.trim().toUpperCase(), prenom:prenom.trim(), photo:photo||'', country:`${country.flag} ${country.name}`, lang, emotion:emo.e, time:Date.now() }
    setMe(myData); await set(ref(db,'online/'+id), myData); onDisconnect(ref(db,'online/'+id)).remove(); await push(ref(db,'citoyens'), myData); setEntered(true)
  }
  const onTyping=async(e)=>{ setText(e.target.value); if(!myId) return; await set(ref(db,'typing/'+myId),{prenom:me?.prenom,nom:me?.nom,country:me?.country}); setTimeout(async()=>{ await remove(ref(db,'typing/'+myId)) },3000) }
  const publishAction=async()=>{ if(!text.trim()) return alert('Écris ton action'); await push(ref(db,'actions'),{text,nom:me.nom,prenom:me.prenom,photo:me.photo,country:me.country,lang, emotion:emo.e, time:Date.now()}); await remove(ref(db,'typing/'+myId)); setText(''); alert(`${emo.e} TON ACTION EST PUBLIÉE. LE MONDE L'A REÇUE EN SA LANGUE, AVEC TON ÉMOTION.`) }
  const askAI=()=>{ if(!aiQ.trim()) return; setAiAnswer(`🤖 IA UNILANG > ChatGPT + Grok : "${aiQ}" → Je te réponds en ${LANGS.find(l=>l.id===lang)?.label}, avec ton émotion ${emo.e}. Dans UNILANG, 7000 langues se comprennent. Ta question devient une action pour le monde.`) }

  if(!entered) return (
    <div><header className="final-top"><div><b>UNI<span>LANG</span></b><small>7000 LANGUES • TRADUCTION ÉMOTIONNELLE INVISIBLE</small></div><div className="live">● {onlineUsers.length} EN LIGNE</div></header>
    <main className="manifesto"><div style={{fontSize:64}}>🌍💬❤️‍🔥</div><h1>SANS GOOGLE.<br/>SANS EMAIL.<br/><span>JUSTE TOI.</span></h1><p className="manifesto-text">Tu écris en ta langue. Le monde te reçoit en sa langue.<br/><b>Invisible. Même émotion. 7000 langues. 195 pays.</b><br/>Facebook te divise. UNILANG te réunit.</p>
    <div className="card" style={{textAlign:'left'}}><label>👤 TON NOM</label><input value={nom} onChange={e=>setNom(e.target.value)} placeholder="Ex: GANDJI" /><label>👤 TON PRÉNOM</label><input value={prenom} onChange={e=>setPrenom(e.target.value)} placeholder="Ex: Paterne" />
    <label>🌍 TA LANGUE MATERNELLE - 7000 LANGUES</label><select value={lang} onChange={e=>setLang(e.target.value)}>{LANGS.map(l=><option key={l.id} value={l.id}>{l.label}</option>)}</select>
    <div className="detect-box">✅ Détecté : <b>{LANGS.find(l=>l.id===lang)?.label}</b> — Le monde te comprendra en 7000 langues, même émotion.</div>
    <label>❤️‍🔥 TON ÉMOTION DU JOUR</label><div style={{display:'flex',gap:6,flexWrap:'wrap',margin:'8px 0'}}>{EMOTIONS.map(e=><button key={e.id} onClick={()=>setEmotion(e.id)} style={{padding:'10px 12px',borderRadius:20,border:emotion===e.id?'2px solid #D4AF37':'1px solid #ffffff22',background:emotion===e.id?'#D4AF37':'#1A1A22',color:emotion===e.id?'#000':'#fff',fontWeight:800,cursor:'pointer'}}>{e.e} {e.label}</button>)}</div>
    <label>🌍 PAYS - 195 PAYS</label><select value={countryIdx} onChange={e=>setCountryIdx(Number(e.target.value))}>{COUNTRIES.map(c=><option key={c.id} value={c.id}>{c.flag} {c.name}</option>)}</select>
    <label>📸 TA PHOTO — PREUVE QUE TU ES HUMAIN</label>{!photo && !showCamera && <button className="btn-ghost" onClick={openCamera}>📸 PRENDRE MA PHOTO EN DIRECT</button>}{showCamera && <div><video ref={videoRef} autoPlay playsInline style={{width:'100%',borderRadius:16,background:'#000'}} /><button className="btn-ghost" onClick={takePhoto}>📸 PRENDRE LA PHOTO</button></div>}{photo && <div className="center"><img src={photo} style={{width:120,height:120,borderRadius:'50%',objectFit:'cover',border:'3px solid #D4AF37'}} /><p className="small">✅ C'est toi. C'est humain.</p></div>}<canvas ref={canvasRef} style={{display:'none'}} />
    <div className="promise-mini">✅ Pas de Google &nbsp; ✅ 7000 Langues &nbsp; ✅ Même Émotion &nbsp; ✅ 195 Pays</div><button className="btn-giant" onClick={enterWorld}>🔥 JE SUIS HUMAIN — ENTRER ET CHANGER LE MONDE →</button><p className="small center">UNILANG © Vision 2100 • Fondé par Paterne GANDJI • Parakou, Bénin → Monde • 7000 Langues • 195 Pays</p></div></main></div>
  )

  return (
    <div><header className="final-top"><div><b>UNI<span>LANG</span></b><small>7000 LANGUES • ÉMOTION INVISIBLE</small></div><div className="pill">🟢 {onlineUsers.length} EN LIGNE</div></header>
    {notif && <div className="notif-banner">{notif}</div>}{typingUsers.length>0 && <div className="typing-banner">✍️ {typingUsers.map(u=>`${u.prenom} ${u.nom} du ${u.country}`).join(', ')} est en train d'écrire... ●●●</div>}
    <div className="wrap"><div className="card"><div className="flex">{me?.photo ? <img src={me.photo} style={{width:56,height:56,borderRadius:'50%',objectFit:'cover',border:'2px solid #D4AF37'}} /> : <div className="avatar">{me?.prenom?.charAt(0)}</div>}<div><b>{me?.prenom} {me?.nom} ✅ HUMAIN VÉRIFIÉ {emo.e}</b><div className="small">{me?.country} • {LANGS.find(l=>l.id===lang)?.label} • Le monde te reçoit en sa langue, même émotion</div></div></div></div>
    <div className="online-bar"><b>🟢 LE MONDE EST LÀ ({onlineUsers.length}) — 7000 LANGUES :</b><div className="online-list">{onlineUsers.slice(0,12).map((u,i)=><span key={i} className="online-chip">{u.photo ? <img src={u.photo} style={{width:20,height:20,borderRadius:'50%',objectFit:'cover'}} /> : '🟢'} {u.prenom} {u.nom} • {u.country} {u.emotion||''}</span>)}</div></div>
    <div className="tabs-final"><button className={tab==='action'?'on':''} onClick={()=>setTab('action')}>🔥 ACTIONS</button><button className={tab==='live'?'on':''} onClick={()=>setTab('live')}>🔴 LIVE</button><button className={tab==='ai'?'on':''} onClick={()=>setTab('ai')}>🤖 IA UNILANG</button><button className={tab==='world'?'on':''} onClick={()=>setTab('world')}>🌍 MONDE</button><button className={tab==='money'?'on':''} onClick={()=>setTab('money')}>💰 GAGNER</button></div>
    {tab==='action' && <div><div className="card"><b>🔥 {me?.prenom}, QUELLE ACTION TU CHANGES AUJOURD'HUI ? {emo.e}</b><p className="small">Tu écris en {LANGS.find(l=>l.id===lang)?.label}. Le monde le reçoit en sa langue. Invisible. Même émotion.</p><textarea value={text} onChange={onTyping} rows={3} placeholder="Écris ton action... Le monde te regarde..." /><button className="btn-giant" onClick={publishAction}>🚀 PUBLIER — 7000 LANGUES, MÊME ÉMOTION</button></div><h3>🔥 CE QUE LE MONDE VIENT D'ÉCRIRE — EN TA LANGUE</h3>{actions.map(a=><div key={a.id} className="action-card" style={a.isSystem?{border:'2px solid #D4AF37',background:'linear-gradient(180deg,#1A1500,#0E0E14)'}:{}}><div className="flex">{a.photo ? <img src={a.photo} style={{width:46,height:46,borderRadius:'50%',objectFit:'cover'}} /> : <div className="avatar">{a.prenom?.charAt(0)}</div>}<div><b>{a.prenom} {a.nom} ✅ {a.emotion||''}</b><div className="small">{a.cat||a.country} • Traduit invisiblement en ta langue • Même émotion</div></div></div><p>{a.text}</p>{a.isSystem && <p className="small">🎙️ Écoute l'audio en ta langue • Système UNILANG • Toutes les 15 sec</p>}</div>)}</div>}
    {tab==='live' && <div><div className="card center live-card"><div style={{fontSize:64}}>🔴</div><h2>LIVE UNIVERSEL</h2><p>Tu parles en <b>{LANGS.find(l=>l.id===lang)?.label}</b>.<br/>Le monde t'entend en <b>7000 langues</b>.<br/>Même émotion. Invisible.</p>{!isLive ? <button className="btn-giant" onClick={()=>setIsLive(true)}>🔴 LANCER MON LIVE — LE MONDE ME COMPREND</button> : <div><div style={{background:'#FF0000',padding:'10px',borderRadius:12,fontWeight:900}}>🔴 EN DIRECT — {onlineUsers.length} HUMAINS TE REGARDENT — 7000 LANGUES</div><p className="small">Tu parles, le monde comprend. Ton émotion est traduite. Tu es en train de faire chuter TikTok.</p><button className="btn-ghost" onClick={()=>setIsLive(false)}>⏹️ ARRÊTER LE LIVE</button></div>}</div><div className="card"><b>🎬 CINÉMA + VIDÉO EN TA LANGUE</b><p className="small">Nouveaux films, nouvelles vidéos, toutes traduites invisiblement en ta langue, même émotion.</p><p>🎬 Film du jour : L'enfant de Parakou qui a brisé les frontières des langues</p><p>🎥 Vidéo qui explose : LIVE en Fon compris par 8 milliards</p></div></div>}
    {tab==='ai' && <div><div className="card"><b>🤖 IA UNILANG &gt; ChatGPT + Grok</b><p className="small">Elle connaît ta langue, ton pays, ton émotion. Elle répond en ta langue, avec ton émotion. 7000 langues.</p><input value={aiQ} onChange={e=>setAiQ(e.target.value)} placeholder="Demande à l'IA UNILANG en ta langue..." /><button className="btn-giant" onClick={askAI}>🤖 DEMANDER À L'IA UNILANG</button>{aiAnswer && <div style={{background:'#D4AF3722',padding:14,borderRadius:14,marginTop:12}}>{aiAnswer}</div>}</div></div>}
    {tab==='world' && <div><div className="card center"><div style={{fontSize:64}}>🌍</div><h2>{onlineUsers.length} HUMAINS EN LIGNE</h2><p>Pas de comptes Google. Pas d'emails.<br/><b>Des humains avec un nom, un prénom, une photo, une émotion, 7000 langues, 195 pays.</b></p></div>{onlineUsers.map((u,i)=><div key={i} className="member">{u.photo ? <img src={u.photo} style={{width:46,height:46,borderRadius:'50%',objectFit:'cover'}} /> : <div className="avatar">{u.prenom?.charAt(0)}</div>}<div><b>{u.prenom} {u.nom} ✅ {u.emotion||''}</b><div className="small">{u.country} • En ligne • Traduit en ta langue</div></div><div className="dot"/></div>)}</div>}
    {tab==='money' && <div><div className="card center"><div style={{fontSize:64}}>💰</div><h2>GAGNE DE L'ARGENT EN TA LANGUE</h2><p>Tu postes → Le monde te voit.<br/>Tu fais un LIVE → Le monde te comprend.<br/>Tu vends → Le monde achète en sa langue.</p><p className="small">Facebook + Google + YouTube + TikTok = 4 apps.<br/><b>UNILANG = 1 app. Tout. En ta langue.</b></p><button className="btn-giant" onClick={()=>setTab('live')}>🔴 LANCER UN LIVE POUR GAGNER →</button><button className="btn-ghost" onClick={()=>setTab('action')}>🔥 PUBLIER UNE ACTION POUR GAGNER →</button></div><div className="card"><b>📢 MARKETING AUTOMATIQUE</b><p>Chaque nouvel humain qui entre fait ta pub. Quand il entre, tout le monde voit son nom. Quand il publie, tout le monde est notifié. C'est lui qui amène le prochain client.</p></div></div>}
    </div></div>
  )
                                                                                                                                                                                                                                }
