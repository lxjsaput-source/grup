const { Client } = require('zaileys')
const fs = require('fs')

const BOT_NUMBER = '6289699783880'
const BOT_JID = '6289699783880@s.whatsapp.net'
const NO_LIMIT = ['6289699783880@s.whatsapp.net','6285708024462@s.whatsapp.net','6287805982868@s.whatsapp.net']
const SALURAN_ADMIN = 'https://whatsapp.com/channel/0029VbE7aoaA89Mn7jKEBR2V'
const TIKTOK_LINK = 'https://www.tiktok.com/@x_aja__?_r=1&_t=ZS-9Brn06ji9eE'
const DONASI_DANA = '085708024462'
const DONATE_TEXT = `\n\n⚠️ AI-nya lagi error / lemot, soalnya masih pake yang gratisan.\nBantu bot biar bisa makin baik & makin cepet ya 🙏\nDonate / Support ke DANA: ${DONASI_DANA}\nMakasih yang udah support pemilik bot! ❤️`

const AI_KEYS = [
  process.env.GEMINI_KEY_1,
  process.env.GEMINI_KEY_2,
  process.env.GEMINI_KEY_3
].filter(Boolean)
let keyIndex = 0
function dapetKey() {
  if (!AI_KEYS.length) return ''
  let k = AI_KEYS[keyIndex % AI_KEYS.length]
  keyIndex++
  return k
}
const AI_MODEL = 'gemini-2.5-flash'
console.log('CEK KEY:', AI_KEYS.length, 'key ke-load, model:', AI_MODEL)
const PACK_NAME = 'BOT 6289699783880'
const AUTHOR_NAME = 'BOT 6289699783880 - @x_aja__'

let db = { limit: {}, pacar: {}, ngobrol: {}, share: {}, sudahJoin: {}, saluran: {}, pilih: {}, gptHistory: {}, lastDonate: {}, grupAktif: {} }
if (fs.existsSync('db.json')) { try { db = JSON.parse(fs.readFileSync('db.json')) } catch(e){} }
if (!db.limit) db.limit = {}
if (!db.pacar) db.pacar = {}
if (!db.ngobrol) db.ngobrol = {}
if (!db.share) db.share = {}
if (!db.sudahJoin) db.sudahJoin = {}
if (!db.saluran) db.saluran = {}
if (!db.pilih) db.pilih = {}
if (!db.gptHistory) db.gptHistory = {}
if (!db.lastDonate) db.lastDonate = {}
if (!db.grupAktif) db.grupAktif = {}
function saveDB() { fs.writeFileSync('db.json', JSON.stringify(db)) }
function jeda(ms) { return new Promise(r => setTimeout(r, ms)) }
function isGrup(roomId, msg) { return msg?.isGroup || (roomId && roomId.endsWith('@g.us')) }
function hariIni() { return new Date().toDateString() }
function bolehTampilDonate(sender) {
  let last = db.lastDonate[sender] || 0
  if (Date.now() - last < 5 * 60 * 1000) return false
  db.lastDonate[sender] = Date.now(); saveDB()
  return true
}
function udahShareHariIni(userId) {
  return db.share[userId] && db.share[userId].tanggal === hariIni()
}
function cekLimit(userId, jenis, roomId, msg) {
  if (NO_LIMIT.includes(userId)) return true
  if (isGrup(roomId, msg)) jenis = 'grup'
  if (!db.limit[userId] || db.limit[userId].tanggal !== hariIni()) db.limit[userId] = { tanggal: hariIni(), pribadi: 0, grup: 0 }
  let data = db.limit[userId]
  let batas = jenis === 'grup' ? 5 : (udahShareHariIni(userId) ? 50 : 20)
  if (data[jenis] >= batas) return false
  data[jenis]++; saveDB(); return true
}
function sisaLimit(userId, jenis, roomId, msg) {
  if (NO_LIMIT.includes(userId)) return 'UNLIMITED ♾️'
  if (isGrup(roomId, msg)) jenis = 'grup'
  let batas = jenis === 'grup' ? 5 : (udahShareHariIni(userId) ? 50 : 20)
  let data = db.limit[userId]
  if (!data || data.tanggal !== hariIni()) return batas
  return batas - (data[jenis] || 0)
}

// ===== FIX SALURAN: CARI JID ASLI DARI LIST, BUKAN METADATA INVITE =====
async function cariJIDSaluranDariList() {
  try {
    let list = await client.newsletter.list()
    if (!list || !list.length) return { list: [], found: null }
    let found = list.find(n => (n.name || '').toLowerCase().includes('stiker suara'))
    if (!found) found = list[0]
    return { list, found }
  } catch(e) {
    console.log('LIST SALURAN GAGAL:', e.message)
    return { list: [], found: null, error: e.message }
  }
}

// ===== FIX GRUP: CEK BOT ADMIN ATAU BUKAN =====
async function isBotAdminGrup(roomId) {
  try {
    let meta = null
    if (typeof client.groupMetadata === 'function') meta = await client.groupMetadata(roomId)
    else if (typeof client.getGroupMetadata === 'function') meta = await client.getGroupMetadata(roomId)
    else if (typeof client.groupInfo === 'function') meta = await client.groupInfo(roomId)
    if (!meta) return false
    let peserta = meta.participants || meta.members || meta.users || []
    let bot = peserta.find(p => {
      let jid = p.id || p.jid || p.user || p
      if (typeof jid === 'string') return jid.includes(BOT_NUMBER)
      if (typeof jid === 'object' && jid._serialized) return jid._serialized.includes(BOT_NUMBER)
      return false
    })
    if (!bot) return false
    return !!(bot.isAdmin || bot.admin === 'admin' || bot.admin === 'superadmin' || bot.role === 'admin' || bot.isSuperAdmin)
  } catch(e) {
    console.log('CEK ADMIN GRUP GAGAL:', e.message)
    return false
  }
}

const RULES = `🔥 BOT STIKER @x_aja__ 🔥

1. Kirim foto/video -> ketik: stiker
2. Ketik: ngobrol -> temen / pacar
3. Ketik: gpt c + pertanyaan -> cari google / skripsi / apa aja
4. Ketik: .st + teks -> jadi stiker teks! Contoh: .st cantik ku
5. Grup / Komunitas -> kirim foto, ketik: stiker, bisa juga gpt c

FOLLOW TIKTOK PEMILIK BOT:
@x_aja__
${TIKTOK_LINK}

JOIN SALURAN PEMILIK BOT:
${SALURAN_ADMIN}
Abis join, ketik: udah join

SUPPORT PEMILIK BOT:
Donate / Support ke DANA: ${DONASI_DANA}
Makasih yang udah support! ❤️

SHARE NOMER BOT INI:
${BOT_NUMBER}
Abis share, ketik: udah share
Dapet limit 50x sehari! 🔥`

const RULES_GRUP = `🔥 BOT STIKER DI GRUP 🔥

WAJIB: Bot harus jadi ADMIN di grup ini baru bisa jalan!

1. Kirim FOTO -> ketik: stiker
2. Kirim VIDEO BERSUARA -> ketik: stiker (jadi stiker bersuara 🔊)
3. Ketik: .st + teks -> jadi stiker teks! Contoh: .st cantik ku
4. Ketik: gpt c + pertanyaan -> cari google / skripsi (tiap orang beda jawaban!)
5. Kirim foto/video + ketik: stiker post -> jadi stiker + ke-post ke saluran grup ini!

LIMIT GRUP: 5x per orang per hari!
Di grup cuma ada stiker + gpt c ya!
Kalo mau mode temen / pacar, chat bot di pribadi!

FOLLOW TIKTOK PEMILIK BOT:
@x_aja__
${TIKTOK_LINK}

JOIN SALURAN PEMILIK BOT:
${SALURAN_ADMIN}

SUPPORT PEMILIK BOT:
Donate / Support ke DANA: ${DONASI_DANA}

CARA SET SALURAN BUAT GRUP INI:
1. Jadiin bot ADMIN di saluran lu
2. Di grup ini ketik: set saluran <link saluran lu>
3. Udah! Stiker post di grup ini langsung ke saluran lu!`

const MENU_NGOBROL = `💬 NGOBROL YUK 💬

Ketik angka / hurufnya:

1. temen
2. pacar
3. gpt c

Ketik: berhenti ngobrol buat udahan.`

const LIST_PACAR = [
  'cewek cuek','cewek dewasa','cewek manja','cewek cool','cewek toxic',
  'cowok cuek','cowok dewasa','cowok manja','cowok cool','cowok toxic'
]
const MENU_PACAR = `💘 MAU PACAR YANG KAYAK GIMANA? 💘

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

const INFO_GPTC = `🤖 GPT C - CARI APA AJA 🤖

Cara pake:
gpt c apa itu fotosintesis?
gpt c cara buat skripsi bab 1
gpt c sejarah majapahit
gpt c rumus matematika

Gpt c bisa cari ke Google / Wikipedia / sumber skripsi, terus dijelasin pake bahasa santai kayak temen lu, bukan kayak robot.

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
  return ''
}

async function callAI(mode, tipe, text, riwayat, style, isCari = false, hasilCari = '') {
  let bahasa = instruksiBahasa(style)
  let sys = ''
  if (isCari) {
    sys = `Kamu adalah GPT C, AI pencari di WhatsApp. ${bahasa}\nTUGAS: Jawab pertanyaan user pake data hasil pencarian ini:\n${hasilCari}\nATURAN: Jelasin pake bahasa santai kayak temen pinter, bukan kayak robot / Wikipedia kaku. Kalo user nanya skripsi, kasih kerangka, penjelasan bab, sama contoh. Kalo ga ada data, jawab dari pengetahuan lu tapi bilang "dari yang gua tau". Jangan pernah bilang kamu AI / model bahasa. Pakai format rapi, pake emoji dikit.`
  } else if (mode === 'pacar') {
    sys = `Kamu adalah pacar ${tipe} di WhatsApp. Kamu BENERAN pacarnya, bukan AI, bukan guru, bukan robot.\n${bahasa}\nATURAN PENTING: Ngobrol kayak pacaran beneran. Kalo dia ngobrol santai, bales santai + becanda + manja sesuai tipe lu. Kalo dia becanda, bales becanda, jangan serius. Kalo dia curhat, dengerin + nenangin. Kalo dia nanya "lagi apa", jangan jawab kayak Wikipedia. Baru jawab kayak guru kalo dia BENER-BENER nanya jelas "jelasin dong". Selalu nyambung sama riwayat chat. Jangan pernah bilang kamu AI. Jangan pernah ngasih kuliah panjang kalo ga diminta. Pake emoji dikit, kayak chat pacar beneran.`
  } else {
    sys = `Kamu adalah temen ngobrol terbaik di WhatsApp. Kamu BENERAN temennya, bukan AI.\n${bahasa}\nATURAN PENTING: Ngobrol kayak temen nongkrong beneran. Kalo dia ngobrol santai, bales santai. Kalo dia becanda, bales becanda, jangan serius. Kalo dia curhat, dengerin. Kalo dia nanya "lagi apa", jangan jawab kayak Wikipedia. Baru jawab serius kalo dia nanya jelas. Selalu nyambung sama riwayat. Jangan pernah bilang kamu AI.`
  }
  for (let i = 0; i < AI_KEYS.length; i++) {
    try {
      let KEY_PAKE = dapetKey()
      let res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${AI_MODEL}:generateContent?key=${KEY_PAKE}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: `${sys}\n\nRiwayat:\n${riwayat}\n\nDia: ${text}\nKamu:` }] }] }) })
      if (res.ok) {
        let json = await res.json()
        let jawaban = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
        if (jawaban && !isJawabanError(jawaban)) return jawaban
      } else {
        let errTxt = await res.text().catch(()=> '')
        console.log('GEMINI ERROR:', res.status, errTxt.slice(0, 300))
      }
    } catch(e) { console.log('GEMINI ERROR:', e.message) }
  }
  try {
    let res = await fetch('https://text.pollinations.ai/openai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'openai', messages: [ { role: 'system', content: sys }, { role: 'user', content: `Riwayat:\n${riwayat}\n\nDia baru chat: ${text}\nBales:` } ] }) })
    if (res.ok) {
      let j = await res.json()
      let out = j.choices?.[0]?.message?.content?.trim()
      if (out && !isJawabanError(out) && out.length > 5) return out
    }
  } catch(e) {}
  return null
}

async function balesNgobrol(mode, tipe, text, history = []) {
  let riwayat = history.slice(-6).map(h => `Lu: ${h.user}\nGua: ${h.bot}`).join('\n')
  let style = deteksiBahasa(text, history)
  let a1 = await callAI(mode, tipe, text, riwayat, style, false, '')
  if (a1) return { jawaban: a1, error: false }
  return { jawaban: null, error: true }
}

async function balesGptC(text, history = []) {
  let riwayat = history.slice(-4).map(h => `Lu: ${h.user}\nGua: ${h.bot}`).join('\n')
  let style = deteksiBahasa(text, history)
  let hasilCari = await cariGoogle(text)
  let a1 = await callAI('cari', '', text, riwayat, style, true, hasilCari)
  if (a1) return { jawaban: a1, error: false }
  return { jawaban: null, error: true }
}

// ===== FIX .st: GA PAKE AI GAMBAR LAGI, TEKS 100% AKURAT =====
async function buatStikerTeks(teks) {
  let t = teks.slice(0, 30).trim()
  if (!t) throw new Error('Teks kosong')
  let url = `https://placehold.co/512x512/000000/FFFFFF/png?text=${encodeURIComponent(t)}&font=roboto`
  let res = await fetch(url)
  if (!res.ok) throw new Error('Gagal bikin stiker teks')
  let buf = Buffer.from(await res.arrayBuffer())
  if (buf.length < 100) throw new Error('Gagal bikin stiker teks')
  return buf
}

const client = new Client({ authType: 'pairing', phoneNumber: '6289699783880', sessionId: 'lxha999' })
client.on('pairing-code', (code) => { console.log('=== KODE PAIRING LU: ' + code + ' ===') })
client.on('connect', (me) => { console.log('=== BOT CONNECTED! === ' + JSON.stringify(me || '')) })
client.on('disconnect', (reason) => { console.log('=== BOT DISCONNECT: ' + reason + ' ===') })
client.on('error', (err) => { console.log('=== BOT ERROR: ' + (err?.message || err) + ' ===') })
console.log('=== BOT MULAI JALAN, TUNGGU KODE PAIRING... ===')

let lastMsgMap = new Map()
function isDobel(msg, text) {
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
function hapusSemuaCache(roomId) { lastMediaCache.delete(roomId); lastStickerCache.delete(roomId) }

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

function aktifinPacar(sender, tipe, roomId) {
  let expired = Date.now() + 30 * 24 * 60 * 60 * 1000
  db.ngobrol[sender] = { mode: 'pacar', tipe, mulai: Date.now(), expired, roomId, history: [] }
  db.pacar[sender] = { tipe, mulai: Date.now(), expired, roomId, history: [] }
  db.pilih[sender] = ''
  saveDB()
  return `OK DEAL! 🔥\nSekarang gua jadi pacar lu: ${tipe.toUpperCase()}!\nAktif sampe 1 bulan ke depan!\n\nKetik: temen buat balik ke mode temenan\nKetik: putus buat udahan!`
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

    // ===== GRUP: KALO BELUM ADMIN -> DIEM TOTAL. KALO UDAH ADMIN, WAJIB KETIK ss DULU BARU JALAN =====
    if (isGrup(roomId, msg)) {
      let botAdmin = await isBotAdminGrup(roomId)
      if (!botAdmin) {
        return // DIEM AJA, GA BALES APA-APA
      }
      // UDAH ADMIN, TAPI BELUM DI-NYALAIN PAKE ss -> DIEM, KECUALI YANG KETIK ss
      if (!db.grupAktif[roomId] && text !== 'ss') {
        return // DIEM AJA, NUNGGU DI-NYALAIN PAKE ss
      }
    }

    let typingTimer = null
    let mulaiNgetik = async () => {
      let kirimTyping = async () => {
        try {
          if (typeof client.send(roomId).typing === 'function') await client.send(roomId).typing()
          else if (client.sendPresence) await client.sendPresence(roomId, 'composing')
        } catch(e) {}
      }
      await kirimTyping()
      typingTimer = setInterval(async () => {
        await kirimTyping()
        if (Math.random() < 0.3) await jeda(800 + Math.random() * 1200)
      }, 3500 + Math.random() * 1500)
    }
    let berhentiNgetik = () => { if (typingTimer) { clearInterval(typingTimer); typingTimer = null } }

    let kirimStikerKeUser = async (targetRoom, buffer, isVideoSource) => {
      if (isVideoSource) return await client.send(targetRoom).sticker(buffer, { animated: true, sound: true, pack: PACK_NAME, author: AUTHOR_NAME })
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
            if (b) return { buffer: b, type: 'sticker', fresh: true }
          }
        } catch(e) { console.log('Gagal download reply:', e.message) }
      }
      let st = ambilStickerTerakhir(roomId)
      if (st) return { buffer: st.buffer, type: 'sticker', fresh: true }
      let cached = ambilMediaTerakhir(roomId)
      if (cached) return { buffer: cached.buffer, type: cached.type, fresh: false }
      throw new Error('Stiker ga ke-save. Kirim ulang, tunggu bot bales KE-SAVE ✅, baru ketik stiker.')
    }

    if (text.startsWith('.st ') || text === '.st') {
      let isi = raw.replace(/^\.st\s*/i, '').trim()
      if (!isi) { await balas('Cara pake: .st cantik ku sayang'); return }
      if (isGrup(roomId, msg) && !cekLimit(sender, 'grup', roomId, msg)) { await balas('❌ LIMIT GRUP LU HABIS! Besok lagi ya! Limit grup 5x per orang per hari!'); return }
      if (!isGrup(roomId, msg) && !cekLimit(sender, 'pribadi', roomId, msg)) { await balas('❌ LIMIT LU HABIS!'); return }
      try {
        await balas('Lagi gua bikin stiker teksnya...')
        let buf = await buatStikerTeks(isi)
        await kirimStikerKeUser(roomId, buf, false)
        await balas(`UDAH JADI! 🔥 Stiker teks: ${isi}`)
      } catch(e) { await balas('Gagal bikin stiker teks: ' + e.message) }
      return
    }

    if (text === 'cek saluran') {
      try {
        let hasil = await cariJIDSaluranDariList()
        if (hasil.error) { await balas('Gagal list saluran: ' + hasil.error); return }
        if (!hasil.list.length) { await balas('Bot belum follow saluran apapun.\nBuka di HP bot: link saluran lu -> Ikuti, baru cek lagi.'); return }
        let txt = 'Saluran yang di-follow bot:\n'
        for (let n of hasil.list) txt += '- ' + (n.name || '-') + ' | ' + n.id + '\n'
        txt += '\nYang ke-save sekarang: ' + (db.saluran[sender] || db.saluran[roomId] || db.saluran['default'] || 'BELUM ADA - kirim: set saluran <link>')
        await balas(txt)
      } catch(e) { await balas('Gagal cek: ' + e.message) }
      return
    }

    if (raw.includes('whatsapp.com/channel/') && !text.startsWith('set saluran')) {
      let link = raw.match(/https:\/\/whatsapp\.com\/channel\/[A-Za-z0-9]+/)?.[0]
      if (link) {
        if (link.includes('chat.whatsapp.com')) { await balas('Itu link GRUP, bukan link saluran!'); return }
        await balas('Link saluran ke-detek! Lagi gua cari JID aslinya dari list follow bot...')
        try {
          let hasil = await cariJIDSaluranDariList()
          if (!hasil.found) { await balas('Bot belum nemu saluran di list follow-nya. Pastiin bot udah Follow + jadi ADMIN di saluran itu, terus kirim lagi linknya.'); return }
          db.saluran[sender] = hasil.found.id
          if (isGrup(roomId, msg)) db.saluran[roomId] = hasil.found.id
          if (NO_LIMIT.includes(sender)) db.saluran['default'] = hasil.found.id
          saveDB()
          await balas('SALURAN KE-SAVE BENERAN! ✅\nNama: ' + hasil.found.name + '\nJID ASLI: ' + hasil.found.id + '\nSekarang di sini bisa: stiker post')
        } catch(e) { await balas('Gagal nyimpen: ' + e.message) }
        return
      }
    }

    if (text === 'set saluran') {
      await balas('Cara pake yang bener:\nset saluran <link saluran lu>\n\nContoh:\nset saluran https://whatsapp.com/channel/0029VbE7aoaA89Mn7jKEBR2V\n\nKirim di chat PRIBADI bot!')
      return
    }
    if (text.startsWith('set saluran ')) {
      let input = raw.split(' ').pop().trim()
      if (input.includes('chat.whatsapp.com')) {
        await balas('INI LINK GRUP, BUKAN LINK SALURAN!\n\nYang lu kirim tuh link grup NGOBROL/SHARE itu.\nAmbil link saluran yang depannya whatsapp.com/channel/, bukan chat.whatsapp.com/')
        return
      }
      if (input.includes('@newsletter')) {
        db.saluran[sender] = input
        if (isGrup(roomId, msg)) db.saluran[roomId] = input
        if (NO_LIMIT.includes(sender)) db.saluran['default'] = input
        saveDB()
        await balas('SALURAN KE-SAVE! ✅\nJID nya: ' + input + '\nSekarang di sini bisa: stiker post')
        return
      }
      await balas('DITERIMA! Lagi gua cari JID asli saluran lu dari list follow bot, tunggu ya...')
      try {
        let hasil = await cariJIDSaluranDariList()
        if (!hasil.found) {
          await balas('GAGAL NYIMPEN! Bot belum nemu saluran di list follow-nya.\n\nCek:\n1. Bot 6289699783880 udah jadi ADMIN? (udah, dari SS lu)\n2. Bot udah Follow saluran itu? Buka di HP bot: ' + SALURAN_ADMIN + ' -> Ikuti\n3. Terus kirim lagi: set saluran <link lu>')
          return
        }
        db.saluran[sender] = hasil.found.id
        if (isGrup(roomId, msg)) db.saluran[roomId] = hasil.found.id
        if (NO_LIMIT.includes(sender)) db.saluran['default'] = hasil.found.id
        saveDB()
        await balas('SALURAN KE-SAVE BENERAN! ✅\nNama: ' + hasil.found.name + '\nJID ASLI: ' + hasil.found.id + '\nSekarang tes: stiker post')
      } catch(e) {
        await balas('GAGAL NYIMPEN! Error: ' + e.message)
      }
      return
    }

    if (text === 'udah join' || text === 'udah join saluran') {
      db.sudahJoin[sender] = true; saveDB()
      await balas('MAKASIH UDAH JOIN! 😍\nSekarang bisa pake bot! Kirim foto + ketik: stiker')
      return
    }

    if (isGrup(roomId, msg) && (isImage || isVideo) && text === '') {
      try {
        let buf = await downloadMediaRobust(msg, 'simpan grup')
        simpanMediaTerakhir(roomId, buf, isVideo ? 'video' : 'image')
        await balas(`FOTO / VIDEO KE-SAVE ✅\nKetik: stiker buat jadiin stiker bersuara!`)
      } catch(e) { await balas(`Foto / Video ke-detek! Ketik: stiker`) }
      return
    }
    if (isGrup(roomId, msg) && isStickerMsg && text === '') {
      try {
        let buf = await downloadMediaRobust(msg, 'simpan')
        simpanStickerTerakhir(roomId, buf)
        await balas(`STIKER KE-SAVE ✅\nKetik: stiker`)
      } catch(e) {}
      return
    }

    if (!isGrup(roomId, msg) && isStickerMsg && text === '') {
      try {
        let buf = await downloadMediaRobust(msg, 'simpan')
        simpanStickerTerakhir(roomId, buf)
        await balas(`STIKER KE-SAVE ✅\nSekarang ketik: stiker`)
        return
      } catch(e) { await balas(`GAGAL NYIMPEN 😭\nError: ${e.message}`); return }
    }
    if (!isGrup(roomId, msg) && (isImage || isVideo) && text === '') {
      try {
        let buf = await downloadMediaRobust(msg, 'simpan')
        simpanMediaTerakhir(roomId, buf, isVideo ? 'video' : 'image')
        await balas(`FOTO / VIDEO KE-SAVE ✅\nSekarang ketik: stiker`)
        return
      } catch(e) { await balas(`GAGAL NYIMPEN: ${e.message}`); return }
    }
    if (isAnyMedia && text !== 'stiker' && text !== 'stiker post') {
      try {
        let buf = await downloadMediaRobust(msg, 'simpan')
        if (isStickerMsg) simpanStickerTerakhir(roomId, buf)
        else simpanMediaTerakhir(roomId, buf, isVideo ? 'video' : 'image')
      } catch(e) {}
      if (!isGrup(roomId, msg)) return
    }

    if (text === 'udah share' || text === 'udah share bot' || text === 'share' || text === 'sudah share') {
      db.share[sender] = { tanggal: hariIni(), roomId }
      saveDB()
      await balas(`MAKASIH UDAH SHARE! 🔥\n\nLimit lu hari ini jadi 50x buat bikin stiker!\nSisa limit lu: ${sisaLimit(sender, 'pribadi', roomId, msg)} / 50`)
      return
    }
    if (text === 'share bot' || text === 'cara share') {
      await balas(`CARA SHARE BIAR DAPET LIMIT 50x:\n\n1. Share nomer ini ke temen / status / grup lu:\n${BOT_NUMBER}\n2. Abis itu ketik: udah share\n3. Limit lu langsung jadi 50x sehari!`)
      return
    }

    if (text === 'berhenti ngobrol' || text === 'stop ngobrol' || text === 'stop' || text === 'berhenti') {
      if (db.ngobrol[sender] || db.pacar[sender]) {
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
      if (isGrup(roomId, msg)) {
        db.grupAktif[roomId] = true; saveDB()
        await balas(RULES_GRUP + `\n\n✅ BOT UDAH NYALA DI GRUP INI!\nSekarang bisa: stiker, .st, gpt c, stiker post`)
        return
      }
      await balas(RULES); return
    }
    if (text === 'cek limit') {
      if (isGrup(roomId, msg)) await balas(`📊 SISA LIMIT LU DI GRUP:\n- Grup: ${sisaLimit(sender, 'grup', roomId, msg)} / 5`)
      else await balas(`📊 SISA LIMIT LU:\n- Stiker: ${sisaLimit(sender, 'pribadi', roomId, msg)} / ${udahShareHariIni(sender) ? 50 : 20}\n- Stiker tersimpan: ${ambilStickerTerakhir(roomId) ? 'ADA ✅' : 'GA ADA ❌'}\n- Media tersimpan: ${ambilMediaTerakhir(roomId) ? 'ADA ✅' : 'GA ADA ❌'}`)
      return
    }

    if (text === 'ngobrol' || text === 'ngobrol yuk' || text === 'temenan yuk') {
      if (isGrup(roomId, msg)) { await balas('Di grup cuma ada stiker + gpt c ya! Kalo mau ngobrol temen / pacar, chat bot di pribadi!'); return }
      db.pilih[sender] = 'ngobrol'; saveDB()
      await balas(MENU_NGOBROL); return
    }
    if (db.pilih[sender] === 'ngobrol' && ['1','2','3','temen','pacar','gpt','gpt c'].includes(text)) {
      if (text === '1' || text === 'temen') {
        db.ngobrol[sender] = { mode: 'temen', tipe: 'temen', mulai: Date.now(), expired: Date.now() + 30 * 24 * 60 * 60 * 1000, roomId, history: [] }
        if (db.pacar[sender]) delete db.pacar[sender]
        db.pilih[sender] = ''; saveDB()
        await balas(`OK DEAL! 🤝\nSekarang kita TEMENAN!\nLu bisa curhat, becanda, nanya apa aja.\n\nKetik: pacar buat ganti ke mode pacaran\nKetik: berhenti ngobrol buat udahan`)
        return
      }
      if (text === '2' || text === 'pacar') {
        db.pilih[sender] = 'pacar'; saveDB()
        await balas(MENU_PACAR); return
      }
      if (text === '3' || text === 'gpt' || text === 'gpt c') {
        db.pilih[sender] = ''; saveDB()
        await balas(INFO_GPTC); return
      }
    }
    if (text === 'temen' || text === 'teman') {
      if (isGrup(roomId, msg)) { await balas('Di grup cuma ada stiker + gpt c ya!'); return }
      db.ngobrol[sender] = { mode: 'temen', tipe: 'temen', mulai: Date.now(), expired: Date.now() + 30 * 24 * 60 * 60 * 1000, roomId, history: [] }
      if (db.pacar[sender]) delete db.pacar[sender]
      db.pilih[sender] = ''; saveDB()
      await balas(`OK DEAL! 🤝\nSekarang kita TEMENAN!\nLu bisa curhat, becanda, nanya apa aja.\n\nKetik: pacar buat ganti ke mode pacaran\nKetik: berhenti ngobrol buat udahan`)
      return
    }
    if (text === 'pacar' || text === 'bot jadi pacar' || text === 'pacaran' || text === 'pacaran yuk') {
      if (isGrup(roomId, msg)) { await balas('Di grup cuma ada stiker + gpt c ya!'); return }
      db.pilih[sender] = 'pacar'; saveDB()
      await balas(MENU_PACAR); return
    }
    if (db.pilih[sender] === 'pacar') {
      let idx = parseInt(text) - 1
      if (!isNaN(idx) && idx >= 0 && idx < 10) {
        let tipe = LIST_PACAR[idx]
        await balas(aktifinPacar(sender, tipe, roomId))
        return
      }
    }
    if (text.startsWith('pacar ')) {
      let tipe = text.replace('pacar ', '').trim()
      let idx2 = parseInt(tipe) - 1
      if (!isNaN(idx2) && idx2 >= 0 && idx2 < 10) {
        await balas(aktifinPacar(sender, LIST_PACAR[idx2], roomId))
        return
      }
      if (!PERSONA[tipe]) { await balas('Tipe nya gak ada bro! Ketik: pacar buat liat menu!'); return }
      await balas(aktifinPacar(sender, tipe, roomId))
      return
    }

    if (text === 'gpt c' || text === 'gpc' || text === 'gptc' || text === 'cari') { await balas(INFO_GPTC); return }
    if (text.startsWith('gpt c ') || text.startsWith('gpc ') || text.startsWith('gptc ') || text.startsWith('cari ')) {
      let pertanyaan = raw.replace(/^gpt c /i, '').replace(/^gpc /i, '').replace(/^gptc /i, '').replace(/^cari /i, '').trim()
      if (!pertanyaan) { await balas(INFO_GPTC); return }
      if (!db.gptHistory[sender]) db.gptHistory[sender] = []
      let historySaya = db.gptHistory[sender]
      await mulaiNgetik()
      try {
        let hasil = null
        while (!hasil) {
          let coba = await balesGptC(pertanyaan, historySaya)
          if (coba.jawaban) { hasil = coba; break }
          console.log('AI MASIH ERROR, NUNGGU 8 DETIK, TETEP NGETIK...')
          await jeda(8000)
        }
        berhentiNgetik()
        historySaya.push({ user: pertanyaan, bot: hasil.jawaban })
        if (historySaya.length > 6) historySaya = historySaya.slice(-6)
        db.gptHistory[sender] = historySaya; saveDB()
        await jeda(600 + Math.random() * 1200)
        await balas(`🤖 GPT C:\n\n${hasil.jawaban}`)
      } catch(e) {
        berhentiNgetik()
        console.log('GPT C ERROR, DIEM AJA:', e.message)
      }
      return
    }

    if (text === 'stiker post') {
      let jenis = isGrup(roomId, msg) ? 'grup' : 'pribadi'
      if (!cekLimit(sender, jenis, roomId, msg)) { await balas(`❌ LIMIT LU HABIS! Besok lagi ya! ${isGrup(roomId, msg) ? 'Limit grup 5x per orang!' : ''}`); return }
      try {
        let buffer = null
        let isVid = false
        if (isAnyMedia) {
          let d = await ambilMediaUntukStiker()
          buffer = d.buffer; isVid = d.type === 'video' || d.type === 'sticker'
          await kirimStikerKeUser(roomId, buffer, isVid)
        } else if (hasReply) {
          try {
            let b = await downloadMediaRobust(msg.quoted, 'reply')
            if (b) { buffer = b; isVid = true; await kirimStikerKeUser(roomId, buffer, true) }
          } catch(e) {
            let st = ambilStickerTerakhir(roomId)
            if (st) { buffer = st.buffer; isVid = true }
          }
        }
        if (!buffer) {
          let st = ambilStickerTerakhir(roomId)
          let mc = ambilMediaTerakhir(roomId)
          if (st) { buffer = st.buffer; isVid = true }
          else if (mc) { buffer = mc.buffer; isVid = mc.type === 'video' }
        }
        if (!buffer) { await balas('Kirim foto/video/stiker dulu, atau reply stikernya, terus ketik: stiker post'); return }
        let target = null
        if (isGrup(roomId, msg)) target = db.saluran[roomId] || db.saluran[sender] || db.saluran['default']
        else target = db.saluran[sender] || db.saluran['default']
        if (!target) {
          await balas('BELUM ADA SALURAN YANG KE-SAVE!\n\nKirim dulu:\nset saluran https://whatsapp.com/channel/0029VbE7aoaA89Mn7jKEBR2V\n\nAtau kirim: cek saluran buat liat JID asli.')
          return
        }
        try {
          await client.send(target).sticker(buffer, { animated: isVid, sound: isVid, pack: PACK_NAME, author: AUTHOR_NAME })
          await balas('UDAH KE-POST KE SALURAN! 🔥\nCek saluran lu sekarang!\nTarget JID: ' + target)
          hapusSemuaCache(roomId)
        } catch(e) {
          await balas('GAGAL POST! Bot lu BELUM JADI ADMIN di saluran itu.\nCara benerin:\n1. Buka saluran lu\n2. Tambahin nomer bot 6289699783880 jadi ADMIN\n3. Coba stiker post lagi\nError: ' + e.message + '\nTarget JID yang dicoba: ' + target)
        }
      } catch(e) { await balas('Gagal: ' + e.message) }
      return
    }

    if (text === 'stiker') {
      let jenis = isGrup(roomId, msg) ? 'grup' : 'pribadi'
      if (!cekLimit(sender, jenis, roomId, msg)) { await balas(`❌ LIMIT LU HABIS! Besok lagi ya! ${isGrup(roomId, msg) ? 'Limit grup 5x per orang per hari!' : 'Mau jadi 50x? Share nomer bot ' + BOT_NUMBER + ' ke temen lu, terus ketik: udah share'}`); return }
      try {
        let { buffer, type } = await ambilMediaUntukStiker()
        let isVid = type === 'video' || type === 'sticker'
        await balas(isVid ? `Lagi gua proses jadi stiker BERSUARA 🔊...` : `Lagi gua proses jadi stiker...`)
        await kirimStikerKeUser(roomId, buffer, isVid)
        hapusSemuaCache(roomId)
        await balas(`UDAH JADI! 🔥\nSisa limit lu: ${sisaLimit(sender, jenis, roomId, msg)}`)
      } catch (e) { await balas('Kirim foto/video/stiker dulu, TERUS ketik: stiker. Error: ' + e.message) }
      return
    }

    let ngobrolData = db.ngobrol[sender] || db.pacar[sender]
    if (ngobrolData && !ngobrolData.mode) ngobrolData.mode = 'pacar'
    if (ngobrolData) {
      if (isGrup(roomId, msg)) return
      let data = ngobrolData
      if (Date.now() > data.expired) { delete db.ngobrol[sender]; delete db.pacar[sender]; saveDB(); await balas('Waktu ngobrol kita udah abis 1 bulan nih. Kalo mau lanjut, ketik: ngobrol lagi ya!'); return }
      if (!data.history) data.history = []
      await mulaiNgetik()
      try {
        let hasil = null
        while (!hasil) {
          let coba = await balesNgobrol(data.mode, data.tipe, raw, data.history)
          if (coba.jawaban) { hasil = coba; break }
          console.log('AI MASIH ERROR, NUNGGU 8 DETIK, TETEP NGETIK...')
          await jeda(8000)
        }
        berhentiNgetik()
        let jawaban = hasil.jawaban
        data.history.push({ user: raw, bot: jawaban })
        if (data.history.length > 10) data.history = data.history.slice(-10)
        if (data.mode === 'pacar') { db.pacar[sender] = data; db.ngobrol[sender] = data }
        else db.ngobrol[sender] = data
        saveDB()
        await jeda(600 + Math.random() * 1200)
        await balas(jawaban)
      } catch(e) {
        berhentiNgetik()
        console.log('NGOBROL ERROR, DIEM AJA:', e.message)
      }
      return
    }
  } catch (e) { console.log('ERROR HANDLER:', e) }
}
client.on('message', handlePesan)
