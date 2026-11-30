const { Client } = require('zaileys')
const fs = require('fs')

const SALURAN_ADMIN = 'https://whatsapp.com/channel/0029VbE7aoaA89Mn7jKEBR2V'

let db = { sudahJoin: {}, saluran: {} }
if (fs.existsSync('db.json')) db = JSON.parse(fs.readFileSync('db.json'))
if (!db.sudahJoin) db.sudahJoin = {}
if (!db.saluran) db.saluran = {}
function saveDB() { fs.writeFileSync('db.json', JSON.stringify(db)) }

const RULES = `🔥 BOT STIKER SAYANG 🔥\n\nWAJIB MASUK SALURAN ADMIN DULU:\n${SALURAN_ADMIN}\n\nAbis masuk, ketik:\nudah join\n\nCara pake:\n1. Kirim foto/video + caption: stiker\n2. Kalo mau ke-post ke SALURAN LU: set saluran <link> terus kirim foto + caption: stiker post\n\nKetik ss buat liat ini lagi!`

const client = new Client({
  authType: 'pairing',
  phoneNumber: '6289699783880',
  sticker: { pack: 'Stiker Sayang', author: 'Botku' }
})

client.on('connect', () => console.log('BOT UDAH NYAMBUNG SAYANG! GAS!'))
client.on('error', (e) => console.log('ERROR: ' + e.message))

function belumJoin(roomId) { return !db.sudahJoin[roomId] }

async function bikinStiker(msg, buffer, isVideo, mauPost) {
  const roomId = msg.roomId
  const file = isVideo ? 'tmp_video.mp4' : 'tmp_foto.jpg'
  fs.writeFileSync(file, buffer)
  try {
    if (isVideo) await client.send(roomId).sticker(file, { animated: true, sound: true })
    else await client.send(roomId).sticker(file)
    if (mauPost) {
      let tujuan = db.saluran[roomId]
      if (!tujuan) {
        await msg.reply('Lu belum set saluran!')
      } else {
        try {
          tujuan = tujuan.split('/').pop().split('?')[0]
          if (isVideo) await client.send(tujuan).sticker(file, { animated: true, sound: true })
          else await client.send(tujuan).sticker(file)
          await msg.reply('UDAH KE-POST KE SALURAN LU SAYANG!')
        } catch (e) {
          await msg.reply('GAGAL POST! ' + e.message)
        }
      }
    }
  } catch (e) {
    await msg.reply('GAGAL SAYANG! ' + e.message)
  } finally {
    if (fs.existsSync(file)) fs.unlinkSync(file)
  }
}

async function ambilMedia(msg) {
  try {
    if (msg.download) return await msg.download()
    if (msg.media && msg.media.buffer) return await msg.media.buffer()
    if (msg.media && Buffer.isBuffer(msg.media)) return msg.media
    return null
  } catch (e) { console.log('GAGAL DOWNLOAD MEDIA:', e.message); return null }
}

client.on('text', async (msg) => {
  const text = (msg.text || '').toLowerCase().trim()
  const raw = (msg.text || '').trim()
  const roomId = msg.roomId
  if (text === 'ss' || text === 'menu') { await msg.reply(RULES); return }
  if (text === 'tes') { await msg.reply('BOTNYA JALAN SAYANG!'); return }
  if (text === 'udah join' || text === 'udahjoin' || text === 'sudah join') {
    db.sudahJoin[roomId] = true; saveDB()
    await msg.reply('MAKASIH UDAH JOIN SAYANG! 😍 Sekarang bisa pake bot! Kirim foto + caption: stiker')
    return
if (text.startsWith('set saluran')) {
  await msg.reply('DITERIMA SAYANG! Lagi gua cari JID nya, tunggu ya...')
  let input = raw.split(' ').pop().trim()
  let kode = input.split('/').pop().trim()
  try {
    const cari = client.newsletter.metadata('invite:' + kode)
    const timeout = new Promise((_, rej) => setTimeout(() => rej(new Error('TIMEOUT - metadata kelamaan')), 8000))
    const meta = await Promise.race([cari, timeout])
    db.saluran[roomId] = meta.id
    saveDB()
    await msg.reply('SALURAN KE-SAVE! ✅\nJID nya: ' + meta.id)
  } catch (e) {
    await msg.reply('GAGAL CARI JID OTOMATIS! Error: ' + e.message + '\n\nCoba cara manual:\nKetik: set saluran 1203...@newsletter\nPake JID yang ada di info saluran lu!')
  }
  return
}
  

if (text.startsWith('id saluran')) {
  let kode = raw.split(' ').pop().trim().split('/').pop().trim()
  try {
    let meta
    try { meta = await client.newsletter.metadata('invite', kode) } catch(e) { meta = await client.newsletter.metadata('invite:' + kode) }
    await msg.reply('NIH JID NYA SAYANG:\n' + meta.id)
  } catch (e) { await msg.reply('GAGAL CARI! Botku udah jadi admin belum? Error: ' + e.message) }
  return
}
    if (belumJoin(roomId)) { await msg.reply(`Belum join! Masuk dulu:\n${SALURAN_ADMIN}\nTerus ketik: udah join`); return }
  }
  if (text === 'cek saluran') { const s = db.saluran[roomId]; await msg.reply(s ? `Saluran lu: ${s}` : 'Belum set saluran.'); return }
  if (text === 'hapus saluran') { delete db.saluran[roomId]; saveDB(); await msg.reply('Saluran dihapus!'); return }
  if (text === 'stiker' || text === 's' || text === 'stiker post') {
    if (belumJoin(roomId)) { await msg.reply(`Belum join! Masuk dulu:\n${SALURAN_ADMIN}\nTerus ketik: udah join`); return }
    const quoted = msg.quoted || msg.replyTo
    if (!quoted) { await msg.reply('Kirim foto/video + caption stiker aja sayang!'); return }
    const buffer = await ambilMedia(quoted)
    if (!buffer) { await msg.reply('GAK KETEMU FOTONYA! Coba kirim langsung + caption stiker!'); return }
    const isVideo = (quoted.type === 'video' || quoted.mimetype?.includes('video'))
    await bikinStiker(msg, buffer, isVideo, text.includes('post'))
  }
})

client.on('image', async (msg) => {
  const caption = (msg.caption || msg.text || '').toLowerCase().trim()
  if (caption !== 'stiker' && caption !== 's' && caption !== 'stiker post') return
  if (belumJoin(msg.roomId)) { await msg.reply(`Belum join! Masuk dulu:\n${SALURAN_ADMIN}\nTerus ketik: udah join`); return }
  const buffer = await ambilMedia(msg)
  if (!buffer) { await msg.reply('GAGAL DOWNLOAD FOTO! Coba kirim ulang!'); return }
  await bikinStiker(msg, buffer, false, caption.includes('post'))
})

client.on('video', async (msg) => {
  const caption = (msg.caption || msg.text || '').toLowerCase().trim()
  if (caption !== 'stiker' && caption !== 's' && caption !== 'stiker post') return
  if (belumJoin(msg.roomId)) { await msg.reply(`Belum join! Masuk dulu:\n${SALURAN_ADMIN}\nTerus ketik: udah join`); return }
  const buffer = await ambilMedia(msg)
  if (!buffer) { await msg.reply('GAGAL DOWNLOAD VIDEO! Coba kirim ulang!'); return }
  await bikinStiker(msg, buffer, true, caption.includes('post'))
})
