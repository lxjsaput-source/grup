const { Client } = require('zaileys')
const fs = require('fs')

const SALURAN_ADMIN = 'https://whatsapp.com/channel/0029VbE7aoaA89Mn7jKEBR2V'

const NO_LIMIT = [
  '6289699783880@s.whatsapp.net',
  '6285708024462@s.whatsapp.net',
  '6287805982868@s.whatsapp.net'
]

let db = { sudahJoin: {}, saluran: {}, limit: {}, pacar: {}, ssUsers: {}, reminderTerkirim: {} }
if (fs.existsSync('db.json')) db = JSON.parse(fs.readFileSync('db.json'))
if (!db.sudahJoin) db.sudahJoin = {}
if (!db.saluran) db.saluran = {}
if (!db.limit) db.limit = {}
if (!db.pacar) db.pacar = {}
if (!db.ssUsers) db.ssUsers = {}
if (!db.reminderTerkirim) db.reminderTerkirim = {}
function saveDB() { fs.writeFileSync('db.json', JSON.stringify(db)) }
function jeda(ms) { return new Promise(r => setTimeout(r, ms)) }
function isGrup(roomId) { return roomId.endsWith('@g.us') }

function cekLimit(userId, jenis, roomId) {
  if (NO_LIMIT.includes(userId)) return true
  if (isGrup(roomId)) jenis = 'grup'
  let hariIni = new Date().toDateString()
  if (!db.limit[userId] || db.limit[userId].tanggal !== hariIni) {
    db.limit[userId] = { tanggal: hariIni, pribadi: 0, saluranBuat: 0, saluranKirim: 0, grup: 0 }
  }
  let data = db.limit[userId]
  let batas = { pribadi: 20, saluranBuat: 5, saluranKirim: 10, grup: 10 }[jenis]
  if (data[jenis] >= batas) return false
  data[jenis]++
  saveDB()
  return true
}
function sisaLimit(userId, jenis, roomId) {
  if (NO_LIMIT.includes(userId)) return 'UNLIMITED ♾️'
  if (isGrup(roomId)) jenis = 'grup'
  let batas = { pribadi: 20, saluranBuat: 5, saluranKirim: 10, grup: 10 }[jenis]
  let data = db.limit[userId]
  if (!data) return batas
  return batas - data[jenis]
}

const RULES = `🔥 BOT STIKER MILIK TIKTOK @x_aja__ 🔥

WAJIB JOIN SALURAN ADMIN DULU:
https://whatsapp.com/channel/0029VbE7aoaA89Mn7jKEBR2V

Abis join, ketik:
udah join

=== CARA PAKE STIKER ===
1. Kirim foto/video + caption: stiker
2. Mau ke-post ke SALURAN LU: set saluran <link> terus kirim foto + caption: stiker post
3. Punya stiker jadi? Kirim stiker + caption: stiker post

=== LIMIT 24 JAM ===
- Pribadi: 20x / hari
- Buat saluran: 5x / hari
- Kirim stiker jadi: 10x / hari
- DI GRUP: 10x / hari
- VIP: UNLIMITED!

=== BOT JADI PACAR ===
Ketik: bot jadi pacar
Pilih cowok / cewek, terus pilih tipe nya!
Aktif 1 BULAN, bisa chat terus kayak manusia!

Ketik: cek limit buat cek sisa lu!
Ketik: ss buat liat ini lagi!
Ketik: putus buat berhenti jadi pacar!`

const MENU_PACAR = `💘 BOT JADI PACAR - @x_aja__ 💘

Mau pacar yang kayak gimana? Pilih dulu:

=== COWOK ===
1. pacar cowok cuek
2. pacar cowok dewasa
3. pacar cowok manja
4. pacar cowok cool
5. pacar cowok toxic

=== CEWEK ===
6. pacar cewek cuek
7. pacar cewek dewasa
8. pacar cewek manja
9. pacar cewek cool
10. pacar cewek toxic

Aktif 1 BULAN! Bisa chat terus!
Ketik: putus buat udahan!`

const PERSONA = {
  'cowok cuek': { contoh: ['hmm', 'oh', 'yaudah'] },
  'cowok dewasa': { contoh: ['udah makan belum?', 'jangan begadang ya'] },
  'cowok manja': { contoh: ['kangen tau', 'temenin gua dong'] },
  'cowok cool': { contoh: ['santai aja', 'lu keren kok'] },
  'cowok toxic': { contoh: ['chat sama siapa lu?', 'kok lama balesnya'] },
  'cewek cuek': { contoh: ['hm', 'oh iya'] },
  'cewek dewasa': { contoh: ['capek ya hari ini?', 'sini cerita'] },
  'cewek manja': { contoh: ['kangen ayang', 'peluk dong'] },
  'cewek cool': { contoh: ['gila sih lu', 'gas nongkrong'] },
  'cewek toxic': { contoh: ['lu dimana? sama siapa?', 'kok centang dua doang'] },
}

function balesPacar(tipe, text) {
  let p = PERSONA[tipe]
  if (!p) return 'Hmm?'
  let t = text.toLowerCase()
  if (t.includes('lagi apa')) {
    let opsi = {
      'cowok cuek': ['lagi rebahan doang', 'lagi main hp, kenapa?'],
      'cowok dewasa': ['lagi kerja, tapi sempetin bales lu kok', 'lagi istirahat bentar'],
      'cowok manja': ['lagi kangenin lu tau', 'lagi nungguin chat dari lu'],
      'cowok cool': ['lagi chill aja', 'lagi dengerin lagu'],
      'cowok toxic': ['lagi ngecek lu online apa engga', 'lagi nungguin lu bales dari tadi'],
      'cewek cuek': ['lagi scroll tiktok', 'lagi rebahan'],
      'cewek dewasa': ['lagi beres-beres, tapi kangen lu', 'lagi kerja, lu gimana?'],
      'cewek manja': ['lagi kangen ayang banget', 'lagi nungguin lu chat'],
      'cewek cool': ['lagi nongkrong sama temen', 'lagi dengerin musik'],
      'cewek toxic': ['lagi stalking lu', 'lagi nungguin lu, kok lama sih'],
    }
    let arr = opsi[tipe] || ['lagi santai']
    return arr[Math.floor(Math.random() * arr.length)]
  }
  if (t.includes('kangen')) return 'gua juga kangen lu tau'
  if (t.includes('makan')) return 'Udah makan belum lu? Jangan sampe telat makan'
  if (t.includes('tidur') || t.includes('ngantuk')) return 'Ya udah tidur gih, besok cerita lagi ya'
  if (t.includes('capek') || t.includes('sedih') || t.includes('galau')) return 'Sini cerita ke gua. Gua dengerin kok, lu gak sendirian'
  if (t.includes('halo') || t.includes('hai') || t.includes('hi')) return 'Hai juga, akhirnya chat gua juga. Kangen ya?'
  if (t.includes('sayang') || t.includes('cinta') || t.includes('love')) return 'Iya gua di sini kok, gak bakal kemana-mana'
  return 'Haha iya, terus gimana? Cerita lagi dong'
}

const client = new Client({
  authType: 'pairing',
  pairingNumber: '6289699783880',
  printQRInTerminal: true
})

// === AUTO CHAT JAM 6, 12, 18 ===
function mulaiAutoChat() {
  setInterval(async () => {
    try {
      let now = new Date()
      // WIB = UTC+7, server biasanya UTC, jadi +7
      let jamWIB = (now.getUTCHours() + 7) % 24
      let menit = now.getUTCMinutes()
      let tanggal = now.toDateString()

      // CUMA JALAN PAS JAM 6, 12, 18 TEPAT MENIT 0-1
      if (![6, 12, 18].includes(jamWIB)) return
      if (menit > 1) return

      let kunci = tanggal + '-' + jamWIB
      if (db.reminderTerkirim[kunci]) return // UDAH KE-KIRIM JAM INI, JANGAN KIRIM 2X
      db.reminderTerkirim[kunci] = true
      saveDB()

      let sapaan = jamWIB === 6 ? 'Selamat pagi' : jamWIB === 12 ? 'Selamat siang' : 'Selamat malem'
      let users = Object.keys(db.ssUsers)
      console.log(`[AUTO CHAT] Kirim ke ${users.length} orang, jam ${jamWIB} WIB`)

      for (let roomId of users) {
        try {
          await client.sendMessage(roomId, { text: `${sapaan}! 🔥\n\nGua BOT STIKER MILIK TIKTOK @x_aja__ nih!\n\nMasih mau lanjut pake bot gak?\n\nKetik:\n- ss = buat liat rules lagi\n- stiker = buat bikin stiker\n- bot jadi pacar = buat cari pacar virtual\n\nKalo masih mau pake, chat aja gua, gua masih di sini kok!` })
          await jeda(2000)
        } catch (e) { console.log('Gagal kirim ke ' + roomId, e.message) }
      }
    } catch (e) { console.log(e) }
  }, 60 * 1000) // CEK TIAP 1 MENIT
}

client.on('message', async (msg) => {
  try {
    let roomId = msg.key.remoteJid
    let sender = msg.key.participant || roomId
    let raw = msg.message?.conversation || msg.message?.extendedTextMessage?.text || msg.message?.imageMessage?.caption || msg.message?.videoMessage?.caption || ''
    let text = raw.trim().toLowerCase()

    await client.sendPresenceUpdate('composing', roomId)
    await jeda(1000 + Math.random() * 1500)

    // === KALO KETIK SS, LANGSUNG MASUK LIST AUTO CHAT ===
    if (text === 'ss') {
      // SIMPAN, BIAR NANTI DI-CHAT OTOMATIS JAM 6,12,18
      // CUMA YANG CHAT PRIBADI AJA, BUKAN GRUP!
      if (!isGrup(roomId)) {
        db.ssUsers[roomId] = true
        saveDB()
      }
      await msg.reply(RULES)
      return
    }

    if (text === 'cek limit') {
      if (isGrup(roomId)) await msg.reply(`📊 SISA LIMIT LU DI GRUP:\n- Grup: ${sisaLimit(sender, 'grup', roomId)} / 10`)
      else await msg.reply(`📊 SISA LIMIT LU:\n- Pribadi: ${sisaLimit(sender, 'pribadi', roomId)} / 20\n- Buat saluran: ${sisaLimit(sender, 'saluranBuat', roomId)} / 5\n- Kirim jadi: ${sisaLimit(sender, 'saluranKirim', roomId)} / 10`)
      return
    }

    if (text === 'udah join') {
      db.sudahJoin[roomId] = true; saveDB()
      await msg.reply('THANKS UDAH JOIN! 🔥\nLimit lu: Pribadi 20, Saluran Buat 5, Kirim 10, Grup 10. VIP UNLIMITED!')
      return
    }

    if (text.startsWith('set saluran')) {
      await msg.reply('OK DITERIMA! Lagi gua cari JID nya, tunggu bentar...')
      let input = raw.split(' ').pop().trim()
      let kode = input.split('/').pop().trim()
      try {
        const cari = client.newsletter.metadata('invite:' + kode)
        const timeout = new Promise((_, rej) => setTimeout(() => rej(new Error('TIMEOUT')), 8000))
        const meta = await Promise.race([cari, timeout])
        db.saluran[roomId] = meta.id; saveDB()
        await msg.reply('SALURAN KE-SAVE! ✅\nJID nya: ' + meta.id)
      } catch (e) { await msg.reply('GAGAL CARI JID! Error: ' + e.message) }
      return
    }

    if (text === 'bot jadi pacar') { await msg.reply(MENU_PACAR); return }

    if (text.startsWith('pacar ')) {
      let tipe = text.replace('pacar ', '').trim()
      if (!PERSONA[tipe]) { await msg.reply('Tipe nya gak ada bro! Ketik: bot jadi pacar buat liat menu!'); return }
      let expired = Date.now() + 30 * 24 * 60 * 60 * 1000
      db.pacar[sender] = { tipe, mulai: Date.now(), expired, roomId }
      saveDB()
      await msg.reply(`OK DEAL! 🔥\nSekarang gua jadi pacar lu: ${tipe.toUpperCase()}!\nAktif sampe 1 bulan ke depan!\n\nCoba chat gua: lagi apa?\nKetik: putus buat udahan!`)
      return
    }

    if (text === 'putus') {
      if (db.pacar[sender]) { delete db.pacar[sender]; saveDB(); await msg.reply('Oke kita putus. Makasih ya udah nemenin gua. Kalo kangen, ketik bot jadi pacar lagi aja.'); }
      else await msg.reply('Kita kan belum jadian, mau putus gimana? Ketik: bot jadi pacar dulu!')
      return
    }

    if (text === 'stop' || text === 'berhenti') {
      if (db.ssUsers[roomId]) { delete db.ssUsers[roomId]; saveDB(); await msg.reply('Oke gua berhenti nge-chat otomatis ya. Kalo mau di-chat lagi, ketik ss lagi!'); }
      else await msg.reply('Lu belum masuk list auto chat kok.')
      return
    }

    if (db.pacar[sender]) {
      let data = db.pacar[sender]
      if (Date.now() > data.expired) {
        delete db.pacar[sender]; saveDB()
        await msg.reply('Waktu pacaran kita udah abis 1 bulan nih. Kalo mau lanjut, ketik: bot jadi pacar lagi ya!')
        return
      }
      if (text !== 'stiker' && text !== 'stiker post' && !text.startsWith('set saluran') && text !== 'ss' && text !== 'cek limit') {
        await client.sendPresenceUpdate('composing', roomId)
        await jeda(1500 + Math.random() * 2500)
        await msg.reply(balesPacar(data.tipe, raw))
        return
      }
    }

    if (text === 'stiker post' || text === 'kirim stiker' || text === 'post stiker') {
      let isSticker = !!msg.message?.stickerMessage
      let quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage
      let isQuotedSticker = !!quoted?.stickerMessage
      if (!isSticker && !isQuotedSticker) { await msg.reply('Kirim stiker jadi + caption stiker post ya! Atau reply stiker + ketik stiker post!'); return }
      let jenisLimit = isGrup(roomId) ? 'grup' : 'saluranKirim'
      if (!cekLimit(sender, jenisLimit, roomId)) { await msg.reply('❌ LIMIT LU HABIS! Besok lagi ya, reset jam 00:00!'); return }
      let target = db.saluran[roomId]
      if (!target) { await msg.reply('Belum set saluran! Ketik: set saluran <link> dulu!'); return }
      try {
        let buffer = isSticker ? await client.downloadMedia(msg) : await client.downloadMedia({ ...msg, message: quoted })
        await client.sendMessage(target, { sticker: buffer })
        await msg.reply(`STIKER LU UDAH KE-POST KE SALURAN! 🔥 Sisa: ${sisaLimit(sender, jenisLimit, roomId)}`)
      } catch (e) { await msg.reply('Gagal post: ' + e.message) }
      return
    }

    if (text === 'stiker' || text === 'stiker post') {
      let mauPost = text === 'stiker post'
      let isImage = !!msg.message?.imageMessage
      let isVideo = !!msg.message?.videoMessage
      if (!mauPost) {
        let jenis = isGrup(roomId) ? 'grup' : 'pribadi'
        if (!cekLimit(sender, jenis, roomId)) { await msg.reply('❌ LIMIT LU HABIS! Besok lagi ya!'); return }
        if (!isImage && !isVideo) { await msg.reply('Kirim foto/video + caption stiker aja!'); return }
        try {
          await msg.reply(`Lagi gua proses jadi stiker... Sisa: ${sisaLimit(sender, jenis, roomId)}`)
          let buffer = await client.downloadMedia(msg)
          await client.sendMessage(roomId, { sticker: buffer })
        } catch (e) { await msg.reply('Gagal: ' + e.message) }
        return
      }
      if (mauPost) {
        let jenis = isGrup(roomId) ? 'grup' : 'saluranBuat'
        if (!cekLimit(sender, jenis, roomId)) { await msg.reply('❌ LIMIT LU HABIS! Besok lagi ya!'); return }
        if (!isImage && !isVideo) { await msg.reply('Kirim foto/video + caption stiker post aja!'); return }
        let target = db.saluran[roomId]
        if (!target) { await msg.reply('Belum set saluran! Ketik: set saluran <link> dulu!'); return }
        try {
          await msg.reply(`Lagi gua proses + post... Sisa: ${sisaLimit(sender, jenis, roomId)}`)
          let buffer = await client.downloadMedia(msg)
          await client.sendMessage(roomId, { sticker: buffer })
          await client.sendMessage(target, { sticker: buffer })
          await msg.reply('UDAH JADI + UDAH KE-POST KE SALURAN LU! 🔥')
        } catch (e) { await msg.reply('Gagal: ' + e.message) }
        return
      }
    }

  } catch (e) { console.log(e) }
})

client.connect()
mulaiAutoChat()
