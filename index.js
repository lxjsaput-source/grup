const { Client } = require('zaileys')
const fs = require('fs')

const BOT_NUMBER = '6289699783880'
const BOT_JID = '6289699783880@s.whatsapp.net'
const NO_LIMIT = ['6289699783880@s.whatsapp.net','6285708024462@s.whatsapp.net','6287805982868@s.whatsapp.net']
const AI_API_KEY = process.env.AI_API_KEY || ''
const AI_MODEL = 'gemini-2.0-flash'
const PACK_NAME = 'BOT 6289699783880'
const AUTHOR_NAME = 'BOT 6289699783880 - @x_aja__'

let db = { limit: {}, pacar: {}, ngobrol: {}, share: {} }
if (fs.existsSync('db.json')) { try { db = JSON.parse(fs.readFileSync('db.json')) } catch(e){} }
if (!db.limit) db.limit = {}
if (!db.pacar) db.pacar = {}
if (!db.ngobrol) db.ngobrol = {}
if (!db.share) db.share = {}
function saveDB() { fs.writeFileSync('db.json', JSON.stringify(db)) }
function jeda(ms) { return new Promise(r => setTimeout(r, ms)) }
function isGrup(roomId, msg) { return msg?.isGroup || (roomId && roomId.endsWith('@g.us')) }
function hariIni() { return new Date().toDateString() }

function udahShareHariIni(userId) {
  return db.share[userId] && db.share[userId].tanggal === hariIni()
}
function cekLimit(userId, jenis, roomId, msg) {
  if (NO_LIMIT.includes(userId)) return true
  if (isGrup(roomId, msg)) jenis = 'grup'
  if (!db.limit[userId] || db.limit[userId].tanggal !== hariIni()) db.limit[userId] = { tanggal: hariIni(), pribadi: 0, grup: 0 }
  let data = db.limit[userId]
  let batas = jenis === 'grup' ? 10 : (udahShareHariIni(userId) ? 50 : 20)
  if (data[jenis] >= batas) return false
  data[jenis]++; saveDB(); return true
}
function sisaLimit(userId, jenis, roomId, msg) {
  if (NO_LIMIT.includes(userId)) return 'UNLIMITED ♾️'
  if (isGrup(roomId, msg)) jenis = 'grup'
  let batas = jenis === 'grup' ? 10 : (udahShareHariIni(userId) ? 50 : 20)
  let data = db.limit[userId]
  if (!data || data.tanggal !== hariIni()) return batas
  return batas - (data[jenis] || 0)
}

const RULES = `🔥 BOT STIKER @x_aja__ 🔥

1. Kirim foto/video -> ketik: stiker
2. Ketik: ngobrol -> temen / pacar
3. Ketik: gpt c + pertanyaan -> cari google / skripsi / apa aja

TIKTOK: @x_aja__

SHARE NOMER BOT INI KE TEMEN LU:
${BOT_NUMBER}
Abis share, ketik: udah share
Dapet limit 50x sehari buat bikin stiker foto/video bersuara! 🔥`

const MENU_NGOBROL = `💬 NGOBROL YUK 💬

1. temen
2. pacar

Ketik: berhenti ngobrol buat udahan.`

const MENU_PACAR = `💘 MAU PACAR YANG KAYAK GIMANA? 💘

pacar cowok cuek
pacar cowok dewasa
pacar cowok manja
pacar cowok cool
pacar cowok toxic

pacar cewek cuek
pacar cewek dewasa
pacar cewek manja
pacar cewek cool
pacar cewek toxic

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
Kalo buat skripsi, dia bisa kasih kerangka, referensi, sama penjelasan bab per bab.`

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
function fallbackLokal(mode, tipe, text, style) {
  let t = text.toLowerCase()
  let kamu = style === 'jawa' ? 'kowe' : (style === 'aku-kamu' ? 'kamu' : 'lu')
  if (t.includes('rebahan') || t.includes('tidur')) return style === 'jawa' ? `rebahan terus, enak tenan. Lagi rebahan nonton opo?` : `rebahan terus, enak bener. Lagi rebahan sambil ngapain?`
  if (t.includes('diem') || t.includes('diam')) return `eh sorry, aku lagi lemot mau bales. Lanjut, mau cerita apa?`
  if (t.includes('halo') || t.includes('hai')) return `haloo, tumben nyapa. Lagi ngapain?`
  if (t.includes('lagi apa') || t.includes('ngapain')) return `lagi mikirin ${kamu}. ${kamu} lagi ngapain?`
  if (t.includes('kangen')) return `aku juga kangen ${kamu}.`
  if (t.includes('lampu')) return `lampu ${kamu} mati? Lah kenapa?`
  let umum = [`oh gitu. Terus gimana? Cerita lagi dong.`, `iya, aku ngerti. Terus?`, `serius? Kok bisa? Cerita lengkap dong.`]
  return umum[Math.floor(Math.random() * umum.length)]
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
  try {
    let res = await fetch('https://text.pollinations.ai/openai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'openai', messages: [ { role: 'system', content: sys }, { role: 'user', content: `Riwayat:\n${riwayat}\n\nDia baru chat: ${text}\nBales:` } ] }) })
    if (res.ok) {
      let j = await res.json()
      let out = j.choices?.[0]?.message?.content?.trim()
      if (out && !isJawabanError(out) && out.length > 5) return out
    }
  } catch(e) {}
  try {
    if (AI_API_KEY) {
      let res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${AI_MODEL}:generateContent?key=${AI_API_KEY}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: `${sys}\n\nRiwayat:\n${riwayat}\n\nDia: ${text}\nKamu:` }] }] }) })
      if (res.ok) {
        let json = await res.json()
        let jawaban = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
        if (jawaban && !isJawabanError(jawaban)) return jawaban
      }
    }
  } catch(e) {}
  try {
    let prompt = `${sys} Riwayat: ${riwayat}. Dia chat: ${text}. Bales:`
    let res = await fetch(`https://text.pollinations.ai/${encodeURIComponent(prompt)}`)
    if (res.ok) {
      let txt = await res.text()
      if (txt && !isJawabanError(txt) && txt.length > 5 && txt.length < 4000) return txt.trim()
    }
  } catch(e) {}
  return null
}

async function balesNgobrol(mode, tipe, text, history = []) {
  let riwayat = history.slice(-6).map(h => `Lu: ${h.user}\nGua: ${h.bot}`).join('\n')
  let style = deteksiBahasa(text, history)
  for (let puteran = 0; puteran < 3; puteran++) {
    let a1 = await callAI(mode, tipe, text, riwayat, style, false, '')
    if (a1) return a1
    await jeda(1000)
  }
  return fallbackLokal(mode, tipe, text, style)
}

async function balesGptC(text, history = []) {
  let riwayat = history.slice(-4).map(h => `Lu: ${h.user}\nGua: ${h.bot}`).join('\n')
  let style = deteksiBahasa(text, history)
  let hasilCari = await cariGoogle(text)
  for (let puteran = 0; puteran < 2; puteran++) {
    let a1 = await callAI('cari', '', text, riwayat, style, true, hasilCari)
    if (a1) return a1
    await jeda(1000)
  }
  if (hasilCari) return `Nih yang gua temuin:\n\n${hasilCari}\n\nMau gua jelasin lebih detail yang mana?`
  return `Sorry, gua lagi lemot nyari-nya. Coba tanya lagi dengan kata yang beda, contoh:\ngpt c apa itu fotosintesis?`
}

// === UDAH GUE BENERIN - JANGAN PAKE lxha123 LAGI ===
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

    let typingTimer = null
    let mulaiNgetik = async () => {
      try {
        if (typeof client.send(roomId).typing === 'function') await client.send(roomId).typing()
        else if (client.sendPresence) await client.sendPresence(roomId, 'composing')
      } catch(e) {}
      typingTimer = setInterval(async () => {
        try {
          if (typeof client.send(roomId).typing === 'function') await client.send(roomId).typing()
          else if (client.sendPresence) await client.sendPresence(roomId, 'composing')
        } catch(e) {}
      }, 4000)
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

    if (isStickerMsg && text === '') {
      try {
        let buf = await downloadMediaRobust(msg, 'simpan')
        simpanStickerTerakhir(roomId, buf)
        await balas(`STIKER KE-SAVE ✅\nSekarang ketik: stiker`)
        return
      } catch(e) { await balas(`GAGAL NYIMPEN 😭\nError: ${e.message}`); return }
    }
    if ((isImage || isVideo) && text === '') {
      try {
        let buf = await downloadMediaRobust(msg, 'simpan')
        simpanMediaTerakhir(roomId, buf, isVideo ? 'video' : 'image')
        await balas(`FOTO / VIDEO KE-SAVE ✅\nSekarang ketik: stiker`)
        return
      } catch(e) { await balas(`GAGAL NYIMPEN: ${e.message}`); return }
    }
    if (isAnyMedia && text !== 'stiker') {
      try {
        let buf = await downloadMediaRobust(msg, 'simpan')
        if (isStickerMsg) simpanStickerTerakhir(roomId, buf)
        else simpanMediaTerakhir(roomId, buf, isVideo ? 'video' : 'image')
      } catch(e) {}
      return
    }

    if (text === 'udah share' || text === 'udah share bot' || text === 'share' || text === 'sudah share') {
      db.share[sender] = { tanggal: hariIni(), roomId }
      saveDB()
      await balas(`MAKASIH UDAH SHARE! 🔥\n\nNomer bot udah lu share ke temen lu kan?\nLimit lu hari ini jadi 50x buat bikin stiker foto/video bersuara!\n\nSisa limit lu: ${sisaLimit(sender, 'pribadi', roomId, msg)} / 50\nBesok share lagi ya biar dapet lagi!`)
      return
    }
    if (text === 'share bot' || text === 'cara share') {
      await balas(`CARA SHARE BIAR DAPET LIMIT 50x:\n\n1. Share nomer ini ke temen / status / grup lu:\n${BOT_NUMBER}\n2. Abis itu ketik: udah share\n3. Limit lu langsung jadi 50x sehari!`)
      return
    }

    if (text === 'berhenti ngobrol' || text === 'stop ngobrol' || text === 'stop' || text === 'berhenti') {
      if (db.ngobrol[sender] || db.pacar[sender]) {
        delete db.ngobrol[sender]; delete db.pacar[sender]; saveDB()
        await balas('Oke gua berhenti ngobrol ya. Kalo mau ngobrol lagi, ketik ngobrol lagi!')
      } else await balas('Lu belum lagi ngobrol kok. Ketik: ngobrol buat mulai.')
      return
    }
    if (text === 'putus') {
      if (db.ngobrol[sender] || db.pacar[sender]) {
        delete db.ngobrol[sender]; delete db.pacar[sender]; saveDB()
        await balas('Oke kita putus. Makasih ya udah nemenin gua. Kalo kangen, ketik ngobrol lagi aja.')
      } else await balas('Kita kan belum jadian, mau putus gimana? Ketik: ngobrol dulu, terus ketik: pacar')
      return
    }
    if (text === 'ss') { await balas(RULES); return }
    if (text === 'cek limit') {
      if (isGrup(roomId, msg)) await balas(`📊 SISA LIMIT LU DI GRUP:\n- Grup: ${sisaLimit(sender, 'grup', roomId, msg)} / 10`)
      else await balas(`📊 SISA LIMIT LU:\n- Stiker: ${sisaLimit(sender, 'pribadi', roomId, msg)} / ${udahShareHariIni(sender) ? 50 : 20} ${udahShareHariIni(sender) ? '(udah share ✅)' : '(share biar jadi 50x, ketik: udah share)'}\n- Stiker tersimpan: ${ambilStickerTerakhir(roomId) ? 'ADA ✅' : 'GA ADA ❌'}\n- Media tersimpan: ${ambilMediaTerakhir(roomId) ? 'ADA ✅' : 'GA ADA ❌'}`)
      return
    }
    if (text === 'ngobrol' || text === 'ngobrol yuk' || text === 'temenan yuk') { await balas(MENU_NGOBROL); return }
    if (text === 'temen' || text === 'teman') {
      db.ngobrol[sender] = { mode: 'temen', tipe: 'temen', mulai: Date.now(), expired: Date.now() + 30 * 24 * 60 * 60 * 1000, roomId, history: [] }
      if (db.pacar[sender]) delete db.pacar[sender]
      saveDB()
      await balas(`OK DEAL! 🤝\nSekarang kita TEMENAN!\nLu bisa curhat, becanda, nanya apa aja.\n\nKetik: pacar buat ganti ke mode pacaran\nKetik: berhenti ngobrol buat udahan`)
      return
    }
    if (text === 'pacar' || text === 'bot jadi pacar' || text === 'pacaran' || text === 'pacaran yuk') { await balas(MENU_PACAR); return }
    if (text.startsWith('pacar ')) {
      let tipe = text.replace('pacar ', '').trim()
      if (!PERSONA[tipe]) { await balas('Tipe nya gak ada bro! Ketik: pacar buat liat menu!'); return }
      let expired = Date.now() + 30 * 24 * 60 * 60 * 1000
      db.ngobrol[sender] = { mode: 'pacar', tipe, mulai: Date.now(), expired, roomId, history: [] }
      db.pacar[sender] = { tipe, mulai: Date.now(), expired, roomId, history: [] }
      saveDB()
      await balas(`OK DEAL! 🔥\nSekarang gua jadi pacar lu: ${tipe.toUpperCase()}!\nAktif sampe 1 bulan ke depan!\n\nKetik: temen buat balik ke mode temenan\nKetik: putus buat udahan!`)
      return
    }

    if (text === 'gpt c' || text === 'gpc' || text === 'gptc' || text === 'cari') { await balas(INFO_GPTC); return }
    if (text.startsWith('gpt c ') || text.startsWith('gpc ') || text.startsWith('gptc ') || text.startsWith('cari ')) {
      let pertanyaan = raw.replace(/^gpt c /i, '').replace(/^gpc /i, '').replace(/^gptc /i, '').replace(/^cari /i, '').trim()
      if (!pertanyaan) { await balas(INFO_GPTC); return }
      await mulaiNgetik()
      try {
        let jawaban = await balesGptC(pertanyaan, [])
        berhentiNgetik()
        await balas(`🤖 GPT C:\n\n${jawaban}`)
      } catch(e) { berhentiNgetik(); await balas('Gagal nyari: ' + e.message) }
      return
    }

    if (text === 'stiker') {
      let jenis = isGrup(roomId, msg) ? 'grup' : 'pribadi'
      if (!cekLimit(sender, jenis, roomId, msg)) { await balas(`❌ LIMIT LU HABIS! Besok lagi ya!\nMau jadi 50x? Share nomer bot ${BOT_NUMBER} ke temen lu, terus ketik: udah share`); return }
      try {
        let { buffer, type } = await ambilMediaUntukStiker()
        let isVid = type === 'video' || type === 'sticker'
        await balas(isVid ? `Lagi gua proses jadi stiker BERSUARA 🔊...` : `Lagi gua proses jadi stiker...`)
        await kirimStikerKeUser(roomId, buffer, isVid)
        hapusSemuaCache(roomId)
        await balas(`UDAH JADI! 🔥\nCek stiker lu, di dalemnya ada tulisan: ${PACK_NAME}\nSisa limit lu hari ini: ${sisaLimit(sender, jenis, roomId, msg)}`)
      } catch (e) { await balas('Kirim foto/video dulu ke bot, TERUS ketik: stiker. Error: ' + e.message) }
      return
    }

    let ngobrolData = db.ngobrol[sender] || db.pacar[sender]
    if (ngobrolData && !ngobrolData.mode) ngobrolData.mode = 'pacar'
    if (ngobrolData) {
      let data = ngobrolData
      if (Date.now() > data.expired) { delete db.ngobrol[sender]; delete db.pacar[sender]; saveDB(); await balas('Waktu ngobrol kita udah abis 1 bulan nih. Kalo mau lanjut, ketik: ngobrol lagi ya!'); return }
      if (!data.history) data.history = []
      await mulaiNgetik()
      try {
        let jawaban = await balesNgobrol(data.mode, data.tipe, raw, data.history)
        berhentiNgetik()
        data.history.push({ user: raw, bot: jawaban })
        if (data.history.length > 10) data.history = data.history.slice(-10)
        if (data.mode === 'pacar') { db.pacar[sender] = data; db.ngobrol[sender] = data }
        else db.ngobrol[sender] = data
        saveDB()
        await balas(jawaban)
      } catch(e) { berhentiNgetik(); await balas('Sorry lemot, coba chat lagi dong.') }
      return
    }
  } catch (e) { console.log('ERROR HANDLER:', e) }
}
client.on('message', handlePesan)
