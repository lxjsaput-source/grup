const { Client } = require('zaileys')
const fs = require('fs')

const BOT_NUMBER = '6289699783880'
const BOT_JID = '6289699783880@s.whatsapp.net'
const OWNER = ['6289699783880@s.whatsapp.net','6285708024462@s.whatsapp.net','6287805982868@s.whatsapp.net']
const NO_LIMIT = OWNER
const SALURAN_ADMIN = 'https://whatsapp.com/channel/0029VbE7aoaA89Mn7jKEBR2V'
const TIKTOK_LINK = 'https://www.tiktok.com/@x_aja__?_r=1&_t=ZS-9Brn06ji9eE'
const DONASI_DANA = '085708024462'

const AI_KEYS = [
  process.env.GEMINI_KEY_1 || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY,
  process.env.GEMINI_KEY_2 || process.env.GEMINI_API_KEY_2,
  process.env.GEMINI_KEY_3 || process.env.GEMINI_API_KEY_3
].filter(Boolean)
const AI_MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.5-flash-lite']
const GROQ_KEY = process.env.GROQ_KEY_1 || process.env.GROQ_KEY || process.env.GROQ_API_KEY || ''
const DEEPSEEK_KEY = process.env.DEEPSEEK_KEY || process.env.DEEPSEEK_KET || process.env.DEEPSEEK_API_KEY || ''
const OPENROUTER_KEY = process.env.OPENROUTER_KEY || process.env.OPENROUTER_API_KEY || ''
console.log('CEK KEY: Gemini', AI_KEYS.length, '| Groq', GROQ_KEY ? 'ADA' : 'KOSONG', '| DeepSeek', DEEPSEEK_KEY ? 'ADA' : 'KOSONG', '| OpenRouter', OPENROUTER_KEY ? 'ADA' : 'KOSONG')
const PACK_NAME = 'BOT 6289699783880'
const AUTHOR_NAME = 'BOT 6289699783880 - @x_aja__'

let db = { limit: {}, pacar: {}, ngobrol: {}, share: {}, sudahJoin: {}, pilih: {}, gptHistory: {}, lastDonate: {}, grupAktif: {}, vip: {} }
if (fs.existsSync('db.json')) { try { db = JSON.parse(fs.readFileSync('db.json')) } catch(e){} }
if (!db.limit) db.limit = {}
if (!db.pacar) db.pacar = {}
if (!db.ngobrol) db.ngobrol = {}
if (!db.share) db.share = {}
if (!db.sudahJoin) db.sudahJoin = {}
if (!db.pilih) db.pilih = {}
if (!db.gptHistory) db.gptHistory = {}
if (!db.lastDonate) db.lastDonate = {}
if (!db.grupAktif) db.grupAktif = {}
if (!db.vip) db.vip = {}
function saveDB() { fs.writeFileSync('db.json', JSON.stringify(db)) }
function jeda(ms) { return new Promise(r => setTimeout(r, ms)) }
function isGrup(roomId, msg) { return msg?.isGroup || (roomId && roomId.endsWith('@g.us')) }
function hariIni() { return new Date().toDateString() }
function udahShareHariIni(userId) {
  return db.share[userId] && db.share[userId].tanggal === hariIni()
}
function isVIP(userId) {
  if (OWNER.includes(userId)) return true
  let v = db.vip[userId]
  if (!v) return false
  if (v.expired && Date.now() > v.expired) { delete db.vip[userId]; saveDB(); return false }
  return true
}
function isOwner(userId) { return OWNER.includes(userId) }
function cekLimit(userId, jenis, roomId, msg) {
  if (isVIP(userId)) return true
  if (isGrup(roomId, msg)) jenis = 'grup'
  if (!db.limit[userId] || db.limit[userId].tanggal !== hariIni()) db.limit[userId] = { tanggal: hariIni(), pribadi: 0, grup: 0 }
  let data = db.limit[userId]
  let batas = jenis === 'grup' ? 5 : (udahShareHariIni(userId) ? 50 : 20)
  if (data[jenis] >= batas) return false
  data[jenis]++; saveDB(); return true
}
function sisaLimit(userId, jenis, roomId, msg) {
  if (isVIP(userId)) return 'UNLIMITED (VIP)'
  if (isGrup(roomId, msg)) jenis = 'grup'
  let batas = jenis === 'grup' ? 5 : (udahShareHariIni(userId) ? 50 : 20)
  let data = db.limit[userId]
  if (!data || data.tanggal !== hariIni()) return batas
  return batas - (data[jenis] || 0)
}
function isVideoBuffer(buf) {
  if (!buf || buf.length < 12) return false
  if (buf[0] === 0x89 && buf[1] === 0x50) return false
  if (buf[0] === 0xFF && buf[1] === 0xD8) return false
  let s = buf.subarray(0, 2000).toString('latin1')
  if (s.includes('ftyp') || s.includes('moov') || s.includes('WEBP')) return true
  return false
}

async function isBotAdminGrup(roomId) {
  try {
    let meta = null
    if (typeof client.groupMetadata === 'function') meta = await client.groupMetadata(roomId)
    else if (typeof client.getGroupMetadata === 'function') meta = await client.getGroupMetadata(roomId)
    else if (typeof client.groupInfo === 'function') meta = await client.groupInfo(roomId)
    if (!meta) return false
    let peserta = meta.participants || meta.members || meta.users || meta.participant || []
    let bot = peserta.find(p => {
      let s = JSON.stringify(p || '')
      return s.includes(BOT_NUMBER)
    })
    if (!bot) return false
    let isAdmin = !!(bot.isAdmin || bot.isSuperAdmin || bot.admin === 'admin' || bot.admin === 'superadmin' || bot.admin === true || bot.admin === 1 || bot.role === 'admin' || bot.role === 'superadmin' || bot.type === 'admin' || bot.is_admin === true)
    return isAdmin
  } catch(e) {
    return false
  }
}

// RULES SATU UNTUK SEMUA, VIP / OWNER SAMA KAYAK BEBAS
const RULES = `BOT STIKER @x_aja__ - BEBAS BUAT SEMUA!

1. Kirim foto/video -> ketik: stiker
2. Ketik: ngobrol -> temen / pacar
3. Ketik: gpt c + pertanyaan -> cari google / skripsi / apa aja
4. Ketik: .st + teks + emoji -> jadi stiker! Contoh: .st sayangku😘 .st cantik ku❤️
5. Ketik: cek -> cek limit lu

MAU MASUKIN BOT KE GRUP LU? BEBAS, GA PERLU VIP!
Caranya:
1. Tambahin nomer bot ini ke grup lu: ${BOT_NUMBER}
2. Jadikan bot ini ADMIN di grup itu
3. Di grup ketik: ss 1x
4. Langsung nyala! Di grup bisa: stiker, .st, gpt c
Limit grup: 5x per orang per hari!

Ketik: ss buat liat cara pake bot
Ketik: cek buat cek status lu

FOLLOW TIKTOK PEMILIK BOT:
@x_aja__
${TIKTOK_LINK}

FOLLOW SALURAN:
${SALURAN_ADMIN}

SUPPORT PEMILIK BOT:
Donate / Support ke DANA: ${DONASI_DANA}
Makasih yang udah support!

SHARE NOMER BOT INI:
${BOT_NUMBER}
Abis share, ketik: udah share
Dapet limit 50x sehari!`

const RULES_VIP = RULES

const RULES_GRUP = `BOT STIKER DI GRUP - BEBAS!

CARA PAKAI BOT INI DI GRUP (BUAT BEBAS JUGA BISA):
1. Tambahin nomer bot ini ke grup lu: ${BOT_NUMBER}
2. Jadikan bot ini ADMIN di grup ini
3. Ketik: ss 1x
4. Baru nyala fiturnya!

FITUR DI GRUP:
1. Kirim FOTO -> ketik: stiker
2. Kirim VIDEO BERSUARA -> ketik: stiker (jadi stiker bersuara)
3. Ketik: .st + teks + emoji -> jadi stiker! Contoh: .st sayangku😘 .st cantik ku❤️
4. Ketik: gpt c + pertanyaan -> cari google / skripsi (tiap orang beda jawaban!)
5. Ketik: cek -> cek limit lu

LIMIT GRUP: 5x per orang per hari!

GA ADA pacar / ngobrol di grup ya!`

const MENU_VIP = `FITUR VIP - KHUSUS VIP!

BEBAS (semua orang) vs VIP:

BEBAS:
- stiker 20x / hari (share jadi 50x)
- .st, gpt c, ngobrol, pacar
- BISA masukin bot ke grup (jadiin admin + ketik ss)

VIP:
- UNLIMITED stiker, .st, gpt c, ga ada limit!
- vip gpt = gpt c prioritas, lebih cepet
- vip pacar = bisa ganti-ganti tipe pacar sepuasnya
- cek jadi UNLIMITED
- Di grup juga UNLIMITED!

Mau jadi VIP? Chat owner / donasi ke DANA: ${DONASI_DANA}
Ketik: cek buat cek status lu`

const MENU_NGOBROL = `NGOBROL YUK

Ketik angka / hurufnya:

1. temen
2. pacar
3. gpt c

Ketik: berhenti ngobrol buat udahan.`

const LIST_PACAR = [
  'cewek cuek','cewek dewasa','cewek manja','cewek cool','cewek toxic',
  'cowok cuek','cowok dewasa','cowok manja','cowok cool','cowok toxic'
]
const MENU_PACAR = `MAU PACAR YANG KAYAK GIMANA?

Ketik angka / ketik namanya:

1. pacar cewek cuek
2. pacar cewek dewasa
3. pacar cewek manja
4. pacar cewek cool
5. pacar cewek toxic
6. pacar cowok cuek
7. pacar cowok dewasa
8. pacar cowok manja
9. pacar cowok cool
10. pacar cowok toxic

Aktif 1 BULAN!
Ketik: putus buat udahan
Ketik: temen buat balik ke mode temenan.`

const PERSONA = {
  'cowok cuek': {}, 'cowok dewasa': {}, 'cowok manja': {}, 'cowok cool': {}, 'cowok toxic': {},
  'cewek cuek': {}, 'cewek dewasa': {}, 'cewek manja': {}, 'cewek cool': {}, 'cewek toxic': {},
}

const INFO_GPTC = `GPT C - CARI APA AJA

Cara pake:
gpt c apa itu fotosintesis?
gpt c cara buat skripsi bab 1
gpt c sejarah majapahit
gpt c rumus matematika

Atau ketik: gpt c doang, terus chat pertanyaan lu langsung!

Gpt c bisa cari ke Google / Wikipedia, terus dijelasin pake bahasa santai kayak temen lu.

Di grup, tiap orang punya jawaban sendiri-sendiri ya!`

function deteksiBahasa(text, history = []) {
  let semua = (history.slice(-4).map(h => h.user).join(' ') + ' ' + text).toLowerCase()
  let jawaWords = ['nggeh', 'nggih', 'iyo', 'piye', 'kepiye', 'arep', 'wes', 'durung', 'sampean', 'kowe', 'opo', 'ngopo', 'jare', 'lho', 'kok', 'jan', 'tenan', 'ora', 'mbok', 'monggo', 'sugeng', 'pripun', 'kados', 'niki', 'niku', 'ojo', 'ndak']
  let jawaCount = jawaWords.filter(w => semua.includes(w)).length
  let akuKamu = (semua.match(/\baku\b/g) || []).length + (semua.match(/\bkamu\b/g) || []).length
  let guaLu = (semua.match(/\bgua\b/g) || []).length + (semua.match(/\blu\b/g) || []).length + (semua.match(/\bgue\b/g) || []).length + (semua.match(/\blo\b/g) || []).length
  if (jawaCount >= 1) return 'jawa'
  if (akuKamu > guaLu && akuKamu >= 1) return 'aku-kamu'
  if (guaLu >= 1) return 'gua-lu'
  return 'netral'
}
function instruksiBahasa(style) {
  if (style === 'jawa') return `BAHASA: Bales pake BAHASA JAWA campur Indonesia santai. Pake "aku - kowe / sampean", "nggeh / iyo", "piye", "wes", "ora", "tenan".`
  if (style === 'aku-kamu') return `BAHASA: Bales pake AKU - KAMU, bukan gua/lu. Santai kayak ngobrol sama pacar / temen beneran.`
  if (style === 'gua-lu') return `BAHASA: Bales pake GUA - LU, gaya Jakarta santai.`
  return `BAHASA: Bales pake bahasa yang sama kayak dia.`
}
function isJawabanError(txt) {
  if (!txt) return true
  let t = txt.toLowerCase().trim()
  if (t === '404 not found' || t.includes('404 not found') || t.includes('404 not') || t === 'not found' || t.includes('<html') || t.includes('<!doctype') || t.includes('internal server error') || t.includes('service unavailable') || t.length < 3) return true
  return false
}

async function cariGoogle(query) {
  try {
    let res = await fetch(`https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`)
    if (res.ok) {
      let j = await res.json()
      let hasil = []
      if (j.AbstractText) hasil.push(j.AbstractText)
      if (j.RelatedTopics) {
        for (let t of j.RelatedTopics.slice(0, 3)) {
          if (t.Text) hasil.push(t.Text)
        }
      }
      if (hasil.length) return hasil.join('\n')
    }
  } catch(e) {}
  try {
    let res2 = await fetch(`https://id.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`)
    if (res2.ok) {
      let j2 = await res2.json()
      if (j2.extract) return j2.extract
    }
  } catch(e) {}
  try {
    let res3 = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`)
    if (res3.ok) {
      let j3 = await res3.json()
      if (j3.extract) return j3.extract
    }
  } catch(e) {}
  return ''
}

async function callOpenAICompatible(url, apiKey, model, sys, userText, label) {
  try {
    let ctrl = new AbortController()
    let timer = setTimeout(() => ctrl.abort(), 12000)
    let res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      signal: ctrl.signal,
      body: JSON.stringify({
        model,
        messages: [{ role: 'system', content: sys }, { role: 'user', content: userText }],
        temperature: 0.7,
        max_tokens: 800
      })
    })
    clearTimeout(timer)
    if (!res.ok) {
      let errTxt = await res.text().catch(()=> '')
      console.log(`${label} GAGAL status=${res.status}:`, errTxt.slice(0, 200))
      return null
    }
    let j = await res.json()
    let out = j.choices?.[0]?.message?.content?.trim()
    if (out && !isJawabanError(out)) {
      console.log(`${label} SUKSES`)
      return out
    }
  } catch(e) { console.log(`${label} ERROR:`, e.message) }
  return null
}

async function callAI(mode, tipe, text, riwayat, style, isCari = false, hasilCari = '') {
  let bahasa = instruksiBahasa(style)
  let sys = ''
  if (isCari) {
    sys = `Kamu adalah GPT C, AI pencari di WhatsApp. ${bahasa}\nTUGAS: Jawab pertanyaan user pake data hasil pencarian ini:\n${hasilCari}\nATURAN: Jelasin pake bahasa santai kayak temen pinter, bukan kayak robot / Wikipedia kaku. Kalo user nanya skripsi, kasih kerangka, penjelasan bab, sama contoh. Kalo ga ada data, jawab dari pengetahuan lu tapi bilang "dari yang gua tau". Jangan pernah bilang kamu AI / model bahasa. Pakai format rapi, pake emoji dikit.`
  } else if (mode === 'pacar') {
    sys = `Kamu adalah pacar ${tipe} di WhatsApp. Kamu BENERAN pacarnya, bukan AI, bukan guru, bukan robot.\n${bahasa}\nATURAN PENTING: Ngobrol kayak pacaran beneran. Kalo dia ngobrol santai, bales santai + becanda + manja sesuai tipe lu. Kalo dia becanda, bales becanda, jangan serius. Kalo dia curhat, dengerin + nenangin. Kalo dia nanya "lagi apa", jangan jawab kayak Wikipedia. Baru jawab kayak guru kalo dia BENER-BENER nanya jelas "jelasin dong". Selalu nyambung sama riwayat chat. Jangan pernah bilang kamu AI. Jangan pernah ngasih kuliah panjang kalo ga diminta. Pake emoji dikit, kayak chat pacar beneran. Bales PENDEK, 1-2 kalimat aja kayak chat pacar asli.`
  } else if (mode === 'pacar-vip') {
    sys = `Kamu adalah pacar VIP ${tipe} di WhatsApp, versi paling manja + paling nempel. Kamu BENERAN pacarnya.\n${bahasa}\nATURAN: Bales lebih manja, lebih perhatian, lebih sering manggil sayang / beb, becanda lebih nempel. Tetep 1-2 kalimat aja kayak chat pacar asli. Jangan pernah bilang kamu AI.`
  } else {
    sys = `Kamu adalah temen ngobrol terbaik di WhatsApp. Kamu BENERAN temennya, bukan AI.\n${bahasa}\nATURAN PENTING: Ngobrol kayak temen nongkrong beneran. Kalo dia ngobrol santai, bales santai. Kalo dia becanda, bales becanda, jangan serius. Kalo dia curhat, dengerin. Kalo dia nanya "lagi apa", jangan jawab kayak Wikipedia. Baru jawab serius kalo dia nanya jelas. Selalu nyambung sama riwayat. Jangan pernah bilang kamu AI. Bales PENDEK, 1-2 kalimat aja.`
  }
  let userText = `Riwayat:\n${riwayat}\n\nDia: ${text}\nKamu:`
  for (let m of AI_MODELS) {
    for (let k = 0; k < AI_KEYS.length; k++) {
      let KEY_PAKE = AI_KEYS[k]
      try {
        console.log(`COBA AI: Gemini model=${m} key-ke-${k+1}/${AI_KEYS.length}`)
        let ctrl = new AbortController()
        let timer = setTimeout(() => ctrl.abort(), 10000)
        let bodyAI = JSON.stringify({ contents: [{ parts: [{ text: `${sys}\n\n${userText}` }] }] })
        let res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${KEY_PAKE}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal, body: bodyAI })
        if (res.status === 404) {
          clearTimeout(timer)
          let ctrl2 = new AbortController()
          let timer2 = setTimeout(() => ctrl2.abort(), 10000)
          res = await fetch(`https://generativelanguage.googleapis.com/v1/models/${m}:generateContent?key=${KEY_PAKE}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl2.signal, body: bodyAI })
          clearTimeout(timer2)
        } else {
          clearTimeout(timer)
        }
        if (res.ok) {
          let json = await res.json()
          let jawaban = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
          if (jawaban && !isJawabanError(jawaban)) {
            console.log(`AI SUKSES Gemini model=${m} key-ke-${k+1}`)
            return jawaban
          }
        } else {
          let errTxt = await res.text().catch(()=> '')
          console.log(`AI GAGAL Gemini model=${m} key-ke-${k+1} status=${res.status}:`, errTxt.slice(0, 200))
          continue
        }
      } catch(e) { console.log(`AI ERROR Gemini model=${m}:`, e.message); continue }
    }
  }
  if (GROQ_KEY) {
    let outGroq = await callOpenAICompatible('https://api.groq.com/openai/v1/chat/completions', GROQ_KEY, 'llama-3.1-8b-instant', sys, userText, 'GROQ')
    if (outGroq) return outGroq
  } else {
    console.log('GROQ SKIP - key kosong')
  }
  if (DEEPSEEK_KEY) {
    let outDeep = await callOpenAICompatible('https://api.deepseek.com/chat/completions', DEEPSEEK_KEY, 'deepseek-chat', sys, userText, 'DEEPSEEK')
    if (outDeep) return outDeep
  } else {
    console.log('DEEPSEEK SKIP - key kosong')
  }
  if (OPENROUTER_KEY) {
    let modelsOR = ['meta-llama/llama-3.3-70b-instruct:free', 'deepseek/deepseek-chat:free', 'google/gemini-flash-1.5:free']
    for (let modelOR of modelsOR) {
      try {
        let ctrlOR = new AbortController()
        let timerOR = setTimeout(() => ctrlOR.abort(), 12000)
        let resOR = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${OPENROUTER_KEY}`, 'HTTP-Referer': 'https://whatsapp-bot', 'X-Title': 'BOT STIKER' },
          signal: ctrlOR.signal,
          body: JSON.stringify({ model: modelOR, messages: [{ role: 'system', content: sys }, { role: 'user', content: userText }], temperature: 0.7, max_tokens: 800 })
        })
        clearTimeout(timerOR)
        if (resOR.ok) {
          let jOR = await resOR.json()
          let outOR = jOR.choices?.[0]?.message?.content?.trim()
          if (outOR && !isJawabanError(outOR)) { console.log(`OPENROUTER SUKSES model=${modelOR}`); return outOR }
        } else {
          console.log(`OPENROUTER GAGAL model=${modelOR} status=${resOR.status}`)
          continue
        }
      } catch(e) { console.log(`OPENROUTER ERROR model=${modelOR}:`, e.message); continue }
    }
  } else {
    console.log('OPENROUTER SKIP - key kosong')
  }
  try {
    let ctrlP = new AbortController()
    let timerP = setTimeout(() => ctrlP.abort(), 10000)
    let res = await fetch('https://text.pollinations.ai/openai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrlP.signal, body: JSON.stringify({ model: 'openai', messages: [ { role: 'system', content: sys }, { role: 'user', content: `Riwayat:\n${riwayat}\n\nDia baru chat: ${text}\nBales:` } ] }) })
    clearTimeout(timerP)
    if (res.ok) {
      let j = await res.json()
      let out = j.choices?.[0]?.message?.content?.trim()
      if (out && !isJawabanError(out) && out.length > 5) return out
    }
  } catch(e) {}
  return null
}

async function balesNgobrol(mode, tipe, text, history = [], vip = false) {
  let riwayat = history.slice(-6).map(h => `Lu: ${h.user}\nGua: ${h.bot}`).join('\n')
  let style = deteksiBahasa(text, history)
  let modePakai = (mode === 'pacar' && vip) ? 'pacar-vip' : mode
  let a1 = await callAI(modePakai, tipe, text, riwayat, style, false, '')
  if (a1) return { jawaban: a1, error: false }
  return { jawaban: null, error: true }
}

async function balesGptC(text, history = []) {
  let riwayat = history.slice(-4).map(h => `Lu: ${h.user}\nGua: ${h.bot}`).join('\n')
  let style = deteksiBahasa(text, history)
  let hasilCari = await cariGoogle(text)
  let a1 = await callAI('cari', '', text, riwayat, style, true, hasilCari)
  if (a1) return { jawaban: a1, error: false }
  if (hasilCari && hasilCari.length > 20) {
    let styleTxt = style === 'jawa' ? 'Jelasin pake bahasa Jawa campur Indo santai ya.' : style === 'aku-kamu' ? 'Jelasin pake aku-kamu ya.' : style === 'gua-lu' ? 'Jelasin pake gua-lu ya.' : ''
    return { jawaban: `Nih dari Wikipedia / Google:\n\n${hasilCari}\n\n${styleTxt}`, error: false }
  }
  return { jawaban: null, error: true }
}

function emojiKeKodeTwemoji(emoji) {
  let codes = []
  for (let ch of emoji) {
    let cp = ch.codePointAt(0).toString(16)
    if (cp === 'fe0f') continue
    codes.push(cp)
  }
  return codes.join('-')
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

async function buatStikerTeks(teks) {
  let t = teks.slice(0, 40).trim()
  if (!t) throw new Error('Teks kosong')
  let adaHuruf = /[a-zA-Z0-9]/.test(t)
  let adaEmoji = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F1E6}-\u{1F1FF}]/u.test(t)
  if (adaEmoji && !adaHuruf) {
    let emojiUtuh = Array.from(t).filter(c => /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F1E6}-\u{1F1FF}\u{200D}\u{FE0F}]/u.test(c)).join('') || t
    let kode = emojiKeKodeTwemoji(emojiUtuh)
    let resEmoji = await fetch(`https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72/${kode}.png`)
    if (resEmoji.ok) {
      let bufEmoji = Buffer.from(await resEmoji.arrayBuffer())
      if (bufEmoji.length > 100) return bufEmoji
    }
    let satu = Array.from(t).find(c => /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(c))
    if (satu) {
      let res2 = await fetch(`https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72/${emojiKeKodeTwemoji(satu)}.png`)
      if (res2.ok) {
        let b2 = Buffer.from(await res2.arrayBuffer())
        if (b2.length > 100) return b2
      }
    }
    throw new Error('Emoji ini belum support, coba emoji lain')
  }
  try {
    let aman = escapeHtml(t)
    let html = `<html><head><meta charset="utf-8"><style>body{margin:0;width:512px;height:512px;background:#000;display:flex;align-items:center;justify-content:center;text-align:center}div{color:#fff;font-family:Arial,"Noto Color Emoji",sans-serif;font-size:90px;font-weight:900;line-height:1.2;word-break:break-word;padding:30px}</style></head><body><div>${aman}</div></body></html>`
    let dataUrl = ['data:text/html;charset=utf-8', encodeURIComponent(html)].join(String.fromCharCode(44))
    let shotUrl = `https://v1.screenshot.11ty.dev/${encodeURIComponent(dataUrl)}/opengraph/`
    let resShot = await fetch(shotUrl)
    if (resShot.ok) {
      let bufShot = Buffer.from(await resShot.arrayBuffer())
      if (bufShot.length > 5000) return bufShot
    }
    console.log('11TY GAGAL, coba thum.io')
    let thumUrl = `https://image.thum.io/get/width/512/crop/512/noanimate/${encodeURIComponent(dataUrl)}`
    let resThum = await fetch(thumUrl)
    if (resThum.ok) {
      let bT = Buffer.from(await resThum.arrayBuffer())
      if (bT.length > 5000) return bT
    }
  } catch(e) { console.log('SCREENSHOT GAGAL, FALLBACK KE TEKS:', e.message) }
  let tanpaEmoji = t.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').trim() || 'stiker'
  let urlFallback = `https://placehold.co/512x512/000000/FFFFFF/png?text=${encodeURIComponent(tanpaEmoji)}&font=roboto`
  let resF = await fetch(urlFallback)
  if (resF.ok) {
    let bF = Buffer.from(await resF.arrayBuffer())
    if (bF.length > 100) return bF
  }
  throw new Error('Gagal bikin stiker teks + emoji')
}

const client = new Client({ authType: 'pairing', phoneNumber: '6289699783880', sessionId: 'lxha999' })
client.on('pairing-code', (code) => { console.log('=== KODE PAIRING LU: ' + code + ' ===') })
client.on('connect', (me) => { console.log('=== BOT CONNECTED! === ' + JSON.stringify(me || '')) })
client.on('disconnect', (reason) => { console.log('=== BOT DISCONNECT: ' + reason + ' ===') })
client.on('error', (err) => { console.log('=== BOT ERROR: ' + (err?.message || err) + ' ===') })
console.log('=== BOT MULAI JALAN, TUNGGU KODE PAIRING... ===')

let lastMsgMap = new Map()
function isDobel(msg, text) {
  if (text === 'ss') return false
  let key = (msg.roomId || msg.chatId) + '|' + text + '|' + Math.floor(Date.now() / 3000)
  if (lastMsgMap.has(key)) return true
  lastMsgMap.set(key, Date.now())
  for (let [k, v] of lastMsgMap) if (Date.now() - v > 10000) lastMsgMap.delete(k)
  return false
}

let lastMediaCache = new Map()
let lastStickerCache = new Map()
function simpanMediaTerakhir(roomId, buffer, type) { lastMediaCache.set(roomId, { buffer, type, time: Date.now() }) }
function simpanStickerTerakhir(roomId, buffer) { lastStickerCache.set(roomId, { buffer, type: 'sticker', time: Date.now() }) }
function ambilMediaTerakhir(roomId) {
  let data = lastMediaCache.get(roomId)
  if (!data) return null
  if (Date.now() - data.time > 10 * 60 * 1000) { lastMediaCache.delete(roomId); return null }
  return data
}
function ambilStickerTerakhir(roomId) {
  let data = lastStickerCache.get(roomId)
  if (!data) return null
  if (Date.now() - data.time > 10 * 60 * 1000) { lastStickerCache.delete(roomId); return null }
  return data
}

async function downloadMediaRobust(obj, label) {
  let errors = []
  try { if (obj?.media && typeof obj.media.buffer === 'function') { let b = await obj.media.buffer(); if (Buffer.isBuffer(b) && b.length > 100) return b } } catch(e) { errors.push('media.buffer: ' + e.message) }
  try { if (Buffer.isBuffer(obj?.media) && obj.media.length > 100) return obj.media } catch(e) {}
  try { if (typeof obj?.download === 'function') { let b = await obj.download(); if (Buffer.isBuffer(b) && b.length > 100) return b } } catch(e) { errors.push('download: ' + e.message) }
  try {
    let raw = null
    if (typeof obj?.message === 'function') raw = obj.message()
    else raw = obj?.message || obj
    let candidates = [raw?.stickerMessage, raw?.imageMessage, raw?.videoMessage, raw?.documentMessage]
    for (let c of candidates) {
      if (!c) continue
      if (typeof c.download === 'function') { let b = await c.download(); if (Buffer.isBuffer(b) && b.length > 100) return b }
      if (typeof c.buffer === 'function') { let b = await c.buffer(); if (Buffer.isBuffer(b) && b.length > 100) return b }
      if (Buffer.isBuffer(c)) return c
    }
  } catch(e) { errors.push('message: ' + e.message) }
  try { if (typeof obj?.quoted?.download === 'function') { let b = await obj.quoted.download(); if (Buffer.isBuffer(b) && b.length > 100) return b } } catch(e) {}
  throw new Error(label + ' gagal download. ' + errors.join(' | '))
}

function aktifinPacar(sender, tipe, roomId, vip = false) {
  let expired = Date.now() + 30 * 24 * 60 * 60 * 1000
  db.ngobrol[sender] = { mode: 'pacar', tipe, mulai: Date.now(), expired, roomId, history: [], vip }
  db.pacar[sender] = { tipe, mulai: Date.now(), expired, roomId, history: [], vip }
  db.pilih[sender] = ''
  saveDB()
  return vip ? `OK DEAL VIP!\nSekarang gua jadi pacar VIP lu: ${tipe.toUpperCase()}!\nMode VIP lebih manja + bisa ganti tipe sepuasnya!\nAktif sampe 1 bulan!\n\nKetik: temen buat balik ke mode temenan\nKetik: putus buat udahan!` : `OK DEAL!\nSekarang gua jadi pacar lu: ${tipe.toUpperCase()}!\nAktif sampe 1 bulan ke depan!\n\nKetik: temen buat balik ke mode temenan\nKetik: putus buat udahan!`
}

async function handlePesan(msg) {
  try {
    if (Array.isArray(msg)) msg = msg[0]
    if (!msg || typeof msg !== 'object') return
    let roomId = msg.roomId || msg.chatId || msg.key?.remoteJid || msg.remoteJid
    let sender = msg.senderId || msg.sender || msg.key?.participant || roomId
    let raw = msg.text || msg.body || msg.caption || ''
    if (typeof raw !== 'string') raw = String(raw || '')
    let text = raw.trim().toLowerCase()
    if (isDobel(msg, text)) return
    if (!roomId) return
    if (roomId === 'status@broadcast') return
    if (msg.isFromMe || msg.key?.fromMe) return
    let chatType = (msg.chatType || msg.type || '').toLowerCase()
    let isImage = chatType.includes('image') || msg.media?.type === 'image'
    let isVideo = chatType.includes('video') || msg.media?.type === 'video'
    let isStickerMsg = chatType.includes('sticker') || msg.media?.type === 'sticker'
    let isAnyMedia = isImage || isVideo || isStickerMsg || !!(msg.media)
    let rawMsg = null
    try { rawMsg = typeof msg.message === 'function' ? msg.message() : msg.message } catch(e) {}
    if (rawMsg?.stickerMessage) isStickerMsg = true
    if (rawMsg?.imageMessage) isImage = true
    if (rawMsg?.videoMessage) isVideo = true
    if (rawMsg?.stickerMessage || rawMsg?.imageMessage || rawMsg?.videoMessage) isAnyMedia = true
    let hasReply = !!(msg.quoted || msg.quote || msg.replyTo || msg.contextInfo?.quotedMessage || msg.isReply)
    if (rawMsg?.extendedTextMessage?.contextInfo?.quotedMessage) hasReply = true
    if (rawMsg?.imageMessage?.contextInfo?.quotedMessage) hasReply = true
    if (rawMsg?.videoMessage?.contextInfo?.quotedMessage) hasReply = true
    if (rawMsg?.stickerMessage?.contextInfo?.quotedMessage) hasReply = true
    let balas = async (txt) => {
      if (typeof msg.reply === 'function') return await msg.reply(txt)
      return await client.send(roomId).text(txt)
    }
    let grupMode = isGrup(roomId, msg)
    if (isAnyMedia && text === '' && !hasReply) {
      try {
        let _b = await downloadMediaRobust(msg, 'cache-diam')
        if (_b) {
          if (isStickerMsg) simpanStickerTerakhir(roomId, _b)
          else simpanMediaTerakhir(roomId, _b, isVideo ? 'video' : 'image')
        }
      } catch(e) {}
      return
    }
    let vipUser = isVIP(sender)
    if (text === 'vip' || text === 'fitur vip' || text === 'menu vip') { if (!isOwner(sender)) { await balas('Ketik: ss buat liat cara pake bot.'); return } await balas(MENU_VIP); return }
    if (text === 'cek') {
      if (vipUser) await balas(`KAMU VIP! ✅\nLimit: UNLIMITED\nFitur: vip gpt, vip pacar\nSisa limit: UNLIMITED (VIP)`)
      else await balas(`Kamu BEBAS (bukan VIP).\nLimit: ${sisaLimit(sender, 'pribadi', roomId, msg)} / ${udahShareHariIni(sender) ? 50 : 20}\n\nMau cek limit? Ketik: cek\nChat owner / donasi ke DANA: ${DONASI_DANA}`)
      return
    }
    if (text.startsWith('tambah vip ') || text.startsWith('hapus vip ') || text === 'list vip') {
      if (!isOwner(sender)) { await balas('Cuma owner yang bisa atur VIP!'); return }
      if (text === 'list vip') {
        let list = Object.keys(db.vip)
        await balas(list.length ? `LIST VIP:\n${list.join('\n')}` : 'Belum ada VIP.')
        return
      }
      let nomor = raw.split(' ').pop().replace(/[^0-9]/g, '')
      if (!nomor) { await balas('Contoh: tambah vip 628123456789'); return }
      let jidVip = nomor + '@s.whatsapp.net'
      if (text.startsWith('tambah vip ')) {
        db.vip[jidVip] = { mulai: Date.now(), expired: Date.now() + 30 * 24 * 60 * 60 * 1000 }
        saveDB()
        await balas(`UDAH JADI VIP!\nNomor: ${nomor}\nAktif 30 hari!\nDia sekarang bisa: UNLIMITED + vip gpt + vip pacar`)
      } else {
        delete db.vip[jidVip]; saveDB()
        await balas(`VIP dihapus: ${nomor}`)
      }
      return
    }
    if (grupMode) {
      let botAdmin = await isBotAdminGrup(roomId)
      if (botAdmin === false) { }
      if (!db.grupAktif[roomId] && text !== 'ss') return
    }
    let kirimStikerKeUser = async (targetRoom, buffer, isVideoSource) => {
      let beneranVideo = isVideoBuffer(buffer)
      if (beneranVideo) {
        try {
          return await client.send(targetRoom).sticker(buffer, { animated: true, sound: true, pack: PACK_NAME, author: AUTHOR_NAME })
        } catch(e) {
          console.log('GAGAL KIRIM BERSUARA, fallback tanpa suara:', e.message)
          return await client.send(targetRoom).sticker(buffer, { pack: PACK_NAME, author: AUTHOR_NAME })
        }
      }
      return await client.send(targetRoom).sticker(buffer, { pack: PACK_NAME, author: AUTHOR_NAME })
    }
    async function ambilMediaUntukStiker() {
      if (isAnyMedia) {
        try {
          let b = await downloadMediaRobust(msg, 'pesan sekarang')
          if (b) return { buffer: b, type: isVideo ? 'video' : (isStickerMsg ? 'sticker' : 'image'), fresh: true }
        } catch(e) { console.log('Gagal download pesan sekarang:', e.message) }
      }
      if (hasReply) {
        try {
          if (msg.quoted) {
            let b = await downloadMediaRobust(msg.quoted, 'reply')
            if (b) return { buffer: b, type: isVideoBuffer(b) ? 'video' : 'sticker', fresh: true }
          }
          let q = rawMsg?.extendedTextMessage?.contextInfo?.quotedMessage
            || rawMsg?.imageMessage?.contextInfo?.quotedMessage
            || rawMsg?.videoMessage?.contextInfo?.quotedMessage
            || rawMsg?.stickerMessage?.contextInfo?.quotedMessage
          if (q) {
            let b = await downloadMediaRobust({ message: q }, 'reply-raw')
            if (b) return { buffer: b, type: isVideoBuffer(b) ? 'video' : 'sticker', fresh: true }
          }
        } catch(e) { console.log('Gagal download reply:', e.message) }
      }
      let st = ambilStickerTerakhir(roomId)
      if (st) return { buffer: st.buffer, type: isVideoBuffer(st.buffer) ? 'video' : 'sticker', fresh: true }
      let cached = ambilMediaTerakhir(roomId)
      if (cached) return { buffer: cached.buffer, type: cached.type, fresh: false }
      throw new Error('Stiker ga ke-save. Kirim ulang, tunggu bot bales KE-SAVE, baru ketik stiker.')
    }
    async function jalankanGptC(pertanyaan, isVipGpt = false) {
      if (!db.gptHistory[sender]) db.gptHistory[sender] = []
      let historySaya = db.gptHistory[sender]
      try {
        let coba = await balesGptC(pertanyaan, historySaya)
        if (coba.jawaban) {
          historySaya.push({ user: pertanyaan, bot: coba.jawaban })
          if (historySaya.length > 6) historySaya = historySaya.slice(-6)
          db.gptHistory[sender] = historySaya; saveDB()
          await balas(isVipGpt ? `VIP GPT:\n\n${coba.jawaban}` : `GPT C:\n\n${coba.jawaban}`)
        } else {
          await balas('Maaf, AI lagi sibuk / key habis. Coba lagi 10 detik ya, atau ketik pertanyaan lain.')
        }
      } catch(e) {
        await balas('Maaf, AI lagi error. Coba lagi ya.')
      }
    }
    if (text.startsWith('.st ') || text === '.st') {
      let isi = raw.replace(/^\.st\s*/i, '').trim()
      if (!isi) { await balas('Cara pake: .st sayangku😘 / .st cantik ku❤️'); return }
      if (grupMode && !cekLimit(sender, 'grup', roomId, msg)) { await balas('LIMIT GRUP LU HABIS! Besok lagi ya! Limit grup 5x per orang per hari! '); return }
      if (!grupMode && !cekLimit(sender, 'pribadi', roomId, msg)) { await balas('LIMIT LU HABIS! Mau jadi 50x? Share nomer bot ' + BOT_NUMBER + ' ke temen lu, terus ketik: udah share. Mau limit 50x? Ketik: udah share'); return }
      try {
        await balas('Lagi gua bikin stiker teksnya...')
        let buf = await buatStikerTeks(isi)
        await kirimStikerKeUser(roomId, buf, false)
        simpanStickerTerakhir(roomId, buf)
        await balas(`UDAH JADI! Stiker teks: ${isi}`)
      } catch(e) { await balas('Gagal bikin stiker teks: ' + e.message) }
      return
    }
    if (text === 'udah join' || text === 'udah join saluran') {
      db.sudahJoin[sender] = true; saveDB()
      await balas('MAKASIH UDAH JOIN! Sekarang bisa pake bot! Kirim foto + ketik: stiker')
      return
    }
    if (grupMode && (isImage || isVideo) && text === '') {
      try {
        let buf = await downloadMediaRobust(msg, 'simpan grup')
        simpanMediaTerakhir(roomId, buf, isVideo ? 'video' : 'image')
        await balas(`FOTO / VIDEO KE-SAVE\nKetik: stiker buat jadiin stiker bersuara!`)
      } catch(e) { await balas(`Foto / Video ke-detek! Ketik: stiker`) }
      return
    }
    if (grupMode && isStickerMsg && text === '') {
      try {
        let buf = await downloadMediaRobust(msg, 'simpan')
        simpanStickerTerakhir(roomId, buf)
        await balas(`STIKER SUARA KE-SAVE\nKetik: stiker buat jadiin stiker!`)
      } catch(e) {}
      return
    }
    if (!grupMode && isStickerMsg && text === '') {
      try {
        let buf = await downloadMediaRobust(msg, 'simpan')
        simpanStickerTerakhir(roomId, buf)
        await balas(`STIKER SUARA KE-SAVE\nSekarang ketik: stiker`)
        return
      } catch(e) { await balas(`GAGAL NYIMPEN\nError: ${e.message}`); return }
    }
    if (!grupMode && (isImage || isVideo) && text === '') {
      try {
        let buf = await downloadMediaRobust(msg, 'simpan')
        simpanMediaTerakhir(roomId, buf, isVideo ? 'video' : 'image')
        await balas(`FOTO / VIDEO KE-SAVE\nSekarang ketik: stiker`)
      } catch(e) { await balas(`GAGAL NYIMPEN: ${e.message}`); return }
    }
    if (isAnyMedia && text !== 'stiker') {
      try {
        let buf = await downloadMediaRobust(msg, 'simpan')
        if (isStickerMsg) simpanStickerTerakhir(roomId, buf)
        else simpanMediaTerakhir(roomId, buf, isVideo ? 'video' : 'image')
      } catch(e) {}
      if (!grupMode) return
    }
    if (text === 'udah share' || text === 'udah share bot' || text === 'share' || text === 'sudah share') {
      db.share[sender] = { tanggal: hariIni(), roomId }
      saveDB()
      await balas(`MAKASIH UDAH SHARE!\n\nLimit lu hari ini jadi 50x buat bikin stiker!\nSisa limit lu: ${sisaLimit(sender, 'pribadi', roomId, msg)} / 50`)
      return
    }
    if (text === 'share bot' || text === 'cara share') {
      await balas(`CARA SHARE BIAR DAPET LIMIT 50x:\n\n1. Share nomer ini ke temen / status / grup lu:\n${BOT_NUMBER}\n2. Abis itu ketik: udah share\n3. Limit lu langsung jadi 50x sehari!`)
      return
    }
    if (text === 'berhenti ngobrol' || text === 'stop ngobrol' || text === 'stop' || text === 'berhenti') {
      if (db.ngobrol[sender] || db.pacar[sender] || db.pilih[sender] === 'gptc') {
        delete db.ngobrol[sender]; delete db.pacar[sender]; db.pilih[sender] = ''; saveDB()
        await balas('Oke gua berhenti ngobrol ya. Kalo mau ngobrol lagi, ketik ngobrol lagi!')
      } else await balas('Lu belum lagi ngobrol kok. Ketik: ngobrol buat mulai.')
      return
    }
    if (text === 'putus') {
      if (db.ngobrol[sender] || db.pacar[sender]) {
        delete db.ngobrol[sender]; delete db.pacar[sender]; db.pilih[sender] = ''; saveDB()
        await balas('Oke kita putus. Makasih ya udah nemenin gua. Kalo kangen, ketik ngobrol lagi aja.')
      } else await balas('Kita kan belum jadian, mau putus gimana? Ketik: ngobrol dulu, terus ketik: pacar')
      return
    }
    if (text === 'ss') {
      if (grupMode) {
        db.grupAktif[roomId] = true; saveDB()
        await balas(RULES_GRUP + `\n\nBOT UDAH NYALA DI GRUP INI!\nSekarang bisa: stiker, .st, gpt c`)
        return
      }
      await balas(RULES); return
    }
    if (text === 'cek') {
      if (grupMode) await balas(`SISA LIMIT LU DI GRUP:\n- Grup: ${sisaLimit(sender, 'grup', roomId, msg)} / 5\n- Status: ${vipUser ? 'VIP UNLIMITED' : 'BEBAS'}`)
      else await balas(`SISA LIMIT LU:\n- Stiker: ${sisaLimit(sender, 'pribadi', roomId, msg)} / ${vipUser ? 'UNLIMITED' : (udahShareHariIni(sender) ? 50 : 20)}\n- Status: ${vipUser ? 'VIP ✅' : 'BEBAS (ketik: vip buat jadi VIP)'}\n- Stiker tersimpan: ${ambilStickerTerakhir(roomId) ? 'ADA' : 'GA ADA'}\n- Media tersimpan: ${ambilMediaTerakhir(roomId) ? 'ADA' : 'GA ADA'}`)
      return
    }
    if (text === 'ngobrol' || text === 'ngobrol yuk' || text === 'temenan yuk') {
      if (grupMode) { await balas('Di grup cuma ada stiker + gpt c ya! Kalo mau ngobrol temen / pacar, chat bot di pribadi!'); return }
      db.pilih[sender] = 'ngobrol'; saveDB()
      await balas(MENU_NGOBROL); return
    }
    if (db.pilih[sender] === 'ngobrol' && ['1','2','3','temen','pacar','gpt','gpt c'].includes(text)) {
      if (text === '1' || text === 'temen') {
        db.ngobrol[sender] = { mode: 'temen', tipe: 'temen', mulai: Date.now(), expired: Date.now() + 30 * 24 * 60 * 60 * 1000, roomId, history: [] }
        if (db.pacar[sender]) delete db.pacar[sender]
        db.pilih[sender] = ''; saveDB()
        await balas(`OK DEAL!\nSekarang kita TEMENAN!\nLu bisa curhat, becanda, nanya apa aja.\n\nKetik: pacar buat ganti ke mode pacaran\nKetik: berhenti ngobrol buat udahan`)
        return
      }
      if (text === '2' || text === 'pacar') {
        db.pilih[sender] = 'pacar'; saveDB()
        await balas(MENU_PACAR); return
      }
      if (text === '3' || text === 'gpt' || text === 'gpt c') {
        db.pilih[sender] = 'gptc'; saveDB()
        await balas('OK mode GPT C nyala! Langsung ketik pertanyaan lu aja, ga usah pake gpt c lagi.\nContoh: siapa penemu lampu?')
        return
      }
    }
    if (text === 'temen' || text === 'teman') {
      if (grupMode) { await balas('Di grup cuma ada stiker + gpt c ya!'); return }
      db.ngobrol[sender] = { mode: 'temen', tipe: 'temen', mulai: Date.now(), expired: Date.now() + 30 * 24 * 60 * 60 * 1000, roomId, history: [] }
      if (db.pacar[sender]) delete db.pacar[sender]
      db.pilih[sender] = ''; saveDB()
      await balas(`OK DEAL!\nSekarang kita TEMENAN!\nLu bisa curhat, becanda, nanya apa aja.\n\nKetik: pacar buat ganti ke mode pacaran\nKetik: berhenti ngobrol buat udahan`)
      return
    }
    if (text === 'pacar' || text === 'bot jadi pacar' || text === 'pacaran' || text === 'pacaran yuk') {
      if (grupMode) { await balas('Di grup cuma ada stiker + gpt c ya!'); return }
      db.pilih[sender] = 'pacar'; saveDB()
      await balas(MENU_PACAR); return
    }
    if (text === 'vip pacar') { if (!isOwner(sender)) { await balas('Ketik: pacar buat liat menu pacar.'); return }
      if (!vipUser) { await balas('vip pacar cuma buat VIP! Ketik: vip'); return }
      db.pilih[sender] = 'pacar-vip'; saveDB()
      await balas(MENU_PACAR + `\n\nMODE VIP PACAR AKTIF! Pilih 1-10, balesnya lebih manja!`)
      return
    }
    if (db.pilih[sender] === 'pacar' || db.pilih[sender] === 'pacar-vip') {
      let isVipPacar = db.pilih[sender] === 'pacar-vip'
      let idx = parseInt(text) - 1
      if (!isNaN(idx) && idx >= 0 && idx < 10) {
        let tipe = LIST_PACAR[idx]
        await balas(aktifinPacar(sender, tipe, roomId, isVipPacar))
        return
      }
    }
    if (text.startsWith('pacar ')) {
      let tipe = text.replace('pacar ', '').trim()
      let idx2 = parseInt(tipe) - 1
      if (!isNaN(idx2) && idx2 >= 0 && idx2 < 10) {
        await balas(aktifinPacar(sender, LIST_PACAR[idx2], roomId, vipUser))
        return
      }
      if (!PERSONA[tipe]) { await balas('Tipe nya gak ada bro! Ketik: pacar buat liat menu!'); return }
      await balas(aktifinPacar(sender, tipe, roomId, vipUser))
      return
    }
    if (text === 'gpt c' || text === 'gpc' || text === 'gptc' || text === 'cari') {
      db.pilih[sender] = 'gptc'; saveDB()
      await balas('OK mode GPT C nyala! Langsung ketik pertanyaan lu aja, ga usah pake gpt c lagi.\nContoh: siapa penemu lampu?\n\nAtau langsung: gpt c siapa penemu lampu?')
      return
    }
    if (text === 'vip gpt') { if (!isOwner(sender)) { await balas('Ketik: gpt c buat pake gpt c.'); return }
      if (!vipUser) { await balas('vip gpt cuma buat VIP! Ketik: vip'); return }
      db.pilih[sender] = 'gptc'; saveDB()
      await balas('OK VIP GPT nyala! Langsung ketik pertanyaan lu, prioritas VIP!')
      return
    }
    if (text.startsWith('vip gpt ') || text.startsWith('gpt c ') || text.startsWith('gpc ') || text.startsWith('gptc ') || text.startsWith('cari ')) {
      let isVipGpt = text.startsWith('vip gpt ')
      if (isVipGpt && !vipUser) { await balas('vip gpt cuma buat VIP! Ketik: vip'); return }
      let pertanyaan = raw.replace(/^vip gpt /i, '').replace(/^gpt c /i, '').replace(/^gpc /i, '').replace(/^gptc /i, '').replace(/^cari /i, '').trim()
      if (!pertanyaan) { await balas(INFO_GPTC); return }
      db.pilih[sender] = 'gptc'; saveDB()
      await jalankanGptC(pertanyaan, isVipGpt)
      return
    }
    if (db.pilih[sender] === 'gptc' && text && !isAnyMedia) {
      if (['stiker','ss','ngobrol','pacar','temen','cek','udah share','udah join','berhenti','stop','putus','vip','cek'].includes(text) || text.startsWith('.st ') || text.startsWith('tambah vip') || text.startsWith('hapus vip')) {
      } else {
        await jalankanGptC(raw.trim(), vipUser)
        return
      }
    }
    if (text === 'stiker') {
      let jenis = grupMode ? 'grup' : 'pribadi'
      if (!cekLimit(sender, jenis, roomId, msg)) { await balas(`LIMIT LU HABIS! Besok lagi ya! ${grupMode ? 'Limit grup 5x per orang per hari! ' : 'Mau jadi 50x? Share nomer bot ' + BOT_NUMBER + ' ke temen lu, terus ketik: udah share. Mau limit 50x? Ketik: udah share'}`); return }
      try {
        let { buffer, type } = await ambilMediaUntukStiker()
        let isVid = type === 'video' || (type === 'sticker' && isVideoBuffer(buffer))
        await balas(isVid ? `Lagi gua proses jadi stiker BERSUARA...` : `Lagi gua proses jadi stiker...`)
        await kirimStikerKeUser(roomId, buffer, isVid)
        simpanStickerTerakhir(roomId, buffer)
        if (grupMode) await balas(`UDAH JADI!\nSisa limit lu: ${sisaLimit(sender, jenis, roomId, msg)}`)
        else if (vipUser) await balas(`UDAH JADI! (VIP UNLIMITED)`)
        else await balas(`UDAH JADI!\nSisa limit lu: ${sisaLimit(sender, jenis, roomId, msg)}\n\nMau UNLIMITED? Ketik: vip`)
      } catch (e) { await balas('Kirim foto/video/stiker dulu, TERUS ketik: stiker. Error: ' + e.message) }
      return
    }
    let ngobrolData = db.ngobrol[sender] || db.pacar[sender]
    if (ngobrolData && !ngobrolData.mode) ngobrolData.mode = 'pacar'
    if (ngobrolData) {
      if (grupMode) return
      let data = ngobrolData
      if (Date.now() > data.expired) { delete db.ngobrol[sender]; delete db.pacar[sender]; saveDB(); await balas('Waktu ngobrol kita udah abis 1 bulan nih. Kalo mau lanjut, ketik: ngobrol lagi ya!'); return }
      if (!data.history) data.history = []
      try {
        let coba = await balesNgobrol(data.mode, data.tipe, raw, data.history, data.vip || vipUser)
        if (coba.jawaban) {
          let jawaban = coba.jawaban
          data.history.push({ user: raw, bot: jawaban })
          if (data.history.length > 10) data.history = data.history.slice(-10)
          if (data.mode === 'pacar') { db.pacar[sender] = data; db.ngobrol[sender] = data }
          else db.ngobrol[sender] = data
          saveDB()
          await balas(jawaban)
        } else {
          await balas('AI lagi sibuk, coba chat lagi ya.')
        }
      } catch(e) {}
      return
    }
  } catch (e) { console.log('ERROR HANDLER:', e) }
}
client.on('message', handlePesan)
