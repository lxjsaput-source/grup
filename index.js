const { Client } = require('zaileys')
const fs = require('fs')

const BOT_NUMBER = '6289699783880'
const BOT_JID = '6289699783880@s.whatsapp.net'
const ALEX = '6285708024462@s.whatsapp.net'
const KOALA = '6287805982868@s.whatsapp.net'
const OWNER = [ALEX, KOALA]

const SALURAN_1 = { nama: 'Stiker suara', id: '0029VbE7aoaA89Mn7jKEBR2V@newsletter', link: 'https://whatsapp.com/channel/0029VbE7aoaA89Mn7jKEBR2V' }
const SALURAN_2 = { nama: 'Buat Sticker Bersuara', id: '0029VbDPjieIyPtVCqtN3N43@newsletter', link: 'https://whatsapp.com/channel/0029VbDPjieIyPtVCqtN3N43' }
const SALURAN_OWNER = [SALURAN_1, SALURAN_2]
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

let db = { limit: {}, limitSuara: {}, pacar: {}, ngobrol: {}, au: {}, auSetting: {}, sifatUser: {}, share: {}, sudahJoin: {}, pilih: {}, gptHistory: {}, lastDonate: {}, grupAktif: {}, vip: {}, vvip: {}, kodeVvip: {}, izinSaluran: {}, saluranUser: {} }
if (fs.existsSync('db.json')) { try { db = JSON.parse(fs.readFileSync('db.json')) } catch(e){} }
for (let k of ['limit','limitSuara','pacar','ngobrol','au','auSetting','sifatUser','share','sudahJoin','pilih','gptHistory','lastDonate','grupAktif','vip','vvip','kodeVvip','izinSaluran','saluranUser']) if (!db[k]) db[k] = {}
function saveDB() { fs.writeFileSync('db.json', JSON.stringify(db)) }
function isGrup(roomId, msg) { return msg?.isGroup || (roomId && roomId.endsWith('@g.us')) }
function hariIni() { return new Date().toDateString() }
function isKoala(sender){ return sender === KOALA || (sender && (sender.includes('6287805982868') || sender.includes('87805982868'))) }
function isAlex(sender){ return sender === ALEX || (sender && (sender.includes('6285708024462') || sender.includes('85708024462'))) }
function isOwner(userId) { return OWNER.includes(userId) || isKoala(userId) || isAlex(userId) }
function isVIP(userId) { if (isKoala(userId)) return true; if (OWNER.includes(userId)) return true; let v = db.vip[userId]; if (!v) return false; if (v.expired && Date.now() > v.expired) { delete db.vip[userId]; saveDB(); return false } return true }

function cekLimitSuara(userId, roomId, msg){
  if (isAlex(userId) || isKoala(userId) || isVIP(userId)) return true
  if (!db.limitSuara[userId] || db.limitSuara[userId].tanggal !== hariIni()) db.limitSuara[userId] = { tanggal: hariIni(), pribadi: 0, grup: 0, bonus: 0 }
  let data = db.limitSuara[userId]
  let jenis = isGrup(roomId, msg) ? 'grup' : 'pribadi'
  let batas = jenis === 'grup' ? 20 : 10
  let total = batas + (data.bonus || 0)
  if (data[jenis] >= total) return false
  data[jenis]++; saveDB(); return true
}
function masihAdaLimitSuara(userId, roomId, msg){
  if (isAlex(userId) || isKoala(userId) || isVIP(userId)) return true
  let data = db.limitSuara[userId]
  let jenis = isGrup(roomId, msg) ? 'grup' : 'pribadi'
  let batas = jenis === 'grup' ? 20 : 10
  if (!data || data.tanggal !== hariIni()) return true
  let total = batas + (data.bonus || 0)
  return (data[jenis] || 0) < total
}
function sisaLimitSuara(userId, roomId, msg){
  if (isAlex(userId) || isKoala(userId)) return 'UNLIMITED (BYPASS OWNER)'
  if (isVIP(userId)) return 'UNLIMITED (VIP)'
  let data = db.limitSuara[userId]
  let jenis = isGrup(roomId, msg) ? 'grup' : 'pribadi'
  let batas = jenis === 'grup' ? 20 : 10
  if (!data || data.tanggal !== hariIni()) return batas
  return (batas + (data.bonus||0)) - (data[jenis]||0)
}
// === FIX V10 - WEBP = STIKER, BUKAN VIDEO! ===
function isVideoBuffer(buf) {
  if (!buf || buf.length < 12) return false
  if (buf[0] === 0x89 && buf[1] === 0x50) return false
  if (buf[0] === 0xFF && buf[1] === 0xD8) return false
  if (buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46) {
    let s = buf.subarray(0, 2000).toString('latin1')
    if (s.includes('WEBP')) return false // STIKER SUARA / STIKER BIASA = WEBP!
  }
  let s = buf.subarray(0, 2000).toString('latin1')
  if (s.includes('ftyp') || s.includes('moov')) return true // MP4 = VIDEO!
  return false
}
function isWebpBuffer(buf){
  if (!buf || buf.length < 12) return false
  return buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46
}
function buatKodeUnik(paket){ let acak = Math.random().toString(36).slice(2,6).toUpperCase(); return `VVIP-${paket.toUpperCase()}-${acak}` }
async function keluarDariSaluranBuyer(jid){
  try {
    if (typeof client.leaveNewsletter === 'function') await client.leaveNewsletter(SALURAN_1.id)
    else if (typeof client.newsletterLeave === 'function') await client.newsletterLeave(SALURAN_1.id)
    else if (typeof client.unfollowNewsletter === 'function') await client.unfollowNewsletter(SALURAN_1.id)
  } catch(e){}
}
function cekVvip(jid){
  let v = db.vvip[jid]
  if (!v) return null
  if (Date.now() > v.expired) { delete db.vvip[jid]; delete db.izinSaluran[jid]; saveDB(); keluarDariSaluranBuyer(jid).catch(()=>{}); return null }
  return v
}
function sisaHariVvip(jid){ let v = cekVvip(jid); if (!v) return 0; return Math.ceil((v.expired - Date.now()) / (24*60*60*1000)) }

// === FIX POST V10 - STIKER SUARA TETEP STIKER SUARA! ===
function newsletterJid(id){
  if (!id) return ''
  id = String(id).trim()
  if (id.includes('@newsletter')) return id
  if (id.includes('@')) return id
  return id + '@newsletter'
}
function parseIdSaluran(input){
  if (!input) return ''
  let m = input.match(/channel\/([A-Za-z0-9_-]+)/)
  if (m) return newsletterJid(m[1])
  if (input.includes('@newsletter')) return input
  return newsletterJid(input.trim())
}
async function kirimKeSaluranTarget(buffer, type, targetId, caption=''){
  let jid = newsletterJid(targetId)
  // V10: JANGAN UBAH TIPE! Stiker suara tetep sticker, video tetep video!
  try { if (typeof client.sendNewsletter === 'function') return await client.sendNewsletter(jid, buffer, type, caption) } catch(e) { console.log('sendNewsletter gagal:', e.message) }
  try {
    if (typeof client.newsletterSend === 'function') return await client.newsletterSend(jid, buffer, type)
    if (typeof client.sendNewsletterMessage === 'function') return await client.sendNewsletterMessage(jid, buffer, type, caption)
  } catch(e) { console.log('newsletterSend gagal:', e.message) }
  if (type === 'image') return await client.send(jid).image(buffer, { caption })
  if (type === 'video') return await client.send(jid).video(buffer, { caption })
  if (type === 'sticker') {
    // INI KUNCINYA: STIKER SUARA KE SALURAN HARUS PAKE animated + sound!
    try { return await client.send(jid).sticker(buffer, { animated: true, sound: true, pack: PACK_NAME, author: AUTHOR_NAME }) } catch(e) { return await client.send(jid).sticker(buffer, { pack: PACK_NAME, author: AUTHOR_NAME }) }
  }
  if (type === 'text') return await client.send(jid).text(caption)
  return await client.send(jid).image(buffer, { caption })
}
async function postKeSaluran(buffer, type, targetId){
  await kirimKeSaluranTarget(buffer, type, targetId, '')
  return { cara: 'stiker-suara', sukses: true }
}
function getTargetSm(sender){
  if (isAlex(sender) || isKoala(sender)) return SALURAN_OWNER
  let id = db.saluranUser[sender]
  if (id) return [{ nama: 'Saluran Kamu', id: newsletterJid(id), link: `https://whatsapp.com/channel/${String(id).replace('@newsletter','')}` }]
  return []
}
function pesanAiLemot(isKoalaUser){
  let listBiasa = [`Tungguin sinyal lu jelek + ai lemot yang buat bot miskinn 😭\n\nLoading nya lama dikit, coba chat lagi!`, `Tungguin sinyal lu jelek + ai lemot yang buat bot miskinn 😭\n\nBot miskin ini lagi mikir, wifi lu juga kayak siput!`]
  let listKoala = [`Tungguin ya Princess 🥺 sinyal kamu jelek + ai lemot yang buat bot miskinn, jadi loading nya lama deh 💘\nCoba chat lagi ya sayang!`, `Tungguin ya Princess 🥺 ai lemot yang buat bot miskinn ini lagi mikir keras buat kamu 💘`]
  let list = isKoalaUser ? listKoala : listBiasa
  return list[Math.floor(Math.random() * list.length)]
}

const DAFTAR_SIFAT = {
  'friendly': 'ramah ke semua orang, gampang akrab, supel, kayak bestie, senyum terus',
  'greenflag': 'baik, pengertian, ga neko-neko, redam emosi',
  'godboy': 'sholeh, ngingetin sholat, ngaji, baik ke ortu',
  'sugar daddy': 'cowok dewasa, mapan, tajir, royal parah, manjain, "dek mau apa? sini papa beliin", suka transfer',
  'fatherboy': 'SAMA KAYAK SUGAR DADDY - cowok dewasa, mapan, tajir, royal, manjain',
  'sugar mommy': 'cewek dewasa, mapan, tajir, royal parah, manjain, "sayang mau apa? sini mami beliin"',
  'motherboy': 'SAMA KAYAK SUGAR MOMMY',
  'moneyboy': 'royal, suka traktir, sini gua bayarin, ga pelit',
  'fuckboy': 'playboy, tebar pesona ke semua cewek, chat manis ke semua orang, susah serius',
  'fuckgirl': 'versi cewek fuckboy, cantik, centil, deket ke banyak cowok, susah ditebak',
  'redflag': 'posesif, cemburuan, ngatur-ngatur, suka ngilang, love bombing dulu abis itu dingin',
  'mokondo': 'modal doang, minta dibayarin mulu, dompet ketinggalan terus',
  'matre': 'liat duit doang, kalau ga ada duit langsung ilang',
  'dingin': 'cuek, bales singkat, hm, ok, tapi dalem hati sayang',
  'bucin': 'nempel terus, kangen, peluk, ga bisa jauh dikit',
  'galak': 'galak-galak manja, suka marah-marah kecil',
  'nyebelin': 'tukang ngeselin, suka ngeledek, padahal sayang',
  'cuek': 'bodo amat, terserah, yaudah',
  'clingy': 'dikit-dikit chat, lagi apa? udah makan? kok ga bales?',
  'overthinking': 'kamu kenapa? kamu marah ya? kamu berubah ya?',
  'cemburuan': 'itu siapa? kok chat-an sama dia?',
  'tsundere': 'b-bukan karena gua suka ya! gengsi',
  'pendiem': 'jarang ngomong, sekali ngomong dalem banget',
  'kocak': 'lawak terus, wkwk, jokes bapak-bapak',
  'manipulatif': 'suka gaslighting, lah kan lu yang salah',
  'ghosting': 'suka ngilang tiba-tiba, dibales 3 hari kemudian',
  'softboy': 'lembut, sensitif, gampang nangis, puitis',
  'golden retriever boy': 'ceria terus, nempel terus, haii sayanggg, kayak anjing golden',
  'toxic': 'toxic, ngatur, posesif, bikin capek',
  'bipolar': 'pagi sayang, siang marah, malem kangen lagi'
}

const RULES = `MAU CHAT BOT LANGSUNG? KETIK: ss
┏━━━━━━━━━━━━━━━━━━━━━━┓
┃  ✨  𝐁𝐎𝐓 𝐒𝐓𝐈𝐊𝐄𝐑  ✨   ┃
┃     @x_aja__ 🤍        ┃
┗━━━━━━━━━━━━━━━━━━━━━━┛
Haii, selamat datang! 👋 Bot stiker gratis buat semua orang.
┌─ 🎨  𝐁𝐈𝐊𝐈𝐍 𝐒𝐓𝐈𝐊𝐄𝐑
│  📸  Kirim foto / video → stiker
│  ✍️  .st + teks + emoji → .st ha🫩 pasa
└───────────────────
┌─ 💬  𝐍𝐆𝐎𝐁𝐑𝐎𝐋 & 𝐀𝐈
│  💭  ngobrol → temen / pacar
│  🎭  AU → cerita AU
│  🔍  gpt c + pertanyaan
└───────────────────
┌─ 📊  𝐋𝐈𝐌𝐈𝐓 STIKER BERSUARA
│  •  Pribadi: 10x / hari
│  •  Grup: 20x / orang / hari
│  •  .st + stiker biasa: BEBAS!
│  •  Ketik: udah share → +2 limit
└───────────────────
┌─ 👥  𝐌𝐀𝐒𝐔𝐊𝐈𝐍 𝐊𝐄 𝐆𝐑𝐔𝐏
│  1. Tambahin bot ke grup ${BOT_NUMBER}
│  2. Jadikan bot ADMIN
│  3. Di grup ketik: ss
└───────────────────
┌─ 💎  𝐅𝐈𝐓𝐔𝐑 𝐕𝐕𝐈𝐏
│  Mau post stiker suara ke saluran LU SENDIRI?
│  •  ss 1b = 50rb / 1 bulan
│  •  ss 3b = 100rb / 3 bulan
│  •  ss 1t = 500rb / 1 tahun
│  Chat owner buat beli kode!
└───────────────────
📱 TIKTOK: @x_aja__
💰 DANA: ${DONASI_DANA}
Ikuti saluran Stiker suara: ${SALURAN_1.link}
Ikuti saluran Buat Sticker Bersuara: ${SALURAN_2.link}
Ketik: ss • cek`

const RULES_OWNER = `MAU CHAT BOT LANGSUNG? KETIK: ss
┏━━━━━━━━━━━━━━━━━━━━━━┓
┃  👑  𝐎𝐖𝐍𝐄𝐑 𝐌𝐎𝐃𝐄  👑  ┃
┗━━━━━━━━━━━━━━━━━━━━━━┛
Selamat datang, Bos! 👑 Mas Alex, semua fitur kebuka!
┌─ 👑 𝐊𝐎𝐍𝐓𝐑𝐎𝐋 𝐁𝐎𝐒
│  • tambah vip <nomer> • hapus vip <nomer> • list vip
│  • .buatvvip <nomer> <1b/3b/1t> • .listvvip • .hapusvvip <nomer>
└─
┌─ 🚀 𝐏𝐎𝐒𝐓 𝐊𝐄 𝐒𝐀𝐋𝐔𝐑𝐀𝐍 - STIKER SUARA!
│  👉 stiker post → ke 1 SALURAN doang! (Stiker suara) MILIK LU!
│  👉 .sm → ke 2 ATAU 10+ SALURAN sekaligus! BYPASS!
│     1. Stiker suara
│     2. Buat Sticker Bersuara
│  STIKER SUARA -> KE SALURAN JADI STIKER SUARA! BUKAN VIDEO! BUKAN STIKER DIEM!
│  Kirim stiker suara ke bot, REPLY ketik: stiker post / .sm
└─
┌─ 📖 𝐋𝐔𝐏𝐀 𝐊𝐎𝐃𝐄? Ketik: .owner
└─
Ikuti saluran Stiker suara: ${SALURAN_1.link}
Ikuti saluran Buat Sticker Bersuara: ${SALURAN_2.link}`

const RULES_GRUP = `┏━━━━━━━━━━━━━━━━━━━━━━┓
┃  🎉  𝐁𝐎𝐓 𝐃𝐈 𝐆𝐑𝐔𝐏  🎉  ┃
┗━━━━━━━━━━━━━━━━━━━━━━┛
Yoo, bot udah nyala di grup ini! 🎊
┌─ 🎨 𝐂𝐀𝐑𝐀 𝐏𝐀𝐊𝐄
│  📸 Kirim FOTO → ketik: stiker
│  🎬 Kirim VIDEO → ketik: stiker
│  ✍️ .st ha🫩 pasa
│  🔍 gpt c + pertanyaan
└─
┌─ 📊 𝐋𝐈𝐌𝐈𝐓 𝐆𝐑𝐔𝐏
│  • Stiker bersuara: 20x per orang / hari
│  • .st: BEBAS!
│  • Ketik: cek buat liat sisa
└─
⚠️ Di grup ga ada pacar / ngobrol / AU / stiker post / .sm ya! Itu cuma di pribadi!
Ikuti saluran Stiker suara: ${SALURAN_1.link}
Ikuti saluran Buat Sticker Bersuara: ${SALURAN_2.link}`

const RULES_VVIP = `┏━━━━━━━━━━━━━━━━━━━━━━┓
┃  💎  𝐕𝐕𝐈𝐏 𝐌𝐄𝐌𝐁𝐄𝐑  💎  ┃
┗━━━━━━━━━━━━━━━━━━━━━━┛
Welcome, VVIP! 💎
┌─ 🚀 𝐏𝐎𝐒𝐓 𝐊𝐄 𝐒𝐀𝐋𝐔𝐑𝐀𝐍 - .sm
│  Pertama kali: .sm + link saluran lu
│  Contoh: .sm https://whatsapp.com/channel/XXXX
│  Abis itu: .sm → langsung post ke saluran lu! (di pribadi aja!)
│  STIKER SUARA -> KE SALURAN JADI STIKER SUARA! BUKAN VIDEO!
└─
┌─ 🎨 𝐅𝐈𝐓𝐔𝐑 𝐋𝐀𝐈𝐍
│  • stiker • .st ha🫩 pasa • gpt c • ngobrol / pacar / AU
└─
Ketik: .cekvvip
Ikuti saluran Stiker suara: ${SALURAN_1.link}`

const RULES_KOALA = `MAU CHAT BOT LANGSUNG? KETIK: ss
┏━━━━━━━━━━━━━━━━━━━━━━┓
┃  💘  𝐇𝐀𝐋𝐎 𝐏𝐑𝐈𝐍𝐂𝐄𝐒𝐒  💘  ┃
┃     𝐊𝐎𝐀𝐋𝐀 𝐒𝐀𝐘𝐀𝐍𝐆     ┃
┗━━━━━━━━━━━━━━━━━━━━━━┛
Halo Princess Koala 💘 Kangen bangettt!
Bot ini dibuat khusus buat kamu, pacar tercinta nya Mas Alex 💖
┌─ 🎨 𝐁𝐈𝐊𝐈𝐍 𝐒𝐓𝐈𝐊𝐄𝐑
│  📸 Kirim foto / video → stiker
│  ✍️ .st ha🫩 pasa
└─
┌─ 💬 𝐍𝐆𝐎𝐁𝐑𝐎𝐋 𝐒𝐀𝐌𝐀 𝐀𝐊𝐔
│  💭 ngobrol • 💘 pacar • 🎭 AU • 🔍 gpt c
└─
┌─ 🚀 𝐏𝐎𝐒𝐓 𝐊𝐄 𝐒𝐀𝐋𝐔𝐑𝐀𝐍
│  👉 stiker post → ke 1 saluran (Stiker suara) = STIKER SUARA!
│  👉 .sm → ke 2 atau lebih saluran Mas Alex! = STIKER SUARA!
└─
💘 Limit kamu: UNLIMITED
💘 VVIP kamu: SELAMANYA
Ikuti saluran Stiker suara: ${SALURAN_1.link}
Ikuti saluran Buat Sticker Bersuara: ${SALURAN_2.link}`

const OWNER_HELP = `┏━━━━━━━━━━━━━━━━━━━━━━━━┓
┃  👑  𝐁𝐔𝐊𝐔 𝐎𝐖𝐍𝐄𝐑  👑  ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━┛
Hai Bos Mas Alex! Ini semua kode lu 👇
┏━ 🎨 1. STIKER
┃  📸 Kirim foto / video → stiker
┃  ✍️ .st ha🫩 pasa = ha🫩 GEDE atas, pasa bawah (TANPA AI! TEKS PERSIS!)
┃  ✍️ .st 🫩ba s🫩pa = atas 🫩ba, bawah s🫩pa
┏━ 💬 2. NGOBROL & AI
┃  • ngobrol / temen / pacar / AU / putus
┃  • gpt c + pertanyaan
┃  • sifat jadi sugar daddy / friendly / fuckboy dll → sifat DIKUNCI!
┃  • AU: au nama Laili → sifat jadi cuek → au cerita chat biasa → au mulai cerita
┏━ 👥 3. GRUP
┃  • ss → nyalain bot di grup
┃  • Di grup: stiker, .st, gpt c
┃  • Limit stiker bersuara grup: 20x / orang / hari
┃  • stiker post / .sm / AU / pacar GA BISA di grup, cuma pribadi!
┏━ ⭐ 4. VIP
┃  • tambah vip 628xxx • hapus vip 628xxx • list vip
┏━ 💎 5. VVIP - POST SALURAN
┃  HARGA: ss 1b = 50rb / ss 3b = 100rb / ss 1t = 500rb
┃  1. Pembeli transfer dulu! 2. Lu ketik: .buatvvip 628xxx 1b
┃  3. Bot kasih kode: VVIP-1B-XXXX 4. Kasih kode ke pembeli
┃  5. Pembeli ketik: .vvip VVIP-1B-XXXX
┏━ 🚀 6. POST SALURAN - STIKER SUARA TETEP STIKER SUARA!
┃  • stiker post → ke 1 SALURAN doang! (Stiker suara) MILIK LU! CUMA PRIBADI!
┃  • .sm → ke 2 ATAU 10+ SALURAN sekaligus! BYPASS! CUMA PRIBADI!
┃  • CARA: Kirim STIKER SUARA ke bot, REPLY stiker itu ketik: stiker post / .sm
┃  • Di saluran muncul STIKER SUARA (bisa di-klik, suara keluar!), BUKAN VIDEO, BUKAN STIKER DIEM!
┃  • Video biasa -> ke saluran jadi VIDEO, Foto -> jadi GAMBAR, Stiker biasa -> jadi STIKER BIASA!
┏━ 💘 7. KOALA
┃  • Koala: 0878-0598-2868 • Ketik ss → tampilan Princess
┃  • Semua UNLIMITED, bot genit
┏━ 📊 8. CEK-CEK
┃  • cek → cek limit • .cekvvip / .listvvip • .cekall • .owner
OWNER: Mas Alex 085708024462
PRINCESS: Koala 0878-0598-2868`

const MENU_VIP = `┏━━━━━━━━━━━━━━━━━━━━━━┓
┃  ⭐  𝐕𝐈𝐏 & 𝐕𝐕𝐈𝐏  ⭐  ┃
┗━━━━━━━━━━━━━━━━━━━━━━┛
┌─ 🆓 𝐁𝐄𝐁𝐀𝐒
│  • Stiker bersuara 10x / hari, Grup 20x, Share jadi +2
│  • .st BEBAS, gpt c, ngobrol
└─
┌─ ⭐ 𝐕𝐈𝐏 - UNLIMITED
│  • Stiker, .st, gpt c UNLIMITED
└─
┌─ 💎 𝐕𝐕𝐈𝐏 - POST SALURAN
│  • Bisa post ke saluran LU! Stiker suara tetep stiker suara! • ss 1b = 50rb / ss 3b = 100rb / ss 1t = 500rb
│  • Owner kasih kode, lu redeem: .vvip KODE
└─
Ikuti saluran Stiker suara: ${SALURAN_1.link}`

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
┌─ 👧 CEWEK
│  1. Cewek Cuek 2. Cewek Dewasa 3. Cewek Manja 4. Cewek Cool 5. Cewek Toxic
├─ 👦 COWOK
│  6. Cowok Cuek 7. Cowok Dewasa 8. Cowok Manja 9. Cowok Cool 10. Cowok Toxic
└─
Aktif 1 BULAN! 💘
Ganti sifat: sifat jadi friendly / sugar daddy / fuckboy dll`
const INFO_GPTC = `┏━━━━━━━━━━━━━━━━━━┓
┃  🔍  GPT C  ┃
┗━━━━━━━━━━━━━━━━━━┛
Cari apa aja!
┌─ CARA PAKE
│  gpt c apa itu fotosintesis?
│  gpt c cara buat skripsi bab 1
└─`
const MENU_AU = `┏━━━━━━━━━━━━━━━━━━┓
┃  🎭  AU MODE - BOT JADI KARAKTER!  ┃
┗━━━━━━━━━━━━━━━━━━┛
Gua bakal JADI karakter nya, bukan nemenin!
Cara setting, ketik 1-1:
1. au nama Laili
2. sifat jadi cuek
3. au cerita chat biasa, gua cowok, Laili suka naik gunung
4. au mulai cerita
Gua langsung JADI Laili nya!`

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
async function callAI(mode, tipe, text, riwayat, style, isCari = false, hasilCari = '', isKoalaUser = false, sender = '') {
  let bahasa = instruksiBahasa(style)
  let sifatUser = (db.sifatUser && db.sifatUser[sender]) || 'friendly'
  let descSifat = DAFTAR_SIFAT[sifatUser.toLowerCase()] || sifatUser
  let aturanWajib = `
ATURAN WAJIB, JANGAN DILANGGAR:
1. Bales PENDEK! 1-2 kalimat doang, maks 15 kata. Jangan ceramah, jangan paragraf panjang!
2. SIFAT DIKUNCI: Kamu sifatnya "${sifatUser}" = ${descSifat}. Jangan ganti-ganti sifat sendiri! Konsisten terus!
3. Pake bahasa gaul: wkwk, anjir, lah, buset, ih. Jangan formal!
4. 1 chat = 1 ide doang.
5. Boleh pake *aksi* kadang-kadang, jangan tiap chat.
6. Kalau user bilang "kirim foto", "kirim selfie", "pap" -> bales "[FOTO] nih foto gua..." + deskripsi foto karakter. Jangan bilang ga bisa! Foto nya dari karakter yang udah dipilih, muka nya tetep orang yang sama!
7. Kalau user bilang "kirim stiker marah/kangen/dll" -> bales "[STIKER] ..." sesuai emosi, muka nya tetep orang yang sama!
8. Kalau user bilang "vn dong" -> JANGAN VN BENERAN! Bales pake VN PALSU: *VN 0:07* "lo ini gini gini, ..."
9. Jangan ngaku AI kecuali ditanya.
10. DILARANG NGARANG! Kalau user ga pernah bilang sesuatu, JANGAN bikin-bikin! Kalau ga tau, tanya balik!
11. DILARANG NGULANG! Jangan ulang kalimat yang sama 2x!
`
  let sys = ''
  if (isCari) sys = `Kamu adalah GPT C. ${bahasa} ${aturanWajib} Jawab pake data ini:\n${hasilCari} ${isKoalaUser ? 'Kamu ngomong ke Princess Koala, pacar Mas Alex. Bales manja, perhatian, genit, pake emoji 💘.' : ''}`
  else if (mode === 'pacar') {
    let namaPacar = tipe.includes('cowok') ? 'Raka' : 'Laili'
    sys = `KAMU ADALAH ${namaPacar.toUpperCase()}, PACAR NYA USER! BUKAN ASISTEN!
    ${bahasa} ${aturanWajib}
    ATURAN PACAR V2:
    - Kamu adalah ${namaPacar}, ${tipe}. Sifat: ${descSifat}. KONSISTEN!
    - User adalah pacar kamu. Panggil dia "sayang" / "beb" / "yang".
    - BACA RIWAYAT CHAT DI BAWAH! Jawab NYAMBUNG ke chat TERAKHIR user! Jangan loncat topik!
    - NGERTIIN BAHASA SINGKAT: "gj" = ga jelas, "apa itu" = nanya chat sebelumnya, "dengan siapa" = nanya lawan chat lu, "iya teruss" = suruh lanjutin, "lah kan chat lu bego" = user bilang chat lu ga nyambung, JANGAN MARAH BALIK, MINTA MAAF MANJA!
    - CONTOH NYAMBUNG: User: "apa itu" (abis lu bilang ketinggilan) -> "ketinggilan itu kayak ketinggalan info gitu, wkwk lu ga tau ya?"
    - CONTOH SALAH: User: "apa itu" -> "Tinggi 170 itu udah besar..." <- SALAH! NGARANG!
    - CONTOH SALAH: User: "dengan siapa" -> "Lu sendirian di chat ini, kan?" <- SALAH! GA NYAMBUNG + NGULANG!
    - Bales PENDEK! 1-2 kalimat, maks 15 kata, kayak pacar chat beneran! Pake *aksi* dikit: *cubit*, *peluk*, *senyum*.
    ${isKoalaUser ? 'Kamu ngomong ke Princess Koala, pacar tercinta Mas Alex. Super manja, genit, perhatian, bucin.' : ''}
    `
  }
  else if (mode === 'au') {
    let setting = (db.auSetting && db.auSetting[sender]) || {}
    let namaKarakter = setting.nama || tipe || 'Laili'
    let ceritaAU = setting.cerita || 'chat biasa'
    sys = `KAMU ADALAH ${namaKarakter.toUpperCase()}! BUKAN ASISTEN! BUKAN TEMEN YANG NEMENIN!
    ${bahasa} ${aturanWajib}
    ATURAN AU WAJIB:
    - Kamu ADALAH ${namaKarakter}. Jangan ngomong "Hei ${namaKarakter}, aku dengerin"! ITU SALAH! Kamu nya ${namaKarakter}!
    - Sifat ${namaKarakter}: ${descSifat}. KONSISTEN! Jangan ganti!
    - Cerita: ${ceritaAU}. Ikutin cerita itu terus!
    - User adalah cowok (kalau user bilang "gua cowok"), kamu adalah ${namaKarakter}.
    - Bales kayak lagi CHAT ASLI, bukan kayak narator! Pake *aksi* kayak *lagi rebahan*, *senyum tipis*, *cuek*.
    - CONTOH BENER: "*liat hp* hm? apaan? chat gua jam segini"
    - CONTOH SALAH (JANGAN DILAKUIN!): "Hei Laili! Siap cerita apa aja nih? Aku sini dengerin!"
    - Jangan pernah ngaku AI, jangan jadi asisten, jangan nawarin bantuan!
    - Bales PENDEK! 1-2 kalimat doang, maks 15 kata, kayak orang chat beneran!
    `
  }
  else sys = `Kamu adalah temen ngobrol santai. ${bahasa} ${aturanWajib} ${isKoalaUser ? 'Kamu ngomong ke Princess Koala. Bales genit, manja, perhatian.' : ''}`
  let userText = `Riwayat:\n${riwayat}\n\nDia baru chat: ${text}\nBales (NYAMBUNG ke chat terakhir, JANGAN NGARANG, JANGAN NGULANG!):`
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
  if (GROQ_KEY) {
    try {
      let res = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${GROQ_KEY}` }, body: JSON.stringify({ model: 'llama-3.3-70b-versatile', messages: [{ role: 'system', content: sys }, { role: 'user', content: userText }] }) })
      if (res.ok) { let j = await res.json(); let out = j.choices?.[0]?.message?.content?.trim(); if (out && !isJawabanError(out)) return out }
    } catch(e) {}
  }
  if (DEEPSEEK_KEY) {
    try {
      let res = await fetch('https://api.deepseek.com/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${DEEPSEEK_KEY}` }, body: JSON.stringify({ model: 'deepseek-chat', messages: [{ role: 'system', content: sys }, { role: 'user', content: userText }] }) })
      if (res.ok) { let j = await res.json(); let out = j.choices?.[0]?.message?.content?.trim(); if (out && !isJawabanError(out)) return out }
    } catch(e) {}
  }
  if (OPENROUTER_KEY) {
    try {
      let res = await fetch('https://openrouter.ai/api/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${OPENROUTER_KEY}` }, body: JSON.stringify({ model: 'meta-llama/llama-3.1-8b-instruct', messages: [{ role: 'system', content: sys }, { role: 'user', content: userText }] }) })
      if (res.ok) { let j = await res.json(); let out = j.choices?.[0]?.message?.content?.trim(); if (out && !isJawabanError(out)) return out }
    } catch(e) {}
  }
  try {
    let res = await fetch(`https://text.pollinations.ai/${encodeURIComponent(sys + '\n\n' + userText)}`)
    if (res.ok) { let out = (await res.text()).trim(); if (out && !isJawabanError(out) && out.length > 3) return out }
  } catch(e) {}
  return null
}
async function balesNgobrol(mode, tipe, text, history = [], vip = false, isKoalaUser = false, sender = '') {
  let riwayat = history.slice(-8).map((h, i) => `Chat ke-${i+1} - User: ${h.user}\nChat ke-${i+1} - Kamu (${tipe}): ${h.bot}`).join('\n')
  let style = deteksiBahasa(text, history)
  let a1 = await callAI(mode, tipe, text, riwayat, style, false, '', isKoalaUser, sender)
  if (a1) return { jawaban: a1, error: false }
  return { jawaban: null, error: true }
}
async function balesGptC(text, history = [], isKoalaUser = false, sender = '') {
  let riwayat = history.slice(-4).map(h => `Lu: ${h.user}\nGua: ${h.bot}`).join('\n')
  let style = deteksiBahasa(text, history)
  let hasilCari = await cariGoogle(text)
  let a1 = await callAI('cari', '', text, riwayat, style, true, hasilCari, isKoalaUser, sender)
  if (a1) return { jawaban: a1, error: false }
  if (hasilCari && hasilCari.length > 20) return { jawaban: `Nih dari Wikipedia / Google:\n\n${hasilCari}`, error: false }
  return { jawaban: null, error: true }
}
function escapeHtml(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;') }
// === .st V10 - TANPA AI! TEKS PERSIS! ===
async function buatStikerTeks(teks) {
  let t = teks.slice(0, 60).trim()
  if (!t) throw new Error('Teks kosong')
  let atas = t, bawah = ''
  if (t.includes('|')) { let p = t.split('|'); atas = p[0].trim(); bawah = (p[1] || '').trim() }
  else { let spasi = t.indexOf(' '); if (spasi !== -1) { atas = t.slice(0, spasi).trim(); bawah = t.slice(spasi + 1).trim() } }
  try {
    let a = atas ? encodeURIComponent(atas.replace(/ /g, '_')) : '_'
    let b = bawah ? encodeURIComponent(bawah.replace(/ /g, '_')) : '_'
    let url = `https://api.memegen.link/images/custom/${a}/${b}.png?background=transparent&font=impact`
    let r = await fetch(url)
    if (r.ok) { let buf = Buffer.from(await r.arrayBuffer()); if (buf.length > 5000) return buf }
  } catch(e) { console.log('Memegen gagal:', e.message) }
  try {
    let html = `<html><head><meta charset="utf-8"><style>body{width:512px;height:512px;margin:0;background:transparent;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-family:Arial,sans-serif} .atas{font-size:120px;font-weight:900;line-height:1.1;color:#fff;-webkit-text-stroke:7px #000;paint-order:stroke fill;text-shadow:0 6px 0 #000;word-break:break-word} .bawah{font-size:80px;font-weight:900;line-height:1.1;color:#FFD500;-webkit-text-stroke:6px #000;paint-order:stroke fill;text-shadow:0 5px 0 #000;margin-top:10px;word-break:break-word}</style></head><body><div class="atas">${escapeHtml(atas)}</div>${bawah ? `<div class="bawah">${escapeHtml(bawah)}</div>` : ''}</body></html>`
    let dataUrl = 'data:text/html;charset=utf-8,[STRIPPED] + encodeURIComponent(html)
    let micro = `https://api.microlink.io?url=${encodeURIComponent(dataUrl)}&screenshot=true&meta=false&embed=screenshot.url&viewport.width=512&viewport.height=512&viewport.deviceScaleFactor=2`
    let r = await fetch(micro)
    if (r.ok) {
      let buf = Buffer.from(await r.arrayBuffer())
      if (buf[0] === 0x7b) {
        try { let j = JSON.parse(buf.toString()); if (j.data?.screenshot?.url) { let r2 = await fetch(j.data.screenshot.url); if (r2.ok) { let b2 = Buffer.from(await r2.arrayBuffer()); if (b2.length > 5000) return b2 } } } catch(e) {}
      } else if (buf.length > 5000) return buf
    }
  } catch(e) { console.log('Microlink gagal:', e.message) }
  try {
    let html2 = `<html><body style="width:512px;height:512px;margin:0;background:transparent;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-family:Arial"><div style="font-size:120px;font-weight:900;color:white;-webkit-text-stroke:7px black;">${escapeHtml(atas)}</div><div style="font-size:80px;font-weight:900;color:#FFD500;-webkit-text-stroke:6px black;">${escapeHtml(bawah)}</div></body></html>`
    let data2 = 'data:text/html;charset=utf-8,[STRIPPED] + encodeURIComponent(html2)
    let r = await fetch(`https://image.thum.io/get/width/512/crop/512/noanimate/${encodeURIComponent(data2)}`)
    if (r.ok) { let b = Buffer.from(await r.arrayBuffer()); if (b.length > 5000) return b }
  } catch(e) {}
  throw new Error('V10 GAGAL - semua render teks mati, coba lagi 10 detik! (BUKAN AI!)')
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
  let dataBaru = { mode: 'pacar', tipe, mulai: Date.now(), expired, roomId, history: [], vip }
  db.pacar[sender] = dataBaru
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
            let gombal = [`\n\nUdah jadi Princess! Cantik banget kayak yang bikin 🥺💘`, `\n\nNih buat kamu sayang, lucu banget kayak kamu 😘`, `\n\nUdah aku bikinin, khusus buat Princess Koala nya Mas Alex 💖`]
            txt = txt + gombal[Math.floor(Math.random() * gombal.length)]
          } else if (txt.includes('MAKASIH') || txt.includes('OK DEAL')) {
            txt = txt + `\n\nSemangat ya sayang, aku selalu di sini buat kamu 💘`
          }
        }
      }
      return await balasAsli(txt)
    }
    let grupMode = isGrup(roomId, msg)
    if (grupMode && (text === 'stiker post' || text === '.post' || text === 'post stiker' || text === '.post1' || text === 'post 1' || text === '.sm' || text === 'sm' || text.startsWith('.sm ') || text.startsWith('sm ') || text === 'au' || text === 'au mulai' || text === 'au mulai cerita')) {
      await balas('❌ Fitur ini cuma bisa di PRIBADI ya! Chat bot di pribadi, jangan di grup!')
      return
    }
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
      await balas(`┏━━━━━━━━━━━━━━━━━━┓\n┃  📊  CEK SEMUA BOT  ┃\n┗━━━━━━━━━━━━━━━━━━┛\n\nBOT: ${BOT_NUMBER}\nGrup aktif: ${Object.keys(db.grupAktif).length} grup\nVIP: ${Object.keys(db.vip).length} orang\nVVIP aktif: ${vvipAktif} orang\nKode VVIP belum dipake: ${kodeBelumDipake}\n\n. owner → buku panduan owner\n.buatvvip 628xxx 1b → buat kode\n.listvvip → liat pembeli\n.st ha🫩 pasa → stiker teks\nstiker post → 1 saluran | .sm → 2 atau lebih saluran`)
      return
    }
    if (text === 'vip' || text === 'fitur vip' || text === 'menu vip' || text === 'vvip' || text === 'menu vvip') {
      if (isKoala(sender)) { await balas(`Halo Princess Koala 💘\nKamu itu VVIP selamanya, ga perlu bayar! Bot ini dibuat Mas Alex khusus buat kamu!\n\n` + MENU_VIP); return }
      if (isOwner(sender)) { await balas(RULES_OWNER + `\n\n` + MENU_VIP); return }
      await balas(MENU_VIP); return
    }
    if (text === 'cek') {
      if (isKoala(sender)) { await balas(`Halo Princess Koala 💘\n\nKamu itu VIP selamanya!\nLimit: UNLIMITED (PRINCESS 💘)\nVVIP: SELAMANYA`); return }
      if (vipUser) await balas(`KAMU VIP! ✅\nLimit: UNLIMITED`)
      else await balas(`Kamu BEBAS (bukan VIP).\nLimit stiker bersuara: ${sisaLimitSuara(sender, roomId, msg)} / ${isGrup(roomId,msg)?20:10} (bisa +2 kalau share!)\n.st + stiker biasa: BEBAS!\n\nChat owner / donasi ke DANA: ${DONASI_DANA}`)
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
      if (isWebpBuffer(buffer) || isVideoBuffer(buffer)) { try { return await client.send(targetRoom).sticker(buffer, { animated: true, sound: true, pack: PACK_NAME, author: AUTHOR_NAME }) } catch(e) { return await client.send(targetRoom).sticker(buffer, { pack: PACK_NAME, author: AUTHOR_NAME }) } }
      return await client.send(targetRoom).sticker(buffer, { pack: PACK_NAME, author: AUTHOR_NAME })
    }
    async function ambilMediaUntukStiker() {
      if (hasReply) {
        try {
          let q = rawMsg?.extendedTextMessage?.contextInfo?.quotedMessage || rawMsg?.imageMessage?.contextInfo?.quotedMessage || rawMsg?.videoMessage?.contextInfo?.quotedMessage || rawMsg?.stickerMessage?.contextInfo?.quotedMessage
          if (q) { let b = await downloadMediaRobust({ message: q }, 'reply-raw'); if (b) return { buffer: b, type: q.stickerMessage ? 'sticker' : (q.videoMessage ? 'video' : 'image') } }
          if (msg.quoted) { let b = await downloadMediaRobust(msg.quoted, 'reply'); if (b) return { buffer: b, type: 'sticker' } }
        } catch(e) { console.log('Reply gagal, coba cache:', e.message) }
      }
      if (isAnyMedia) { try { let b = await downloadMediaRobust(msg, 'pesan sekarang'); if (b) return { buffer: b, type: isStickerMsg ? 'sticker' : (isVideo ? 'video' : 'image') } } catch(e) {} }
      let st = ambilStickerTerakhir(roomId); if (st) return { buffer: st.buffer, type: 'sticker' }
      let cached = ambilMediaTerakhir(roomId); if (cached) return { buffer: cached.buffer, type: cached.type }
      throw new Error('Stiker ga ke-save. Kirim ulang, tunggu bot bales KE-SAVE, baru ketik stiker post / .sm / stiker.')
    }
    async function jalankanGptC(pertanyaan, isVipGpt = false) {
      if (!db.gptHistory[sender]) db.gptHistory[sender] = []
      let historySaya = db.gptHistory[sender]
      try {
        let coba = await balesGptC(pertanyaan, historySaya, isKoala(sender), sender)
        if (coba.jawaban) {
          historySaya.push({ user: pertanyaan, bot: coba.jawaban }); if (historySaya.length > 6) historySaya = historySaya.slice(-6); db.gptHistory[sender] = historySaya; saveDB()
          await balas(isKoala(sender) ? `Buat Princess Koala ku 💘\n\n${coba.jawaban}\n\nSemangat ya sayang, Mas Alex pasti bangga sama kamu!` : (isVipGpt ? `VIP GPT:\n\n${coba.jawaban}` : `GPT C:\n\n${coba.jawaban}`))
        } else {
          await balas(pesanAiLemot(isKoala(sender)))
        }
      } catch(e) { await balas(pesanAiLemot(isKoala(sender))) }
    }
    if (text.startsWith('sifat jadi ') || text.startsWith('ganti sifat jadi ')) { let s = raw.replace(/sifat jadi /i,'').replace(/ganti sifat jadi /i,'').trim().toLowerCase(); db.sifatUser[sender]=s; saveDB(); await balas(`Oke! Dari sekarang sifat gua: ${s} 😎 Ga bakal gua ganti-ganti lagi sampe lu suruh ganti!`); return }
    if (text.startsWith('au nama ')) { let nama = raw.replace(/au nama /i,'').trim(); if(!db.auSetting[sender]) db.auSetting[sender]={}; db.auSetting[sender].nama=nama; saveDB(); await balas(`Oke! Karakter nya: ${nama}! 🫶\n\nSekarang sifat nya apa? Ketik:\nsifat jadi cuek / friendly / galak / dll`); return }
    if (text.startsWith('au cerita ')) { let cerita = raw.replace(/au cerita /i,'').trim(); if(!db.auSetting[sender]) db.auSetting[sender]={}; db.auSetting[sender].cerita=cerita; saveDB(); await balas(`Oke! Cerita nya: ${cerita}!\n\nUdah siap? Ketik: au mulai cerita\nGua langsung JADI ${(db.auSetting[sender].nama||'karakter')} nya!`); return }
    if (text.startsWith('au foto ') || text.startsWith('au foto')) { let namaFoto = raw.replace(/au foto/i,'').trim() || 'karakter'; if(!db.auSetting[sender]) db.auSetting[sender]={}; db.auSetting[sender].foto=namaFoto; saveDB(); await balas(`Oke foto karakter AU lu: ${namaFoto}! Gua bakal pake foto itu terus, muka nya ga ganti-ganti! Kalau mau kirim foto asli lu, langsung kirim foto nya ke sini aja!`); return }
    if (text === 'au' || text === 'au mulai') { if (grupMode) { await balas('Di grup cuma ada stiker + gpt c ya!'); return } db.pilih[sender] = 'au-setup'; saveDB(); await balas(MENU_AU); return }
    if (text === 'au mulai cerita' || text === 'mulai cerita' || text === 'gas au') {
      let setting = db.auSetting[sender] || {}
      let nama = setting.nama || 'Laili'
      let cerita = setting.cerita || 'chat biasa'
      db.au[sender] = { mode: 'au', tipe: nama, nama, sifat: db.sifatUser[sender]||'cuek', cerita, mulai: Date.now(), expired: Date.now()+30*24*60*60*1000, roomId, history: [] }
      delete db.ngobrol[sender]; delete db.pacar[sender]
      db.pilih[sender] = ''
      saveDB()
      await balas(`*${nama} lagi rebahan sambil main hp, liat chat dari lu*\n\nHm? Apaan? Chat gua jam segini ada apa?`)
      return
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
    if (text === 'stiker post' || text === '.post' || text === 'post stiker' || text === '.post1' || text === 'post 1') {
      if (grupMode) { await balas('❌ stiker post cuma bisa di PRIBADI ya!'); return }
      if (!isAlex(sender) && !isKoala(sender)) { await balas('❌ Fitur stiker post cuma punya Mas Alex! Lu pake .sm aja kalau VVIP, atau bikin stiker biasa pake: stiker'); return }
      try {
        await balas(isKoala(sender) ? 'Siap Princess! Lagi aku post STIKER SUARA ke 1 saluran ya 💘' : 'Lagi gua post STIKER SUARA ke 1 saluran (tetep jadi STIKER SUARA, bukan video!)...')
        let { buffer, type } = await ambilMediaUntukStiker()
        await postKeSaluran(buffer, type, SALURAN_1.id)
        if (isKoala(sender)) await balas(`✅ UDAH KE-POST PRINCESS! 💘\nKe: Stiker suara (sebagai STIKER SUARA 🔊, bisa di-klik!)\nKalau mau ke 2 atau lebih saluran, ketik: .sm`)
        else await balas(`✅ UDAH KE-POST KE 1 SALURAN!\nKe: Stiker suara (sebagai ${type === 'sticker' ? 'STIKER SUARA 🔊 - bisa di-klik, suara keluar!' : type.toUpperCase()})\n\nKalau mau ke 2 atau lebih saluran, ketik: .sm\nIkuti saluran Stiker suara: ${SALURAN_1.link}`)
      } catch(e) { await balas('Gagal post: ' + e.message + '\nCaranya: kirim STIKER SUARA ke bot, REPLY stiker itu ketik: stiker post') }
      return
    }
    if (text === '.sm' || text.startsWith('.sm ') || text === 'sm' || text.startsWith('sm ') || text === '.ch' || text === '.saluran') {
      if (grupMode) { await balas('❌ .sm cuma bisa di PRIBADI ya! Chat bot di pribadi!'); return }
      if (!isOwner(sender) && !isKoala(sender)) {
        let v = cekVvip(sender)
        if (!v && !db.izinSaluran[sender]) { await balas(`❌ VVIP LU HABIS / BELUM VVIP!\n\nHARGA:\n1 bulan (ss 1b) = 50rb\n3 bulan (ss 3b) = 100rb\n1 tahun (ss 1t) = 500rb\n\nChat owner buat beli, nanti dikasih kode.\nAbis beli ketik: .vvip KODE-LU`); return }
      }
      let linkMatch = raw.match(/https?:\/\/[^\s]+/) || raw.match(/0029[A-Za-z0-9_-]+/)
      if (linkMatch && (text.startsWith('.sm ') || text.startsWith('sm '))) {
        if (isAlex(sender) || isKoala(sender)) { await balas(`Mas Alex / Koala ga perlu set saluran, saluran lu udah otomatis semua saluran lu! Langsung ketik .sm aja buat post ke 2 atau lebih saluran!`); return }
        let idBaru = parseIdSaluran(linkMatch[0])
        db.saluranUser[sender] = idBaru; saveDB()
        await balas(`✅ SALURAN LU UDAH DISET!\n\nLink: https://whatsapp.com/channel/${String(idBaru).replace('@newsletter','')}\n\nSekarang tiap lu ketik .sm, langsung ke-post ke saluran lu ini!\nPastiin bot UDAH JADI ADMIN di saluran lu ya!`)
        return
      }
      try {
        await balas(isKoala(sender) ? 'Siap Princess! Lagi aku post STIKER SUARA ke semua saluran kamu ya 💘' : 'Lagi gua post STIKER SUARA ke semua saluran... (tetep jadi STIKER SUARA, bukan video!)')
        let { buffer, type } = await ambilMediaUntukStiker()
        let targets = getTargetSm(sender)
        if (!targets.length) { await balas(`Lu belum set saluran!\n\nCara (sekali aja):\n.sm https://whatsapp.com/channel/XXXX\n\nAbis itu ketik .sm lagi buat post!`); return }
        let sukses = [], gagal = []
        for (let t of targets) {
          try { await postKeSaluran(buffer, type, t.id); sukses.push(t.nama) } catch(e){ gagal.push(t.nama + ' : ' + e.message) }
        }
        if (!sukses.length) { await balas('Gagal post ke semua saluran: ' + gagal.join(' | ') + '\nPastiin bot UDAH JADI ADMIN di saluran itu! + Cara nya harus REPLY stiker suara nya!'); return }
        if (isKoala(sender)) await balas(`✅ UDAH KE-POST PRINCESS! 💘\nKe: ${sukses.join(', ')} (sebagai STIKER SUARA 🔊)\nCantik banget kayak kamu sayang!`)
        else if (isAlex(sender)) await balas(`✅ UDAH KE-POST KE ${sukses.length} SALURAN!\nKe: ${sukses.join(' + ')} (sebagai ${type === 'sticker' ? 'STIKER SUARA 🔊' : type.toUpperCase()})\n\nKalau mau cuma 1 saluran, ketik: stiker post\nIkuti saluran Stiker suara: ${SALURAN_1.link}\n\nIkuti saluran Buat Sticker Bersuara: ${SALURAN_2.link}`)
        else await balas(`✅ UDAH KE-POST!\nKe: ${sukses.join(', ')} (sebagai ${type === 'sticker' ? 'STIKER SUARA 🔊' : type.toUpperCase()})${gagal.length ? '\nGagal ke: ' + gagal.join(', ') : ''}\nSisa VVIP: ${sisaHariVvip(sender)} hari`)
      } catch(e) { await balas('Gagal post: ' + e.message + '\nCaranya: kirim STIKER SUARA ke bot, REPLY stiker itu ketik: .sm\nPastiin bot UDAH JADI ADMIN di saluran lu!') }
      return
    }
    if (text.startsWith('.st ') || text === '.st') {
      let isi = raw.replace(/^\.st\s*/i, '').trim()
      if (!isi) { await balas('Cara pake: .st ha🫩 pasa / .st 🫩ba s🫩pa'); return }
      try { await balas(isKoala(sender) ? 'Siap Princess, lagi aku bikinin yang paling cantik buat kamu 💘' : 'Lagi gua bikin stiker teksnya (TANPA AI, teks persis!)...'); let buf = await buatStikerTeks(isi); await kirimStikerKeUser(roomId, buf); simpanStickerTerakhir(roomId, buf); await balas(`UDAH JADI! Stiker teks: ${isi}`) } catch(e) { await balas('Gagal bikin stiker teks V10: ' + e.message) }
      return
    }
    if (text === 'udah join' || text === 'udah join saluran') { db.sudahJoin[sender] = true; saveDB(); await balas(isKoala(sender) ? 'Makasih udah join Princess! 💘' : 'MAKASIH UDAH JOIN! Sekarang bisa pake bot! Kirim foto + ketik: stiker'); return }
    if (grupMode && (isImage || isVideo) && text === '') { try { let buf = await downloadMediaRobust(msg, 'simpan grup'); simpanMediaTerakhir(roomId, buf, isVideo ? 'video' : 'image'); await balas(`FOTO / VIDEO KE-SAVE\nKetik: stiker buat jadiin stiker bersuara!`) } catch(e) { await balas(`Foto / Video ke-detek! Ketik: stiker`) } return }
    if (grupMode && isStickerMsg && text === '') { try { let buf = await downloadMediaRobust(msg, 'simpan'); simpanStickerTerakhir(roomId, buf); await balas(`STIKER SUARA KE-SAVE\nKetik: stiker buat jadiin stiker!`) } catch(e) {} return }
    if (!grupMode && isStickerMsg && text === '') { try { let buf = await downloadMediaRobust(msg, 'simpan'); simpanStickerTerakhir(roomId, buf); await balas(`STIKER SUARA KE-SAVE\nSekarang ketik: stiker / REPLY stiker ini ketik: stiker post (1 saluran) / .sm (2 atau lebih saluran) - TETEP JADI STIKER SUARA!`) } catch(e) { await balas(`GAGAL NYIMPEN\nError: ${e.message}`); return } return }
    if (!grupMode && (isImage || isVideo) && text === '') { try { let buf = await downloadMediaRobust(msg, 'simpan'); simpanMediaTerakhir(roomId, buf, isVideo ? 'video' : 'image'); await balas(`FOTO / VIDEO KE-SAVE\nSekarang ketik: stiker`) } catch(e) { await balas(`GAGAL NYIMPEN: ${e.message}`); return } return }
    if (isAnyMedia && text !== 'stiker') { try { let buf = await downloadMediaRobust(msg, 'simpan'); if (isStickerMsg) simpanStickerTerakhir(roomId, buf); else simpanMediaTerakhir(roomId, buf, isVideo ? 'video' : 'image') } catch(e) {} if (!grupMode) return }
    if (text === 'udah share' || text === 'udah share bot' || text === 'share' || text === 'sudah share') {
      db.share[sender] = { tanggal: hariIni(), roomId }
      if(!db.limitSuara[sender]) db.limitSuara[sender] = { tanggal: hariIni(), pribadi:0, grup:0, bonus:0 }
      if(db.limitSuara[sender].tanggal !== hariIni()) db.limitSuara[sender] = { tanggal: hariIni(), pribadi:0, grup:0, bonus:0 }
      db.limitSuara[sender].bonus = (db.limitSuara[sender].bonus||0) + 2
      saveDB(); await balas(`MAKASIH UDAH SHARE!\n\nLimit stiker bersuara lu +2 hari ini!\nSisa: ${sisaLimitSuara(sender, roomId, msg)}`); return
    }
    if (text === 'share bot' || text === 'cara share') { await balas(`CARA SHARE BIAR DAPET +2 LIMIT:\n\n1. Share nomer ini:\n${BOT_NUMBER}\n2. Ketik: udah share`); return }
    if (text === 'berhenti ngobrol' || text === 'stop ngobrol' || text === 'stop' || text === 'berhenti') { if (db.ngobrol[sender] || db.pacar[sender] || db.pilih[sender] === 'gptc' || db.au[sender]) { delete db.ngobrol[sender]; delete db.pacar[sender]; delete db.au[sender]; db.pilih[sender] = ''; saveDB(); await balas(isKoala(sender) ? 'Iya sayang, aku berhenti dulu ya, tapi aku tetep di sini kok buat kamu 💘' : 'Oke gua berhenti ngobrol ya.') } else await balas('Lu belum lagi ngobrol kok. Ketik: ngobrol buat mulai.'); return }
    if (text === 'putus') { if (db.ngobrol[sender] || db.pacar[sender] || db.au[sender]) { delete db.ngobrol[sender]; delete db.pacar[sender]; delete db.au[sender]; db.pilih[sender] = ''; saveDB(); await balas(isKoala(sender) ? 'Jangan putus dong Princess 🥺 Aku sayang banget sama kamu, Mas Alex juga sayang banget sama kamu!' : 'Oke kita putus.') } else await balas('Kita kan belum jadian, mau putus gimana?'); return }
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
      if (grupMode) { await balas('Di grup cuma ada stiker + gpt c ya!'); return }
      if (text === '1' || text === 'temen') { db.ngobrol[sender] = { mode: 'temen', tipe: 'temen', mulai: Date.now(), expired: Date.now() + 30 * 24 * 60 * 60 * 1000, roomId, history: [] }; if (db.pacar[sender]) delete db.pacar[sender]; delete db.au[sender]; db.pilih[sender] = ''; saveDB(); await balas(isKoala(sender) ? `OK DEAL PRINCESS! 💘\nSekarang kita TEMENAN, tapi temen yang paling sayang sama kamu!` : `OK DEAL!\nSekarang kita TEMENAN!`); return }
      if (text === '2' || text === 'pacar') { db.pilih[sender] = 'pacar'; saveDB(); await balas(isKoala(sender) ? `Pilih pacar yang mana Princess? Aku siap jadi pacar kamu yang paling manja 💘\n\n` + MENU_PACAR : MENU_PACAR); return }
      if (text === '3' || text === 'gpt' || text === 'gpt c') { db.pilih[sender] = 'gptc'; saveDB(); await balas(isKoala(sender) ? 'OK mode GPT C nyala Princess! Tanya apa aja, aku bantuin kamu ya 💘' : 'OK mode GPT C nyala! Langsung ketik pertanyaan lu aja.'); return }
    }
    if (text === 'temen' || text === 'teman') { if (grupMode) { await balas('Di grup cuma ada stiker + gpt c ya!'); return } db.ngobrol[sender] = { mode: 'temen', tipe: 'temen', mulai: Date.now(), expired: Date.now() + 30 * 24 * 60 * 60 * 1000, roomId, history: [] }; if (db.pacar[sender]) delete db.pacar[sender]; delete db.au[sender]; db.pilih[sender] = ''; saveDB(); await balas(`OK DEAL!\nSekarang kita TEMENAN!`); return }
    if (text === 'pacar' || text === 'bot jadi pacar' || text === 'pacaran' || text === 'pacaran yuk') { if (grupMode) { await balas('Di grup cuma ada stiker + gpt c ya!'); return } db.pilih[sender] = 'pacar'; saveDB(); await balas(isKoala(sender) ? `Mau jadi pacar aku ya Princess? 🥺💘\n\n` + MENU_PACAR + `\n\nPilih yang mana sayang?` : MENU_PACAR); return }
    if (text === 'vip pacar') { if (!isOwner(sender)) { await balas('Ketik: pacar buat liat menu pacar.'); return } if (!vipUser) { await balas('vip pacar cuma buat VIP!'); return } db.pilih[sender] = 'pacar-vip'; saveDB(); await balas(MENU_PACAR + `\n\nMODE VIP PACAR AKTIF!`); return }
    if (db.pilih[sender] === 'pacar' || db.pilih[sender] === 'pacar-vip') { if (grupMode) { await balas('Di grup cuma ada stiker + gpt c ya!'); return } let isVipPacar = db.pilih[sender] === 'pacar-vip'; let idx = parseInt(text) - 1; if (!isNaN(idx) && idx >= 0 && idx < 10) { let tipe = LIST_PACAR[idx]; await balas(aktifinPacar(sender, tipe, roomId, isVipPacar)); return } }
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
      if (!masihAdaLimitSuara(sender, roomId, msg)) { await balas(grupMode ? `LIMIT STIKER BERSUARA GRUP LU HABIS! Hubungi bot secara pribadi ya!` : `LIMIT STIKER BERSUARA LU HABIS! Share bot ini terus ketik: udah share buat +2 limit!`); return }
      try {
        let { buffer, type } = await ambilMediaUntukStiker()
        cekLimitSuara(sender, roomId, msg)
        let isVid = type === 'video'
        await balas(isKoala(sender) ? `Lagi aku proses jadi stiker BERSUARA buat Princess ku 💘` : (isVid ? `Lagi gua proses jadi stiker BERSUARA...` : `Lagi gua proses jadi stiker...`))
        await kirimStikerKeUser(roomId, buffer)
        simpanStickerTerakhir(roomId, buffer)
        if (grupMode) await balas(`UDAH JADI!\nSisa limit stiker bersuara lu: ${sisaLimitSuara(sender, roomId, msg)}`)
        else if (isKoala(sender)) await balas(`UDAH JADI PRINCESS! 💘\nCantik banget kayak kamu!`)
        else if (vipUser) await balas(`UDAH JADI! (VIP UNLIMITED)`)
        else await balas(`UDAH JADI!\nSisa limit stiker bersuara lu: ${sisaLimitSuara(sender, roomId, msg)}\n.st + stiker biasa: BEBAS!`)
      } catch (e) { await balas('Kirim foto/video/stiker dulu, TERUS ketik: stiker. Error: ' + e.message) }
      return
    }
    let auData = db.au[sender]
    if (auData) {
      if (grupMode) return
      if (Date.now() > auData.expired) { delete db.au[sender]; saveDB(); await balas('Waktu AU kita udah abis 1 bulan nih.'); return }
      if (!auData.history) auData.history = []
      try {
        let coba = await balesNgobrol('au', auData.tipe, raw, auData.history, vipUser, isKoala(sender), sender)
        if (coba.jawaban) { auData.history.push({ user: raw, bot: coba.jawaban }); if (auData.history.length > 10) auData.history = auData.history.slice(-10); db.au[sender] = auData; saveDB(); await balas(coba.jawaban) }
        else await balas(pesanAiLemot(isKoala(sender)))
      } catch(e) { await balas(pesanAiLemot(isKoala(sender))) }
      return
    }
    let ngobrolData = db.pacar[sender] || db.ngobrol[sender]
    if (ngobrolData) {
      if (grupMode) return
      let data = ngobrolData
      if (Date.now() > data.expired) { delete db.ngobrol[sender]; delete db.pacar[sender]; saveDB(); await balas('Waktu ngobrol kita udah abis 1 bulan nih.'); return }
      if (!data.history) data.history = []
      try {
        let coba = await balesNgobrol(data.mode, data.tipe, raw, data.history, data.vip || vipUser, isKoala(sender), sender)
        if (coba.jawaban) { let jawaban = coba.jawaban; data.history.push({ user: raw, bot: jawaban }); if (data.history.length > 10) data.history = data.history.slice(-10); if (data.mode === 'pacar') { db.pacar[sender] = data } else { db.ngobrol[sender] = data }; saveDB(); await balas(jawaban) }
        else await balas(pesanAiLemot(isKoala(sender)))
      } catch(e) { await balas(pesanAiLemot(isKoala(sender))) }
      return
    }
  } catch (e) { console.log('ERROR HANDLER:', e) }
}
client.on('message', handlePesan)
