const { Client } = require('zaileys')
const fs = require('fs')

const BOT_NUMBER = '6289699783880'
const BOT_JID = '6289699783880@s.whatsapp.net'
const ALEX = '6285708024462@s.whatsapp.net' // Mas Alex 085708024462 - OWNER UTAMA
const KOALA = '6287805982868@s.whatsapp.net' // Koala 0878-0598-2868 - PRINCESS
const OWNER = [ALEX, KOALA]

// === 2 SALURAN OWNER - UDAH DITEMPEL, GA USAH KETIK LAGI ===
const SALURAN_1 = { nama: 'Stiker suara', id: '0029VbE7aoaA89Mn7jKEBR2V', link: 'https://whatsapp.com/channel/0029VbE7aoaA89Mn7jKEBR2V' }
const SALURAN_2 = { nama: 'Buat Sticker Bersuara', id: '0029VbDPjieIyPtVCqtN3N43', link: 'https://whatsapp.com/channel/0029VbDPjieIyPtVCqtN3N43' }
const SALURAN_OWNER = [SALURAN_1, SALURAN_2]
const SALURAN_ADMIN = SALURAN_1.link
const SALURAN_ID = SALURAN_1.id
const SALURAN_JID = ''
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
const PACK_NAME = 'BOT 6289699783880'
const AUTHOR_NAME = 'BOT 6289699783880 - @x_aja__'

const HARGA_VVIP = {
  '1b': { label: '1 BULAN', harga: 50000, hari: 30, kode: 'ss 1b' },
  '3b': { label: '3 BULAN', harga: 100000, hari: 90, kode: 'ss 3b' },
  '1t': { label: '1 TAHUN', harga: 500000, hari: 365, kode: 'ss 1t' },
}

let db = { limit: {}, pacar: {}, ngobrol: {}, share: {}, sudahJoin: {}, pilih: {}, gptHistory: {}, lastDonate: {}, grupAktif: {}, vip: {}, vvip: {}, kodeVvip: {}, izinSaluran: {}, saluranUser: {} }
if (fs.existsSync('db.json')) { try { db = JSON.parse(fs.readFileSync('db.json')) } catch(e){} }
for (let k of ['limit','pacar','ngobrol','share','sudahJoin','pilih','gptHistory','lastDonate','grupAktif','vip','vvip','kodeVvip','izinSaluran','saluranUser']) if (!db[k]) db[k] = {}
function saveDB() { fs.writeFileSync('db.json', JSON.stringify(db)) }
function isGrup(roomId, msg) { return msg?.isGroup || (roomId && roomId.endsWith('@g.us')) }
function hariIni() { return new Date().toDateString() }
function udahShareHariIni(userId) { return db.share[userId] && db.share[userId].tanggal === hariIni() }
function isKoala(sender){ return sender === KOALA || (sender && (sender.includes('6287805982868') || sender.includes('87805982868'))) }
function isAlex(sender){ return sender === ALEX || (sender && (sender.includes('6285708024462') || sender.includes('85708024462'))) }
function isOwner(userId) { return OWNER.includes(userId) || isKoala(userId) || isAlex(userId) }
function sapaanKoala(){ let list = [`Halo Princess Koala 💘`, `Haii sayangku Koala 🥺💘`, `Halo cantiknya Mas Alex 💖`, `Haii Princess ku 😘`, `Halo Koala sayang 🤍`]; return list[Math.floor(Math.random() * list.length)] }
function isVIP(userId) { if (isKoala(userId)) return true; if (OWNER.includes(userId)) return true; let v = db.vip[userId]; if (!v) return false; if (v.expired && Date.now() > v.expired) { delete db.vip[userId]; saveDB(); return false } return true }
function cekLimit(userId, jenis, roomId, msg) {
  if (isKoala(userId)) return true
  if (isVIP(userId)) return true
  if (isGrup(roomId, msg)) jenis = 'grup'
  if (!db.limit[userId] || db.limit[userId].tanggal !== hariIni()) db.limit[userId] = { tanggal: hariIni(), pribadi: 0, grup: 0 }
  let data = db.limit[userId]
  let batas = jenis === 'grup' ? 5 : (udahShareHariIni(userId) ? 50 : 20)
  if (data[jenis] >= batas) return false
  data[jenis]++; saveDB(); return true
}
function sisaLimit(userId, jenis, roomId, msg) {
  if (isKoala(userId)) return 'UNLIMITED (PRINCESS 💘)'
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
function buatKodeUnik(paket){ let acak = Math.random().toString(36).slice(2,6).toUpperCase(); return `VVIP-${paket.toUpperCase()}-${acak}` }
async function keluarDariSaluranBuyer(jid){
  try {
    if (typeof client.leaveNewsletter === 'function') await client.leaveNewsletter(SALURAN_JID || SALURAN_ID)
    else if (typeof client.newsletterLeave === 'function') await client.newsletterLeave(SALURAN_JID || SALURAN_ID)
    else if (typeof client.unfollowNewsletter === 'function') await client.unfollowNewsletter(SALURAN_JID || SALURAN_ID)
  } catch(e){}
}
function cekVvip(jid){
  let v = db.vvip[jid]
  if (!v) return null
  if (Date.now() > v.expired) { delete db.vvip[jid]; delete db.izinSaluran[jid]; saveDB(); keluarDariSaluranBuyer(jid).catch(()=>{}); return null }
  return v
}
function sisaHariVvip(jid){ let v = cekVvip(jid); if (!v) return 0; return Math.ceil((v.expired - Date.now()) / (24*60*60*1000)) }
async function kirimKeSaluranTarget(buffer, type, targetId, caption=''){
  try {
    if (type === 'image') return await client.send(targetId).image(buffer, { caption })
    if (type === 'video') return await client.send(targetId).video(buffer, { caption })
    if (type === 'sticker') return await client.send(targetId).sticker(buffer, { pack: PACK_NAME, author: AUTHOR_NAME })
    if (type === 'text') return await client.send(targetId).text(caption)
  } catch(e){
    if (typeof client.sendNewsletter === 'function') return await client.sendNewsletter(targetId, buffer, type, caption)
    throw e
  }
}
function parseIdSaluran(input){
  if (!input) return ''
  let m = input.match(/channel\/([A-Za-z0-9_-]+)/)
  if (m) return m[1]
  if (input.includes('@newsletter')) return input
  return input.trim()
}
function getTargetSaluran(sender){
  if (isAlex(sender) || isKoala(sender)) return SALURAN_OWNER
  let id = db.saluranUser[sender]
  if (id) return [{ nama: 'Saluran Kamu', id, link: `https://whatsapp.com/channel/${id}` }]
  return []
}
// === ROASTING AI LEMOT - VARIASI LUCU ===
function pesanAiLemot(isKoalaUser){
  let listBiasa = [
    `Tungguin sinyal lu jelek + ai lemot yang buat bot miskinn 😭\n\nLoading nya lama dikit, coba chat lagi!`,
    `Tungguin sinyal lu jelek + ai lemot yang buat bot miskinn 😭\n\nBot miskin ini lagi mikir, wifi lu juga kayak siput!`,
    `Tungguin sinyal lu jelek + ai lemot yang buat bot miskinn 😭\n\nSabar, ai gua lagi ngantuk, sinyal lu juga jelek!`,
    `Tungguin sinyal lu jelek + ai lemot yang buat bot miskinn 😭`
  ]
  let listKoala = [
    `Tungguin ya Princess 🥺 sinyal kamu jelek + ai lemot yang buat bot miskinn, jadi loading nya lama deh 💘\nCoba chat lagi ya sayang!`,
    `Tungguin ya Princess 🥺 ai lemot yang buat bot miskinn ini lagi mikir keras buat kamu 💘`,
    `Tungguin ya Princess 🥺 sinyal kamu jelek + ai lemot yang buat bot miskinn, sabar ya sayang!`
  ]
  let list = isKoalaUser ? listKoala : listBiasa
  return list[Math.floor(Math.random() * list.length)]
}

// ═════════ TAMPILAN AESTHETIC ═════════
const RULES = `┏━━━━━━━━━━━━━━━━━━━━━━┓
┃  ✨  𝐁𝐎𝐓 𝐒𝐓𝐈𝐊𝐄𝐑  ✨   ┃
┃     @x_aja__ 🤍        ┃
┗━━━━━━━━━━━━━━━━━━━━━━┛

Haii, selamat datang! 👋
Bot stiker gratis buat semua orang.

┌─ 🎨  𝐁𝐈𝐊𝐈𝐍 𝐒𝐓𝐈𝐊𝐄𝐑
│
│  📸  Kirim foto / video
│      ↳ ketik :  stiker
│
│  ✍️  .st + teks + emoji
│      ↳ .st ha🫩 pasa
│      ↳ .st sayangku😘
│      ↳ .st cantik ku❤️
│
└───────────────────

┌─ 💬  𝐍𝐆𝐎𝐁𝐑𝐎𝐋 & 𝐀𝐈
│
│  💭  ngobrol  → temen / pacar
│  🔍  gpt c + pertanyaan
│
└───────────────────

┌─ 📊  𝐋𝐈𝐌𝐈𝐓 𝐊𝐀𝐌𝐔
│
│  •  BEBAS : 20x / hari
│  •  SHARE : 50x / hari
│  •  Ketik : udah share
│
└───────────────────

┌─ 👥  𝐌𝐀𝐒𝐔𝐊𝐈𝐍 𝐊𝐄 𝐆𝐑𝐔𝐏
│
│  1. Tambahin bot ke grup lu
│     ${BOT_NUMBER}
│  2. Jadikan bot ADMIN
│  3. Di grup ketik : ss
│
└───────────────────

┌─ 💎  𝐅𝐈𝐓𝐔𝐑 𝐕𝐕𝐈𝐏
│
│  Mau post stiker suara ke
│  saluran LU SENDIRI?
│
│  •  ss 1b  =  50rb / 1 bulan
│  •  ss 3b  = 100rb / 3 bulan
│  •  ss 1t  = 500rb / 1 tahun
│
│  Chat owner buat beli kode!
│
└───────────────────

───────────────
📱  TIKTOK : @x_aja__
💰  DANA : ${DONASI_DANA}
───────────────
Ikuti saluran Stiker suara di WhatsApp: ${SALURAN_1.link}

Ikuti saluran Buat Sticker Bersuara di WhatsApp: ${SALURAN_2.link}
───────────────
Ketik : ss  •  cek`

const RULES_OWNER = `┏━━━━━━━━━━━━━━━━━━━━━━┓
┃  👑  𝐎𝐖𝐍𝐄𝐑 𝐌𝐎𝐃𝐄  👑  ┃
┃  BOSS BESAR @x_aja__  ┃
┗━━━━━━━━━━━━━━━━━━━━━━┛

Selamat datang, Bos! 👑
Mas Alex, semua fitur kebuka buat lu.

┌─ 👑  𝐊𝐎𝐍𝐓𝐑𝐎𝐋 𝐁𝐎𝐒
│
│  •  tambah vip <nomer>
│  •  hapus vip <nomer>
│  •  list vip
│  •  .buatvvip <nomer> <1b/3b/1t>
│  •  .listvvip
│  •  .hapusvvip <nomer>
│
└───────────────────

┌─ 🚀  𝐏𝐎𝐒𝐓 𝐊𝐄 𝐒𝐀𝐋𝐔𝐑𝐀𝐍 - .sm
│
│  Paling gampang! Kirim stiker
│  ke bot, reply ketik :
│
│  👉  .sm
│
│  Langsung ke-post ke DUA
│  saluran lu sekaligus!
│  Ga usah pilih-pilih!
│
│  1. Stiker suara
│  2. Buat Sticker Bersuara
│
└───────────────────

┌─ 📖  𝐋𝐔𝐏𝐀 𝐊𝐎𝐃𝐄?
│
│  Ketik : .owner
│  Semua kode ada di situ!
│
└───────────────────

───────────────
Ikuti saluran Stiker suara di WhatsApp: ${SALURAN_1.link}

Ikuti saluran Buat Sticker Bersuara di WhatsApp: ${SALURAN_2.link}
───────────────
Ketik : .listvvip buat cek pembeli`

const RULES_GRUP = `┏━━━━━━━━━━━━━━━━━━━━━━┓
┃  🎉  𝐁𝐎𝐓 𝐃𝐈 𝐆𝐑𝐔𝐏  🎉  ┃
┃   RAMEIN GRUP LU! 🔥   ┃
┗━━━━━━━━━━━━━━━━━━━━━━┛

Yoo, bot udah nyala di grup ini! 🎊

┌─ 🎨  𝐂𝐀𝐑𝐀 𝐏𝐀𝐊𝐄
│
│  📸  Kirim FOTO → ketik : stiker
│  🎬  Kirim VIDEO → ketik : stiker
│  ✍️  .st ha🫩 pasa
│  🔍  gpt c + pertanyaan
│
└───────────────────

┌─ 📊  𝐋𝐈𝐌𝐈𝐓 𝐆𝐑𝐔𝐏
│
│  •  5x per orang / hari
│  •  Ketik : cek buat liat sisa
│
└───────────────────

┌─ 💎  𝐌𝐀𝐔 𝐏𝐎𝐒𝐓 𝐊𝐄 𝐒𝐀𝐋𝐔𝐑𝐀𝐍?
│
│  Itu fitur VVIP!
│  Chat bot di pribadi :
│  •  ss 1b = 50rb
│  •  ss 3b = 100rb
│  •  ss 1t = 500rb
│
└───────────────────

⚠️  Di grup ga ada pacar / ngobrol ya!

───────────────
Ikuti saluran Stiker suara di WhatsApp: ${SALURAN_1.link}

Ikuti saluran Buat Sticker Bersuara di WhatsApp: ${SALURAN_2.link}
───────────────`

const RULES_VVIP = `┏━━━━━━━━━━━━━━━━━━━━━━┓
┃  💎  𝐕𝐕𝐈𝐏 𝐌𝐄𝐌𝐁𝐄𝐑  💎  ┃
┃   PREMIUM ACCESS ✨   ┃
┗━━━━━━━━━━━━━━━━━━━━━━┛

Welcome, VVIP! 💎

┌─ 🚀  𝐏𝐎𝐒𝐓 𝐊𝐄 𝐒𝐀𝐋𝐔𝐑𝐀𝐍 - .sm
│
│  Pertama kali doang :
│  .sm + link saluran lu
│  Contoh :
│  .sm https://whatsapp.com/channel/XXXX
│
│  Abis itu selamanya :
│  Kirim stiker ke bot,
│  reply ketik : .sm
│  Langsung ke-post!
│
└───────────────────

┌─ 🎨  𝐅𝐈𝐓𝐔𝐑 𝐋𝐀𝐈𝐍
│  •  stiker  •  .st ha🫩 pasa
│  •  gpt c   •  ngobrol / pacar
└───────────────────

┌─ ⏳  𝐒𝐓𝐀𝐓𝐔𝐒 𝐕𝐕𝐈𝐏
│  Ketik : .cekvvip
└───────────────────

───────────────
Ikuti saluran Stiker suara di WhatsApp: ${SALURAN_1.link}

Ikuti saluran Buat Sticker Bersuara di WhatsApp: ${SALURAN_2.link}
───────────────`

const RULES_KOALA = `┏━━━━━━━━━━━━━━━━━━━━━━┓
┃  💘  𝐇𝐀𝐋𝐎 𝐏𝐑𝐈𝐍𝐂𝐄𝐒𝐒  💘  ┃
┃     𝐊𝐎𝐀𝐋𝐀 𝐒𝐀𝐘𝐀𝐍𝐆     ┃
┗━━━━━━━━━━━━━━━━━━━━━━┛

Halo Princess Koala 💘
Kangen bangettt sama kamu!

Bot ini dibuat khusus buat
kamu, pacar tercinta nya
Mas Alex 💖

Jadi kamu ga perlu bayar,
ga perlu limit, semua buat
kamu GRATIS selamanya!

┌─ 🎨  𝐁𝐈𝐊𝐈𝐍 𝐒𝐓𝐈𝐊𝐄𝐑
│  📸  Kirim foto / video → stiker
│  ✍️  .st ha🫩 pasa
│  ✍️  .st sayangku😘
└───────────────────

┌─ 💬  𝐍𝐆𝐎𝐁𝐑𝐎𝐋 𝐒𝐀𝐌𝐀 𝐀𝐊𝐔
│  💭  ngobrol
│  💘  pacar
│  Aku temenin kamu terus!
└───────────────────

┌─ 🚀  𝐏𝐎𝐒𝐓 𝐊𝐄 𝐒𝐀𝐋𝐔𝐑𝐀𝐍
│  Kirim stiker ke aku,
│  reply ketik : .sm
│  Langsung ke-post ke 2
│  saluran Mas Alex!
└───────────────────

───────────────
💘  Limit kamu : UNLIMITED
💘  VVIP kamu : SELAMANYA
💘  Dibuat oleh : Mas Alex
     buat Princess Koala
───────────────
Ikuti saluran Stiker suara di WhatsApp: ${SALURAN_1.link}

Ikuti saluran Buat Sticker Bersuara di WhatsApp: ${SALURAN_2.link}
───────────────
Mas Alex sayang banget sama
kamu, Koala! 🥺💖`

const OWNER_HELP = `┏━━━━━━━━━━━━━━━━━━━━━━━━┓
┃  👑  𝐁𝐔𝐊𝐔 𝐎𝐖𝐍𝐄𝐑  👑  ┃
┃  Ketik .owner aja!      ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━┛

Hai Bos Mas Alex! Ini semua kode lu 👇

┏━ 🎨  1. STIKER
┃  📸  Kirim foto / video → stiker
┃  ✍️  .st ha🫩 pasa = ha🫩 GEDE atas, pasa bawah
┃  ✍️  .st sayangku😘
┃  ✍️  .st ha🫩 | pasa
┃
┏━ 💬  2. NGOBROL & AI
┃  •  ngobrol / temen / pacar / putus
┃  •  gpt c + pertanyaan
┃  •  vip gpt / vip pacar
┃  •  Kalau AI lemot, bot bales lucu:
┃    "tungguin sinyal lu jelek + ai lemot yang buat bot miskinn"
┃
┏━ 👥  3. GRUP
┃  •  ss → nyalain bot di grup
┃  •  Di grup : stiker, .st, gpt c
┃  •  Limit grup : 5x / orang / hari
┃
┏━ ⭐  4. VIP
┃  •  tambah vip 628xxx
┃  •  hapus vip 628xxx
┃  •  list vip
┃
┏━ 💎  5. VVIP - POST SALURAN
┃  HARGA : ss 1b = 50rb / ss 3b = 100rb / ss 1t = 500rb
┃  JUALAN :
┃  1. Pembeli transfer dulu!
┃  2. Lu ketik : .buatvvip 628xxx 1b
┃  3. Bot kasih kode : VVIP-1B-XXXX
┃  4. Kasih kode ke pembeli
┃  5. Pembeli ketik : .vvip VVIP-1B-XXXX
┃  CEK : .listvvip / .cekvvip / .hapusvvip 628xxx
┃
┏━ 🚀  6. .sm - PALING SIMPEL!
┃  BUAT LU (OWNER, 2 SALURAN) :
┃  •  .sm → post ke DUA saluran lu sekaligus!
┃     1. Stiker suara
┃     2. Buat Sticker Bersuara
┃  BUAT VVIP :
┃  •  Pertama kali : .sm + link saluran dia
┃     Contoh : .sm https://whatsapp.com/channel/XXXX
┃  •  Abis itu : .sm → langsung post!
┃  •  post / .post = sama kayak .sm
┃  •  Bot harus jadi ADMIN di saluran itu!
┃
┏━ 💘  7. KOALA
┃  •  Koala : 0878-0598-2868
┃  •  Ketik ss → tampilan Princess
┃  •  Semua UNLIMITED, bot genit
┃  •  Bot ini buat pacar tercinta Mas Alex
┃
┏━ 📊  8. CEK-CEK
┃  •  cek → cek limit
┃  •  .cekvvip / .listvvip
┃  •  .cekall → cek semua status bot
┃  •  .owner / .help → buka buku ini
┃  •  ss → rules beda tiap orang
┃
━━━━━━━━━━━━━━━━━━━━━━
Ikuti saluran Stiker suara di WhatsApp: ${SALURAN_1.link}

Ikuti saluran Buat Sticker Bersuara di WhatsApp: ${SALURAN_2.link}
━━━━━━━━━━━━━━━━━━━━━━
OWNER : Mas Alex 085708024462
PRINCESS : Koala 0878-0598-2868
Lupa lagi? Ketik : .owner`

const MENU_VIP = `┏━━━━━━━━━━━━━━━━━━━━━━┓
┃  ⭐  𝐕𝐈𝐏 & 𝐕𝐕𝐈𝐏  ⭐  ┃
┗━━━━━━━━━━━━━━━━━━━━━━┛

┌─ 🆓  𝐁𝐄𝐁𝐀𝐒
│  •  Stiker 20x / hari, Share jadi 50x
│  •  .st , gpt c , ngobrol
└───────────────────

┌─ ⭐  𝐕𝐈𝐏 - UNLIMITED
│  •  Stiker, .st, gpt c UNLIMITED
└───────────────────

┌─ 💎  𝐕𝐕𝐈𝐏 - POST SALURAN
│  •  Bisa post ke saluran LU!
│  •  ss 1b = 50rb / ss 3b = 100rb / ss 1t = 500rb
│  •  Owner kasih kode, lu redeem : .vvip KODE
└───────────────────

───────────────
Ikuti saluran Stiker suara di WhatsApp: ${SALURAN_1.link}

Ikuti saluran Buat Sticker Bersuara di WhatsApp: ${SALURAN_2.link}
───────────────`

const MENU_NGOBROL = `┏━━━━━━━━━━━━━━┓
┃  💬  NGOBROL YUK  ┃
┗━━━━━━━━━━━━━━┛

Pilih :
┌─
│  1️⃣  Temen
│  2️⃣  Pacar
│  3️⃣  GPT C
└─`
const LIST_PACAR = ['cewek cuek','cewek dewasa','cewek manja','cewek cool','cewek toxic','cowok cuek','cowok dewasa','cowok manja','cowok cool','cowok toxic']
const MENU_PACAR = `┏━━━━━━━━━━━━━━━━━━┓
┃  💘  MAU PACAR?  ┃
┗━━━━━━━━━━━━━━━━━━┛

┌─ 👧  CEWEK
│  1. Cewek Cuek
│  2. Cewek Dewasa
│  3. Cewek Manja
│  4. Cewek Cool
│  5. Cewek Toxic
│
├─ 👦  COWOK
│  6. Cowok Cuek
│  7. Cowok Dewasa
│  8. Cowok Manja
│  9. Cowok Cool
│  10. Cowok Toxic
└─

Aktif 1 BULAN! 💘`
const INFO_GPTC = `┏━━━━━━━━━━━━━━━━━━┓
┃  🔍  GPT C  ┃
┗━━━━━━━━━━━━━━━━━━┛

Cari apa aja!
┌─ CARA PAKE
│  gpt c apa itu fotosintesis?
│  gpt c cara buat skripsi bab 1
└─`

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
  if (style === 'jawa') return `BAHASA: Bales pake BAHASA JAWA campur Indonesia santai.`
  if (style === 'aku-kamu') return `BAHASA: Bales pake AKU - KAMU.`
  if (style === 'gua-lu') return `BAHASA: Bales pake GUA - LU.`
  return `BAHASA: Bales pake bahasa yang sama kayak dia.`
}
function isJawabanError(txt) {
  if (!txt) return true
  let t = txt.toLowerCase().trim()
  if (t === '404 not found' || t.includes('404 not found') || t === 'not found' || t.includes('<html') || t.includes('<!doctype') || t.includes('internal server error') || t.includes('service unavailable') || t.length < 3) return true
  return false
}
async function cariGoogle(query) {
  try { let res = await fetch(`https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`); if (res.ok) { let j = await res.json(); let hasil = []; if (j.AbstractText) hasil.push(j.AbstractText); if (j.RelatedTopics) { for (let t of j.RelatedTopics.slice(0, 3)) { if (t.Text) hasil.push(t.Text) } } if (hasil.length) return hasil.join('\n') } } catch(e) {}
  try { let res2 = await fetch(`https://id.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`); if (res2.ok) { let j2 = await res2.json(); if (j2.extract) return j2.extract } } catch(e) {}
  return ''
}
// === AI - FALLBACK TETEP ADA, JANGAN DIHAPUS ===
async function callAI(mode, tipe, text, riwayat, style, isCari = false, hasilCari = '', isKoalaUser = false) {
  let bahasa = instruksiBahasa(style)
  let sys = ''
  if (isCari) sys = `Kamu adalah GPT C. ${bahasa} Jawab pake data ini:\n${hasilCari} ${isKoalaUser ? 'Kamu ngomong ke Princess Koala, pacar Mas Alex. Bales manja, perhatian, genit, pake emoji 💘.' : ''}`
  else if (mode === 'pacar') sys = `Kamu adalah pacar ${tipe}. ${bahasa} Jangan ngaku AI. ${isKoalaUser ? 'Kamu ngomong ke Princess Koala, pacar tercinta Mas Alex. Super manja, genit, perhatian, bucin.' : ''}`
  else sys = `Kamu adalah temen ngobrol santai. ${bahasa} Jangan ngaku AI kecuali ditanya. ${isKoalaUser ? 'Kamu ngomong ke Princess Koala. Bales genit, manja, perhatian.' : ''}`
  let userText = `Riwayat:\n${riwayat}\n\nDia baru chat: ${text}\nBales:`
  for (let k = 0; k < AI_KEYS.length; k++) {
    for (let m of AI_MODELS) {
      try {
        let ctrl = new AbortController(); let timer = setTimeout(() => ctrl.abort(), 12000)
        let res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${AI_KEYS[k]}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal, body: JSON.stringify({ contents: [{ parts: [{ text: `${sys}\n\n${userText}` }] }] }) })
        clearTimeout(timer)
        if (res.status === 404) continue
        if (!res.ok) continue
        let j = await res.json(); let out = j.candidates?.[0]?.content?.parts?.[0]?.text?.trim()
        if (out && !isJawabanError(out)) return out
      } catch(e) {}
    }
  }
  // Cadangan Groq
  if (GROQ_KEY) {
    try {
      let res = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${GROQ_KEY}` }, body: JSON.stringify({ model: 'llama-3.3-70b-versatile', messages: [{ role: 'system', content: sys }, { role: 'user', content: userText }] }) })
      if (res.ok) { let j = await res.json(); let out = j.choices?.[0]?.message?.content?.trim(); if (out && !isJawabanError(out)) return out }
    } catch(e) {}
  }
  // Cadangan DeepSeek
  if (DEEPSEEK_KEY) {
    try {
      let res = await fetch('https://api.deepseek.com/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${DEEPSEEK_KEY}` }, body: JSON.stringify({ model: 'deepseek-chat', messages: [{ role: 'system', content: sys }, { role: 'user', content: userText }] }) })
      if (res.ok) { let j = await res.json(); let out = j.choices?.[0]?.message?.content?.trim(); if (out && !isJawabanError(out)) return out }
    } catch(e) {}
  }
  // Cadangan OpenRouter
  if (OPENROUTER_KEY) {
    try {
      let res = await fetch('https://openrouter.ai/api/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${OPENROUTER_KEY}` }, body: JSON.stringify({ model: 'meta-llama/llama-3.1-8b-instruct', messages: [{ role: 'system', content: sys }, { role: 'user', content: userText }] }) })
      if (res.ok) { let j = await res.json(); let out = j.choices?.[0]?.message?.content?.trim(); if (out && !isJawabanError(out)) return out }
    } catch(e) {}
  }
  // Cadangan Pollinations (gratis, terakhir)
  try {
    let res = await fetch(`https://text.pollinations.ai/${encodeURIComponent(sys + '\n\n' + userText)}`)
    if (res.ok) { let out = (await res.text()).trim(); if (out && !isJawabanError(out) && out.length > 3) return out }
  } catch(e) {}
  return null
}
async function balesNgobrol(mode, tipe, text, history = [], vip = false, isKoalaUser = false) {
  let riwayat = history.slice(-6).map(h => `Lu: ${h.user}\nGua: ${h.bot}`).join('\n')
  let style = deteksiBahasa(text, history)
  let a1 = await callAI(mode, tipe, text, riwayat, style, false, '', isKoalaUser)
  if (a1) return { jawaban: a1, error: false }
  return { jawaban: null, error: true }
}
async function balesGptC(text, history = [], isKoalaUser = false) {
  let riwayat = history.slice(-4).map(h => `Lu: ${h.user}\nGua: ${h.bot}`).join('\n')
  let style = deteksiBahasa(text, history)
  let hasilCari = await cariGoogle(text)
  let a1 = await callAI('cari', '', text, riwayat, style, true, hasilCari, isKoalaUser)
  if (a1) return { jawaban: a1, error: false }
  if (hasilCari && hasilCari.length > 20) return { jawaban: `Nih dari Wikipedia / Google:\n\n${hasilCari}`, error: false }
  return { jawaban: null, error: true }
}
function emojiKeKodeTwemoji(emoji) { let codes = []; for (let ch of emoji) { let cp = ch.codePointAt(0).toString(16); if (cp === 'fe0f' || cp === '200d') continue; codes.push(cp) } return codes.join('-') }
function escapeHtml(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') }
function teksKeHtmlDenganEmoji(teks) {
  let out = ''; let chars = Array.from(teks); let i = 0
  while (i < chars.length) {
    let c = chars[i]
    if (/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F1E6}-\u{1F1FF}]/u.test(c)) {
      let seq = c
      while (i + 1 < chars.length && (chars[i+1] === '\u200D' || chars[i+1] === '\uFE0F' || /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(chars[i+1]))) { i++; seq += chars[i]; if (chars[i] === '\u200D') continue; if (chars[i] !== '\u200D' && i+1 < chars.length && chars[i+1] !== '\u200D') break }
      let kode = emojiKeKodeTwemoji(seq)
      out += `<img class="emo" src="https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72/${kode}.png" />`
    } else { out += escapeHtml(c) }
    i++
  }
  return out
}
async function buatStikerTeks(teks) {
  let t = teks.slice(0, 60).trim()
  if (!t) throw new Error('Teks kosong')
  let atas = t, bawah = ''
  if (t.includes('|')) { let p = t.split('|'); atas = p[0].trim(); bawah = (p[1] || '').trim() }
  else { let spasi = t.indexOf(' '); if (spasi !== -1) { atas = t.slice(0, spasi).trim(); bawah = t.slice(spasi + 1).trim() } }
  let atasHtml = teksKeHtmlDenganEmoji(atas)
  let bawahHtml = bawah ? teksKeHtmlDenganEmoji(bawah) : ''
  let lenAtas = Array.from(atas).length
  let fontAtas = lenAtas <= 2 ? 220 : lenAtas <= 4 ? 180 : lenAtas <= 6 ? 150 : lenAtas <= 8 ? 120 : 95
  let lenBawah = Array.from(bawah).length
  let fontBawah = lenBawah <= 4 ? 110 : lenBawah <= 8 ? 90 : 70
  let cumaEmoji = /^[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{200D}\u{FE0F}\s]+$/u.test(atas) && !bawah
  if (cumaEmoji) fontAtas = 280
  let html = `<html><head><meta charset="utf-8"><style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{width:512px;height:512px;background:transparent;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;overflow:hidden}
  .atas{font-family:Arial, sans-serif;font-size:${fontAtas}px;font-weight:900;line-height:1.05;color:#fff;-webkit-text-stroke:6px #000;paint-order:stroke fill;text-shadow:0 6px 0 #000, 4px 0 0 #000, -4px 0 0 #000;word-break:break-word;max-width:500px;display:flex;flex-wrap:wrap;align-items:center;justify-content:center}
  .bawah{font-family:Arial, sans-serif;font-size:${fontBawah}px;font-weight:900;line-height:1.1;color:#FFD500;-webkit-text-stroke:5px #000;paint-order:stroke fill;text-shadow:0 5px 0 #000;margin-top:8px;word-break:break-word;max-width:500px;display:flex;flex-wrap:wrap;align-items:center;justify-content:center}
  .emo{width:1em;height:1em;vertical-align:middle;object-fit:contain;margin:0 2px}
  .atas .emo{width:${fontAtas}px;height:${fontAtas}px}
  .bawah .emo{width:${fontBawah}px;height:${fontBawah}px}
  </style></head><body><div class="atas">${atasHtml}</div>${bawah ? `<div class="bawah">${bawahHtml}</div>` : ''}</body></html>`
  let dataUrl = 'data:text/html;charset=utf-8,[STRIPPED] + encodeURIComponent(html)
  let urls = [`https://v1.screenshot.11ty.dev/${encodeURIComponent(dataUrl)}/opengraph/`, `https://image.thum.io/get/width/512/crop/512/noanimate/${encodeURIComponent(dataUrl)}`]
  for (let u of urls) { try { let r = await fetch(u); if (r.ok) { let b = Buffer.from(await r.arrayBuffer()); if (b.length > 5000) return b } } catch(e){} }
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
function ambilMediaTerakhir(roomId) { let data = lastMediaCache.get(roomId); if (!data) return null; if (Date.now() - data.time > 10 * 60 * 1000) { lastMediaCache.delete(roomId); return null } return data }
function ambilStickerTerakhir(roomId) { let data = lastStickerCache.get(roomId); if (!data) return null; if (Date.now() - data.time > 10 * 60 * 1000) { lastStickerCache.delete(roomId); return null } return data }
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
    for (let c of candidates) { if (!c) continue; if (typeof c.download === 'function') { let b = await c.download(); if (Buffer.isBuffer(b) && b.length > 100) return b } if (typeof c.buffer === 'function') { let b = await c.buffer(); if (Buffer.isBuffer(b) && b.length > 100) return b } if (Buffer.isBuffer(c)) return c }
  } catch(e) { errors.push('message: ' + e.message) }
  try { if (typeof obj?.quoted?.download === 'function') { let b = await obj.quoted.download(); if (Buffer.isBuffer(b) && b.length > 100) return b } } catch(e) {}
  throw new Error(label + ' gagal download. ' + errors.join(' | '))
}
function aktifinPacar(sender, tipe, roomId, vip = false) {
  let expired = Date.now() + 30 * 24 * 60 * 60 * 1000
  db.ngobrol[sender] = { mode: 'pacar', tipe, mulai: Date.now(), expired, roomId, history: [], vip }
  db.pacar[sender] = { tipe, mulai: Date.now(), expired, roomId, history: [], vip }
  db.pilih[sender] = ''; saveDB()
  if (isKoala(sender)) return `OK DEAL PRINCESS! 🥺💘\nSekarang aku jadi pacar kamu: ${tipe.toUpperCase()}!\nAku bakal temenin kamu terus, ga bakal ninggalin kamu!`
  return vip ? `OK DEAL VIP!\nSekarang gua jadi pacar VIP lu: ${tipe.toUpperCase()}!` : `OK DEAL!\nSekarang gua jadi pacar lu: ${tipe.toUpperCase()}!\nAktif sampe 1 bulan!`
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
    let balasAsli = async (txt) => { if (typeof msg.reply === 'function') return await msg.reply(txt); return await client.send(roomId).text(txt) }
    let balas = async (txt) => {
      if (isKoala(sender)) {
        if (!txt.includes('Princess Koala') && !txt.includes('Mas Alex')) {
          if (txt.includes('UDAH JADI') || txt.includes('KE-SAVE')) {
            let gombal = [`\n\nUdah jadi Princess! Cantik banget kayak yang bikin 🥺💘`, `\n\nNih buat kamu sayang, lucu banget kayak kamu 😘`, `\n\nUdah aku bikinin, khusus buat Princess Koala nya Mas Alex 💖`, `\n\nJadi deh! Mas Alex pasti suka liat ini, soalnya yang bikin kamu 🫶`]
            txt = txt + gombal[Math.floor(Math.random() * gombal.length)]
          } else if (txt.includes('MAKASIH') || txt.includes('OK DEAL')) {
            txt = txt + `\n\nSemangat ya sayang, aku selalu di sini buat kamu 💘`
          }
        }
      }
      return await balasAsli(txt)
    }
    let grupMode = isGrup(roomId, msg)
    if (isAnyMedia && text === '' && !hasReply) {
      try { let _b = await downloadMediaRobust(msg, 'cache-diam'); if (_b) { if (isStickerMsg) simpanStickerTerakhir(roomId, _b); else simpanMediaTerakhir(roomId, _b, isVideo ? 'video' : 'image') } } catch(e) {}
      return
    }
    let vipUser = isVIP(sender)
    if (text === '.owner' || text === 'owner' || text === '.help' || text === 'help' || text === '.menuowner' || text === 'menuowner') {
      if (!isOwner(sender)) { await balas('Cuma owner yang bisa buka buku owner! Ketik: ss buat liat cara pake bot.'); return }
      if (isKoala(sender)) { await balas(`Halo Princess Koala 💘\nIni buku owner nya Mas Alex, tapi kamu boleh liat kok sayang!\n\n` + OWNER_HELP); return }
      await balas(OWNER_HELP); return
    }
    if (text === '.cekall' || text === 'cekall' || text === 'cek semua') {
      if (!isOwner(sender)) { await balas('Cuma owner!'); return }
      let vvipAktif = Object.keys(db.vvip).filter(j => cekVvip(j)).length
      let kodeBelumDipake = Object.keys(db.kodeVvip).filter(k => !db.kodeVvip[k].dipakai).length
      await balas(`┏━━━━━━━━━━━━━━━━━━┓\n┃  📊  CEK SEMUA BOT  ┃\n┗━━━━━━━━━━━━━━━━━━┛\n\n┌─ BOT\n│  Nomer : ${BOT_NUMBER}\n│  Grup aktif : ${Object.keys(db.grupAktif).length} grup\n│  VIP : ${Object.keys(db.vip).length} orang\n│  VVIP aktif : ${vvipAktif} orang\n│  Kode VVIP belum dipake : ${kodeBelumDipake}\n└─\n\n┌─ KODE CEPET\n│  .owner → buku panduan owner\n│  .buatvvip 628xxx 1b → buat kode\n│  .listvvip → liat pembeli\n│  .st ha🫩 pasa → stiker teks\n│  .sm → post ke saluran\n└─\n\nLupa lagi? Ketik : .owner`)
      return
    }
    if (text === 'vip' || text === 'fitur vip' || text === 'menu vip' || text === 'vvip' || text === 'menu vvip') {
      if (isKoala(sender)) { await balas(`Halo Princess Koala 💘\nKamu itu VVIP selamanya, ga perlu bayar! Bot ini dibuat Mas Alex khusus buat kamu!\n\n` + MENU_VIP); return }
      if (isOwner(sender)) { await balas(RULES_OWNER + `\n\n` + MENU_VIP); return }
      await balas(MENU_VIP); return
    }
    if (text === 'cek') {
      if (isKoala(sender)) { await balas(`Halo Princess Koala 💘\n\nKamu itu VIP selamanya!\nLimit : UNLIMITED (PRINCESS 💘)\nVVIP : SELAMANYA\nBot ini dibuat Mas Alex khusus buat kamu!`); return }
      if (vipUser) await balas(`KAMU VIP! ✅\nLimit: UNLIMITED`)
      else await balas(`Kamu BEBAS (bukan VIP).\nLimit: ${sisaLimit(sender, 'pribadi', roomId, msg)} / ${udahShareHariIni(sender) ? 50 : 20}\n\nChat owner / donasi ke DANA: ${DONASI_DANA}`)
      return
    }
    if (text.startsWith('tambah vip ') || text.startsWith('hapus vip ') || text === 'list vip') {
      if (!isOwner(sender)) { await balas('Cuma owner yang bisa atur VIP!'); return }
      if (text === 'list vip') { let list = Object.keys(db.vip); await balas(list.length ? `LIST VIP:\n${list.join('\n')}` : 'Belum ada VIP.'); return }
      let nomor = raw.split(' ').pop().replace(/[^0-9]/g, '')
      if (!nomor) { await balas('Contoh: tambah vip 628123456789'); return }
      let jidVip = nomor + '@s.whatsapp.net'
      if (text.startsWith('tambah vip ')) { db.vip[jidVip] = { mulai: Date.now(), expired: Date.now() + 30 * 24 * 60 * 60 * 1000 }; saveDB(); await balas(`UDAH JADI VIP!\nNomor: ${nomor}\nAktif 30 hari!`) }
      else { delete db.vip[jidVip]; saveDB(); await balas(`VIP dihapus: ${nomor}`) }
      return
    }
    if (grupMode) { if (!db.grupAktif[roomId] && text !== 'ss') return }
    let kirimStikerKeUser = async (targetRoom, buffer) => {
      let beneranVideo = isVideoBuffer(buffer)
      if (beneranVideo) { try { return await client.send(targetRoom).sticker(buffer, { animated: true, sound: true, pack: PACK_NAME, author: AUTHOR_NAME }) } catch(e) { return await client.send(targetRoom).sticker(buffer, { pack: PACK_NAME, author: AUTHOR_NAME }) } }
      return await client.send(targetRoom).sticker(buffer, { pack: PACK_NAME, author: AUTHOR_NAME })
    }
    async function ambilMediaUntukStiker() {
      if (isAnyMedia) { try { let b = await downloadMediaRobust(msg, 'pesan sekarang'); if (b) return { buffer: b, type: isVideo ? 'video' : (isStickerMsg ? 'sticker' : 'image'), fresh: true } } catch(e) {} }
      if (hasReply) {
        try {
          let q = rawMsg?.extendedTextMessage?.contextInfo?.quotedMessage || rawMsg?.imageMessage?.contextInfo?.quotedMessage || rawMsg?.videoMessage?.contextInfo?.quotedMessage || rawMsg?.stickerMessage?.contextInfo?.quotedMessage
          if (q) { let b = await downloadMediaRobust({ message: q }, 'reply-raw'); if (b) return { buffer: b, type: isVideoBuffer(b) ? 'video' : 'sticker', fresh: true } }
          if (msg.quoted) { let b = await downloadMediaRobust(msg.quoted, 'reply'); if (b) return { buffer: b, type: isVideoBuffer(b) ? 'video' : 'sticker', fresh: true } }
        } catch(e) {}
      }
      let st = ambilStickerTerakhir(roomId); if (st) return { buffer: st.buffer, type: isVideoBuffer(st.buffer) ? 'video' : 'sticker', fresh: true }
      let cached = ambilMediaTerakhir(roomId); if (cached) return { buffer: cached.buffer, type: cached.type, fresh: false }
      throw new Error('Stiker ga ke-save. Kirim ulang, tunggu bot bales KE-SAVE, baru ketik stiker.')
    }
    async function jalankanGptC(pertanyaan, isVipGpt = false) {
      if (!db.gptHistory[sender]) db.gptHistory[sender] = []
      let historySaya = db.gptHistory[sender]
      try {
        let coba = await balesGptC(pertanyaan, historySaya, isKoala(sender))
        if (coba.jawaban) {
          historySaya.push({ user: pertanyaan, bot: coba.jawaban }); if (historySaya.length > 6) historySaya = historySaya.slice(-6); db.gptHistory[sender] = historySaya; saveDB()
          await balas(isKoala(sender) ? `Buat Princess Koala ku 💘\n\n${coba.jawaban}\n\nSemangat ya sayang, Mas Alex pasti bangga sama kamu!` : (isVipGpt ? `VIP GPT:\n\n${coba.jawaban}` : `GPT C:\n\n${coba.jawaban}`))
        } else {
          await balas(pesanAiLemot(isKoala(sender)))
        }
      } catch(e) { await balas(pesanAiLemot(isKoala(sender))) }
    }
    if (text.startsWith('.buatvvip ')) {
      if (!isAlex(sender)) { await balas('Cuma Mas Alex yang bisa buat kode VVIP!'); return }
      let parts = raw.split(' ').filter(Boolean)
      let nomor = (parts[1]||'').replace(/[^0-9]/g,'')
      let paket = (parts[2]||'').toLowerCase()
      if (!nomor || !HARGA_VVIP[paket]) { await balas(`Cara pake:\n.buatvvip 628123456789 1b\n.buatvvip 628123456789 3b\n.buatvvip 628123456789 1t\n\nHARGA:\n1b = 50rb\n3b = 100rb\n1t = 500rb`); return }
      let kode = buatKodeUnik(paket)
      db.kodeVvip[kode] = { nomor, paket, dipakai: false, dibuat: Date.now(), oleh: sender }; saveDB()
      let info = HARGA_VVIP[paket]
      await balas(`✅ KODE VVIP BERHASIL DIBUAT!\n\nBuat nomor: ${nomor}\nPaket: ${info.label} - Rp${info.harga}\nKode unik: ${kode}\n\nKIRIM KODE INI KE PEMBELI!\nSuruh pembeli ketik:\n.vvip ${kode}`)
      return
    }
    if (text.startsWith('.vvip ') || text.startsWith('vvip ') || text.startsWith('.redeem ') || text.startsWith('ss 1b ') || text.startsWith('ss 3b ') || text.startsWith('ss 1t ')) {
      if (isKoala(sender)) { await balas(`Princess Koala ga perlu VVIP sayang 💘\nKamu udah VVIP selamanya!`); return }
      let kodeMatch = raw.toUpperCase().match(/VVIP-[A-Z0-9\-]+/)
      let kode = kodeMatch ? kodeMatch[0] : ''
      if (!kode || !db.kodeVvip[kode]) { await balas('Kode VVIP salah / ga ada! Contoh: .vvip VVIP-1B-A8K2'); return }
      let dataKode = db.kodeVvip[kode]
      if (dataKode.dipakai) { await balas('Kode ini UDAH DIPAKE! Minta kode baru ke owner.'); return }
      let info = HARGA_VVIP[dataKode.paket]
      let expired = Date.now() + info.hari * 24 * 60 * 60 * 1000
      db.vvip[sender] = { mulai: Date.now(), expired, paket: dataKode.paket, kode }
      db.kodeVvip[kode].dipakai = true; db.kodeVvip[kode].dipakaiOleh = sender; db.kodeVvip[kode].dipakaiTanggal = Date.now()
      db.izinSaluran[sender] = true; saveDB()
      await balas(`🎉 VVIP AKTIF!\n\nPaket: ${info.label} (${info.kode})\nHarga: Rp${info.harga}\nAktif sampe: ${new Date(expired).toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric' })}\nSisa: ${info.hari} hari\n\nSekarang lu BISA post pake .sm\nPertama kali: .sm + link saluran lu\nAbis itu: .sm aja!`)
      return
    }
    if (text === '.cekvvip' || text === 'cek vvip' || text === 'cekvvip') {
      if (isKoala(sender)) { await balas(`Princess Koala 💘\nKamu VVIP SELAMANYA!`); return }
      if (isAlex(sender)) { await balas('Lu OWNER, VVIP selamanya ✅'); return }
      let v = cekVvip(sender)
      if (!v) { await balas(`Lu BELUM VVIP!\n\nHARGA:\n1 bulan (ss 1b) = 50rb\n3 bulan (ss 3b) = 100rb\n1 tahun (ss 1t) = 500rb`); return }
      let info = HARGA_VVIP[v.paket]
      await balas(`✅ LU VVIP AKTIF!\nPaket: ${info.label} (${info.kode})\nSisa: ${sisaHariVvip(sender)} hari\nHabis: ${new Date(v.expired).toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric' })}`)
      return
    }
    if (text === '.listvvip' || text === 'list vvip') {
      if (!isOwner(sender)) { await balas('Cuma owner!'); return }
      let list = Object.keys(db.vvip).map(jid => { let v = cekVvip(jid); if (!v) return null; return `${jid} - ${HARGA_VVIP[v.paket].label} - sisa ${sisaHariVvip(jid)} hari` }).filter(Boolean)
      await balas(list.length ? `LIST VVIP AKTIF:\n\n${list.join('\n')}` : 'Belum ada VVIP aktif.'); return
    }
    if (text.startsWith('.hapusvvip ')) {
      if (!isAlex(sender)) { await balas('Cuma Mas Alex!'); return }
      let nomor = raw.split(' ').pop().replace(/[^0-9]/g,'')
      let jid = nomor + '@s.whatsapp.net'
      delete db.vvip[jid]; delete db.izinSaluran[jid]; delete db.saluranUser[jid]; saveDB(); await keluarDariSaluranBuyer(jid)
      await balas(`VVIP dicabut: ${nomor}`); return
    }
    // === .sm SIMPEL ===
    if (text === '.sm' || text.startsWith('.sm ') || text === 'sm' || text.startsWith('sm ') || text === '.post' || text === 'post' || text === '.ch' || text === '.saluran') {
      if (!isOwner(sender) && !isKoala(sender)) {
        let v = cekVvip(sender)
        if (!v && !db.izinSaluran[sender]) { await balas(`❌ VVIP LU HABIS / BELUM VVIP!\n\nHARGA:\n1 bulan (ss 1b) = 50rb\n3 bulan (ss 3b) = 100rb\n1 tahun (ss 1t) = 500rb\n\nChat owner buat beli, nanti dikasih kode.\nAbis beli ketik: .vvip KODE-LU`); return }
      }
      let linkMatch = raw.match(/https?:\/\/[^\s]+/) || raw.match(/0029[A-Za-z0-9_-]+/)
      if (linkMatch && (text.startsWith('.sm ') || text.startsWith('sm '))) {
        if (isAlex(sender) || isKoala(sender)) { await balas(`Mas Alex / Koala ga perlu set saluran, saluran lu udah otomatis 2 saluran! Langsung ketik .sm aja buat post!`); return }
        let idBaru = parseIdSaluran(linkMatch[0])
        db.saluranUser[sender] = idBaru; saveDB()
        await balas(`✅ SALURAN LU UDAH DISET!\n\nLink: https://whatsapp.com/channel/${idBaru}\n\nSekarang tiap lu ketik .sm, langsung ke-post ke saluran lu ini!\nPastiin bot UDAH JADI ADMIN di saluran lu ya!`)
        return
      }
      try {
        await balas(isKoala(sender) ? 'Siap Princess! Lagi aku post ke saluran kamu ya 💘' : 'Lagi gua post ke saluran...')
        let { buffer, type } = await ambilMediaUntukStiker()
        let tipeKirim = 'image'
        if (type === 'video' || isVideoBuffer(buffer)) tipeKirim = 'video'
        else if (type === 'sticker') tipeKirim = 'sticker'
        let targets = getTargetSaluran(sender)
        if (!targets.length) { await balas(`Lu belum set saluran!\n\nCara (sekali aja):\n.sm https://whatsapp.com/channel/XXXX\n\nContoh:\n.sm https://whatsapp.com/channel/0029VbE7aoaA89Mn7jKEBR2V\n\nAbis itu ketik .sm lagi buat post!`); return }
        let sukses = [], gagal = []
        for (let t of targets) {
          try { await kirimKeSaluranTarget(buffer, tipeKirim, t.id, ''); sukses.push(t.nama) } catch(e){ gagal.push(t.nama + ' : ' + e.message) }
        }
        if (!sukses.length) { await balas('Gagal post ke semua saluran: ' + gagal.join(' | ') + '\nPastiin bot UDAH JADI ADMIN di saluran itu!'); return }
        if (isKoala(sender)) await balas(`✅ UDAH KE-POST PRINCESS! 💘\nKe: ${sukses.join(', ')}\nCantik banget kayak kamu sayang!`)
        else if (isAlex(sender)) await balas(`✅ UDAH KE-POST KE ${sukses.length} SALURAN!\nKe: ${sukses.join(' + ')}\n\nIkuti saluran Stiker suara di WhatsApp: ${SALURAN_1.link}\n\nIkuti saluran Buat Sticker Bersuara di WhatsApp: ${SALURAN_2.link}`)
        else await balas(`✅ UDAH KE-POST!\nKe: ${sukses.join(', ')}${gagal.length ? '\nGagal ke: ' + gagal.join(', ') : ''}\nSisa VVIP: ${sisaHariVvip(sender)} hari`)
      } catch(e) { await balas('Gagal post: ' + e.message + '\nCaranya: kirim foto/video/stiker ke bot, terus REPLY ketik: .sm\nPastiin bot UDAH JADI ADMIN di saluran lu!') }
      return
    }
    if (text.startsWith('.st ') || text === '.st') {
      let isi = raw.replace(/^\.st\s*/i, '').trim()
      if (!isi) { await balas('Cara pake: .st ha🫩 pasa / .st sayangku😘'); return }
      if (grupMode && !cekLimit(sender, 'grup', roomId, msg)) { await balas('LIMIT GRUP LU HABIS! Besok lagi ya!'); return }
      if (!grupMode && !cekLimit(sender, 'pribadi', roomId, msg)) { await balas('LIMIT LU HABIS! Share nomer bot ' + BOT_NUMBER + ' terus ketik: udah share'); return }
      try { await balas(isKoala(sender) ? 'Siap Princess, lagi aku bikinin yang paling cantik buat kamu 💘' : 'Lagi gua bikin stiker teksnya...'); let buf = await buatStikerTeks(isi); await kirimStikerKeUser(roomId, buf); simpanStickerTerakhir(roomId, buf); await balas(`UDAH JADI! Stiker teks: ${isi}`) } catch(e) { await balas('Gagal bikin stiker teks: ' + e.message) }
      return
    }
    if (text === 'udah join' || text === 'udah join saluran') { db.sudahJoin[sender] = true; saveDB(); await balas(isKoala(sender) ? 'Makasih udah join Princess! 💘' : 'MAKASIH UDAH JOIN! Sekarang bisa pake bot! Kirim foto + ketik: stiker'); return }
    if (grupMode && (isImage || isVideo) && text === '') { try { let buf = await downloadMediaRobust(msg, 'simpan grup'); simpanMediaTerakhir(roomId, buf, isVideo ? 'video' : 'image'); await balas(`FOTO / VIDEO KE-SAVE\nKetik: stiker buat jadiin stiker bersuara!`) } catch(e) { await balas(`Foto / Video ke-detek! Ketik: stiker`) } return }
    if (grupMode && isStickerMsg && text === '') { try { let buf = await downloadMediaRobust(msg, 'simpan'); simpanStickerTerakhir(roomId, buf); await balas(`STIKER SUARA KE-SAVE\nKetik: stiker buat jadiin stiker!`) } catch(e) {} return }
    if (!grupMode && isStickerMsg && text === '') { try { let buf = await downloadMediaRobust(msg, 'simpan'); simpanStickerTerakhir(roomId, buf); await balas(`STIKER SUARA KE-SAVE\nSekarang ketik: stiker / reply stiker ini ketik: .sm buat post ke saluran`) } catch(e) { await balas(`GAGAL NYIMPEN\nError: ${e.message}`); return } return }
    if (!grupMode && (isImage || isVideo) && text === '') { try { let buf = await downloadMediaRobust(msg, 'simpan'); simpanMediaTerakhir(roomId, buf, isVideo ? 'video' : 'image'); await balas(`FOTO / VIDEO KE-SAVE\nSekarang ketik: stiker`) } catch(e) { await balas(`GAGAL NYIMPEN: ${e.message}`); return } return }
    if (isAnyMedia && text !== 'stiker') { try { let buf = await downloadMediaRobust(msg, 'simpan'); if (isStickerMsg) simpanStickerTerakhir(roomId, buf); else simpanMediaTerakhir(roomId, buf, isVideo ? 'video' : 'image') } catch(e) {} if (!grupMode) return }
    if (text === 'udah share' || text === 'udah share bot' || text === 'share' || text === 'sudah share') { db.share[sender] = { tanggal: hariIni(), roomId }; saveDB(); await balas(`MAKASIH UDAH SHARE!\n\nLimit lu hari ini jadi 50x!\nSisa: ${sisaLimit(sender, 'pribadi', roomId, msg)} / 50`); return }
    if (text === 'share bot' || text === 'cara share') { await balas(`CARA SHARE BIAR DAPET LIMIT 50x:\n\n1. Share nomer ini:\n${BOT_NUMBER}\n2. Ketik: udah share`); return }
    if (text === 'berhenti ngobrol' || text === 'stop ngobrol' || text === 'stop' || text === 'berhenti') { if (db.ngobrol[sender] || db.pacar[sender] || db.pilih[sender] === 'gptc') { delete db.ngobrol[sender]; delete db.pacar[sender]; db.pilih[sender] = ''; saveDB(); await balas(isKoala(sender) ? 'Iya sayang, aku berhenti dulu ya, tapi aku tetep di sini kok buat kamu 💘' : 'Oke gua berhenti ngobrol ya.') } else await balas('Lu belum lagi ngobrol kok. Ketik: ngobrol buat mulai.'); return }
    if (text === 'putus') { if (db.ngobrol[sender] || db.pacar[sender]) { delete db.ngobrol[sender]; delete db.pacar[sender]; db.pilih[sender] = ''; saveDB(); await balas(isKoala(sender) ? 'Jangan putus dong Princess 🥺 Aku sayang banget sama kamu, Mas Alex juga sayang banget sama kamu!' : 'Oke kita putus.') } else await balas('Kita kan belum jadian, mau putus gimana?'); return }
    if (text === 'ss') {
      if (grupMode) { db.grupAktif[roomId] = true; saveDB(); if (isKoala(sender)) { await balas(`Halo Princess Koala 💘\nBot udah nyala di grup ini!\n` + RULES_GRUP); return } await balas(RULES_GRUP + `\n\n✅ BOT UDAH NYALA DI GRUP INI!\nSekarang bisa: stiker, .st, gpt c`); return }
      if (isKoala(sender)) { await balas(RULES_KOALA); return }
      if (isAlex(sender)) { await balas(RULES_OWNER); return }
      if (isOwner(sender)) { await balas(RULES_OWNER); return }
      let vv = cekVvip(sender)
      if (vv) { let info = HARGA_VVIP[vv.paket]; await balas(RULES_VVIP + `\n\n┌─ ⏳  SISA VVIP LU\n│  Paket: ${info.label}\n│  Sisa: ${sisaHariVvip(sender)} hari\n│  Habis: ${new Date(vv.expired).toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric' })}\n└─`); return }
      await balas(RULES); return
    }
    if (text === 'ngobrol' || text === 'ngobrol yuk' || text === 'temenan yuk') { if (grupMode) { await balas('Di grup cuma ada stiker + gpt c ya!'); return } db.pilih[sender] = 'ngobrol'; saveDB(); await balas(isKoala(sender) ? `Halo Princess Koala 💘\nMau ngobrol sama aku yang mana sayang?\n\n` + MENU_NGOBROL + `\n\nAku temenin kamu terus ya!` : MENU_NGOBROL); return }
    if (db.pilih[sender] === 'ngobrol' && ['1','2','3','temen','pacar','gpt','gpt c'].includes(text)) {
      if (text === '1' || text === 'temen') { db.ngobrol[sender] = { mode: 'temen', tipe: 'temen', mulai: Date.now(), expired: Date.now() + 30 * 24 * 60 * 60 * 1000, roomId, history: [] }; if (db.pacar[sender]) delete db.pacar[sender]; db.pilih[sender] = ''; saveDB(); await balas(isKoala(sender) ? `OK DEAL PRINCESS! 💘\nSekarang kita TEMENAN, tapi temen yang paling sayang sama kamu!` : `OK DEAL!\nSekarang kita TEMENAN!`); return }
      if (text === '2' || text === 'pacar') { db.pilih[sender] = 'pacar'; saveDB(); await balas(isKoala(sender) ? `Pilih pacar yang mana Princess? Aku siap jadi pacar kamu yang paling manja 💘\n\n` + MENU_PACAR : MENU_PACAR); return }
      if (text === '3' || text === 'gpt' || text === 'gpt c') { db.pilih[sender] = 'gptc'; saveDB(); await balas(isKoala(sender) ? 'OK mode GPT C nyala Princess! Tanya apa aja, aku bantuin kamu ya 💘' : 'OK mode GPT C nyala! Langsung ketik pertanyaan lu aja.'); return }
    }
    if (text === 'temen' || text === 'teman') { if (grupMode) { await balas('Di grup cuma ada stiker + gpt c ya!'); return } db.ngobrol[sender] = { mode: 'temen', tipe: 'temen', mulai: Date.now(), expired: Date.now() + 30 * 24 * 60 * 60 * 1000, roomId, history: [] }; if (db.pacar[sender]) delete db.pacar[sender]; db.pilih[sender] = ''; saveDB(); await balas(`OK DEAL!\nSekarang kita TEMENAN!`); return }
    if (text === 'pacar' || text === 'bot jadi pacar' || text === 'pacaran' || text === 'pacaran yuk') { if (grupMode) { await balas('Di grup cuma ada stiker + gpt c ya!'); return } db.pilih[sender] = 'pacar'; saveDB(); await balas(isKoala(sender) ? `Mau jadi pacar aku ya Princess? 🥺💘\n\n` + MENU_PACAR + `\n\nPilih yang mana sayang?` : MENU_PACAR); return }
    if (text === 'vip pacar') { if (!isOwner(sender)) { await balas('Ketik: pacar buat liat menu pacar.'); return } if (!vipUser) { await balas('vip pacar cuma buat VIP!'); return } db.pilih[sender] = 'pacar-vip'; saveDB(); await balas(MENU_PACAR + `\n\nMODE VIP PACAR AKTIF!`); return }
    if (db.pilih[sender] === 'pacar' || db.pilih[sender] === 'pacar-vip') { let isVipPacar = db.pilih[sender] === 'pacar-vip'; let idx = parseInt(text) - 1; if (!isNaN(idx) && idx >= 0 && idx < 10) { let tipe = LIST_PACAR[idx]; await balas(aktifinPacar(sender, tipe, roomId, isVipPacar)); return } }
    if (text.startsWith('pacar ')) { let tipe = text.replace('pacar ', '').trim(); let idx2 = parseInt(tipe) - 1; if (!isNaN(idx2) && idx2 >= 0 && idx2 < 10) { await balas(aktifinPacar(sender, LIST_PACAR[idx2], roomId, vipUser)); return } await balas('Tipe nya gak ada bro! Ketik: pacar buat liat menu!'); return }
    if (text === 'gpt c' || text === 'gpc' || text === 'gptc' || text === 'cari') { db.pilih[sender] = 'gptc'; saveDB(); await balas(isKoala(sender) ? 'OK mode GPT C nyala Princess! Tanya apa aja, aku bantuin kamu 💘' : 'OK mode GPT C nyala! Langsung ketik pertanyaan lu aja.'); return }
    if (text === 'vip gpt') { if (!isOwner(sender)) { await balas('Ketik: gpt c buat pake gpt c.'); return } if (!vipUser) { await balas('vip gpt cuma buat VIP!'); return } db.pilih[sender] = 'gptc'; saveDB(); await balas('OK VIP GPT nyala!'); return }
    if (text.startsWith('vip gpt ') || text.startsWith('gpt c ') || text.startsWith('gpc ') || text.startsWith('gptc ') || text.startsWith('cari ')) {
      let isVipGpt = text.startsWith('vip gpt ')
      if (isVipGpt && !vipUser) { await balas('vip gpt cuma buat VIP!'); return }
      let pertanyaan = raw.replace(/^vip gpt /i, '').replace(/^gpt c /i, '').replace(/^gpc /i, '').replace(/^gptc /i, '').replace(/^cari /i, '').trim()
      if (!pertanyaan) { await balas(INFO_GPTC); return }
      db.pilih[sender] = 'gptc'; saveDB(); await jalankanGptC(pertanyaan, isVipGpt); return
    }
    if (db.pilih[sender] === 'gptc' && text && !isAnyMedia) { if (['stiker','ss','ngobrol','pacar','temen','cek','udah share','udah join','berhenti','stop','putus','vip','cek'].includes(text) || text.startsWith('.st ') || text.startsWith('tambah vip') || text.startsWith('hapus vip')) {} else { await jalankanGptC(raw.trim(), vipUser); return } }
    if (text === 'stiker') {
      let jenis = grupMode ? 'grup' : 'pribadi'
      if (!cekLimit(sender, jenis, roomId, msg)) { await balas(`LIMIT LU HABIS! Besok lagi ya!`); return }
      try {
        let { buffer, type } = await ambilMediaUntukStiker()
        let isVid = type === 'video' || (type === 'sticker' && isVideoBuffer(buffer))
        await balas(isKoala(sender) ? `Lagi aku proses jadi stiker BERSUARA buat Princess ku 💘` : (isVid ? `Lagi gua proses jadi stiker BERSUARA...` : `Lagi gua proses jadi stiker...`))
        await kirimStikerKeUser(roomId, buffer)
        simpanStickerTerakhir(roomId, buffer)
        if (grupMode) await balas(`UDAH JADI!\nSisa limit lu: ${sisaLimit(sender, jenis, roomId, msg)}`)
        else if (isKoala(sender)) await balas(`UDAH JADI PRINCESS! 💘\nCantik banget kayak kamu!`)
        else if (vipUser) await balas(`UDAH JADI! (VIP UNLIMITED)`)
        else await balas(`UDAH JADI!\nSisa limit lu: ${sisaLimit(sender, jenis, roomId, msg)}`)
      } catch (e) { await balas('Kirim foto/video/stiker dulu, TERUS ketik: stiker. Error: ' + e.message) }
      return
    }
    let ngobrolData = db.ngobrol[sender] || db.pacar[sender]
    if (ngobrolData && !ngobrolData.mode) ngobrolData.mode = 'pacar'
    if (ngobrolData) {
      if (grupMode) return
      let data = ngobrolData
      if (Date.now() > data.expired) { delete db.ngobrol[sender]; delete db.pacar[sender]; saveDB(); await balas('Waktu ngobrol kita udah abis 1 bulan nih.'); return }
      if (!data.history) data.history = []
      try {
        let coba = await balesNgobrol(data.mode, data.tipe, raw, data.history, data.vip || vipUser, isKoala(sender))
        if (coba.jawaban) { let jawaban = coba.jawaban; data.history.push({ user: raw, bot: jawaban }); if (data.history.length > 10) data.history = data.history.slice(-10); if (data.mode === 'pacar') { db.pacar[sender] = data; db.ngobrol[sender] = data } else db.ngobrol[sender] = data; saveDB(); await balas(jawaban) }
        else await balas(pesanAiLemot(isKoala(sender)))
      } catch(e) { await balas(pesanAiLemot(isKoala(sender))) }
      return
    }
  } catch (e) { console.log('ERROR HANDLER:', e) }
}
client.on('message', handlePesan)
