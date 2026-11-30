const { Client } = require('zaileys')
const fs = require('fs')

const SALURAN_ADMIN = 'https://whatsapp.com/channel/0029VbE7aoaA89Mn7jKEBR2V'

// === NOMER BEBAS NO LIMIT ===
const NO_LIMIT = [
  '6289699783880@s.whatsapp.net', // NOMER BOT SENDIRI
  '6285708024462@s.whatsapp.net', // 0857-0802-4462
  '6287805982868@s.whatsapp.net'  // 0878-0598-2868
]

let db = { sudahJoin: {}, saluran: {}, limit: {} }
if (fs.existsSync('db.json')) db = JSON.parse(fs.readFileSync('db.json'))
if (!db.sudahJoin) db.sudahJoin = {}
if (!db.saluran) db.saluran = {}
if (!db.limit) db.limit = {}
function saveDB() { fs.writeFileSync('db.json', JSON.stringify(db)) }
function jeda(ms) { return new Promise(r => setTimeout(r, ms)) }

// === CEK LIMIT HARIAN ===
function cekLimit(userId, jenis) {
  // KALO NOMER VIP / BOT SENDIRI, LANGSUNG LOLOS, GAK DIHITUNG!
  if (NO_LIMIT.includes(userId)) return true
  if (NO_LIMIT.includes(userId.replace('@s.whatsapp.net',''))) return true

  let hariIni = new Date().toDateString()
  if (!db.limit[userId] || db.limit[userId].tanggal !== hariIni) {
    db.limit[userId] = { tanggal: hariIni, pribadi: 0, saluranBuat: 0, saluranKirim: 0 }
  }
  let data = db.limit[userId]
  let batas = { pribadi: 20, saluranBuat: 5, saluranKirim: 10 }[jenis]
  if (data[jenis] >= batas) return false
  data[jenis]++
  saveDB()
  return true
}
function sisaLimit(userId, jenis) {
  if (NO_LIMIT.includes(userId)) return 'UNLIMITED ♾️'
  let batas = { pribadi: 20, saluranBuat: 5, saluranKirim: 10 }[jenis]
  let data = db.limit[userId]
  if (!data) return batas
  return batas - data[jenis]
}

const RULES = `🔥 BOT STIKER SAYANG 🔥\n\nWAJIB MASUK SALURAN ADMIN DULU:\n${SALURAN_ADMIN}\n\nAbis masuk, ketik: udah join\n\n=== LIMIT 24 JAM ===\n- Bikin stiker pribadi: 20x / hari\n- Bikin stiker buat saluran: 5x / hari\n- Kirim stiker jadi ke saluran: 10x / hari\n- VIP / Admin: UNLIMITED!\n\nKetik: cek limit buat cek sisa lu!\nKetik ss buat liat ini lagi!`

const client = new Client({
  authType: 'pairing',
  pairingNumber: '6289699783880',
  printQRInTerminal: true
})

client.on('message', async (msg) => {
  try {
    let roomId = msg.key.remoteJid
    let sender = msg.key.participant || roomId
    let raw = msg.message?.conversation || msg.message?.extendedTextMessage?.text || msg.message?.imageMessage?.caption || msg.message?.videoMessage?.caption || ''
    let text = raw.trim().toLowerCase()

    await client.sendPresenceUpdate('composing', roomId)
    await jeda(1500 + Math.random() * 2000)

    if (text === 'ss') { await msg.reply(RULES); return }

    if (text === 'cek limit') {
      await msg.reply(`📊 SISA LIMIT LU HARI INI:\n\n- Pribadi: ${sisaLimit(sender, 'pribadi')} / 20\n- Buat saluran: ${sisaLimit(sender, 'saluranBuat')} / 5\n- Kirim jadi ke saluran: ${sisaLimit(sender, 'saluranKirim')} / 10\n\nReset jam 00:00 tiap hari!`)
      return
    }

    if (text === 'udah join') {
      db.sudahJoin[roomId] = true
      saveDB()
      await msg.reply('MAKASIH UDAH JOIN SAYANG! 😍\nLimit lu: Pribadi 20, Saluran Buat 5, Saluran Kirim 10 per hari! VIP UNLIMITED!')
      return
    }

    if (text.startsWith('set saluran')) {
      await msg.reply('DITERIMA SAYANG! Lagi gua cari JID nya, tunggu ya...')
      let input = raw.split(' ').pop().trim()
      let kode = input.split('/').pop().trim()
      try {
        const cari = client.newsletter.metadata('invite:' + kode)
        const timeout = new Promise((_, rej) => setTimeout(() => rej(new Error('TIMEOUT')), 8000))
        const meta = await Promise.race([cari, timeout])
        db.saluran[roomId] = meta.id
        saveDB()
        await msg.reply('SALURAN KE-SAVE! ✅\nJID nya: ' + meta.id)
      } catch (e) { await msg.reply('GAGAL CARI JID! Error: ' + e.message) }
      return
    }

    if (text === 'stiker' || text === 'stiker post') {
      let mauPost = text === 'stiker post'
      let isSticker = !!msg.message?.stickerMessage
      let isImage = !!msg.message?.imageMessage
      let isVideo = !!msg.message?.videoMessage
      let quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage
      let isQuotedSticker = !!quoted?.stickerMessage

      if (!mauPost) {
        if (!cekLimit(sender, 'pribadi')) { await msg.reply('❌ LIMIT PRIBADI LU HABIS SAYANG! 20x udah kepake! Besok lagi ya, reset jam 00:00!'); return }
        if (!isImage && !isVideo) { await msg.reply('Kirim foto/video + caption stiker aja sayang!'); return }
        await msg.reply(`Lagi gua proses jadi stiker ya sayang... Sisa pribadi lu: ${sisaLimit(sender, 'pribadi')}`)
        return
      }

      if (isSticker || isQuotedSticker) {
        if (!cekLimit(sender, 'saluranKirim')) { await msg.reply('❌ LIMIT KIRIM STIKER JADI HABIS! 10x udah kepake! Besok lagi ya!'); return }
        let target = db.saluran[roomId]
        if (!target) { await msg.reply('Belum set saluran! Ketik: set saluran <link> dulu!'); return }
        try {
          let buffer = await client.downloadMedia(msg)
          await client.sendMessage(target, { sticker: buffer })
          await
