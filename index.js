const { Client } = require('zaileys'); const fs = require('fs')
const BOT_NUMBER='6289699783880', ALEX='6285708024462@s.whatsapp.net', KOALA='6287805982868@s.whatsapp.net', OWNER=[ALEX, KOALA], DONASI_DANA='085708024462'
const SALURAN_PROMO='https://whatsapp.com/channel/0029Vb8oy0A4Y9lmYYGSqG3Q'
const TEKS_PROMO=''
const PACK_NAME='BOT 6289699783880', AUTHOR_NAME='BOT 6289699783880 - @x_aja__'
const HARGA_VIP={'1b':{label:'1 BULAN',harga:10000,hari:30},'3b':{label:'3 BULAN',harga:20000,hari:90},'1t':{label:'1 TAHUN',harga:50000,hari:365}}
let db={limitSuara:{},share:{},sudahJoin:{},grupAktif:{},vip:{},kodeVip:{}}
if(fs.existsSync('db.json')){try{let d=JSON.parse(fs.readFileSync('db.json')); if(d&&typeof d==='object') db=Object.assign(db,d)}catch(e){}}
for(let k of Object.keys(db)) if(!db[k]||typeof db[k]!=='object') db[k]={}
function saveDB(){try{fs.writeFileSync('db.json',JSON.stringify(db))}catch(e){}}
function isGrup(r,m){r=String(r||''); return !!(m&&m.isGroup||r.endsWith('@g.us'))}
function hariIni(){return new Date().toDateString()}
function isKoala(s){s=String(s||''); return s===KOALA||s.includes('6287805982868')}
function isAlex(s){s=String(s||''); return s===ALEX||s.includes('6285708024462')}
function isOwner(u){u=String(u||''); return OWNER.includes(u)||isKoala(u)||isAlex(u)}
function cekVip(j){j=String(j||''); let v=db.vip[j]; if(!v) return null; if(!v.expired) return v; if(Date.now()>v.expired){delete db.vip[j]; saveDB(); return null} return v}
function sisaHariVip(j){let v=cekVip(j); if(!v) return 0; if(!v.expired) return 999; return Math.ceil((v.expired-Date.now())/86400000)}
function isVIP(u){if(isKoala(u)||isAlex(u)) return true; return !!cekVip(u)}
function buatKodeVip(p){return 'VIP-'+p.toUpperCase()+'-'+Math.random().toString(36).slice(2,6).toUpperCase()}
function tipeUser(s){if(isKoala(s)) return 'koala'; if(isAlex(s)) return 'alex'; if(isOwner(s)) return 'owner'; if(isVIP(s)) return 'vip'; return 'biasa'}
function notifSS(s){let t=tipeUser(s); if(t==='koala') return 'HALO PRINCESS KOALA! Bot udah siap! Ketik: stiker / .st'; if(t==='alex') return 'HALO BOS MAS ALEX! Semua fitur kebuka! Ketik: .owner'; if(t==='vip') return 'HALO VIP! Limit UNLIMITED! Ketik: .cekvip'; return 'HALO! BOT STIKER @x_aja__\nKirim foto / video -> ketik: stiker\n.st ha pasa -> stiker teks\nLimit stiker bersuara: 10x/hari (pribadi) / 20x (grup)\nKetik: udah share -> +2 limit\nMau UNLIMITED? Ketik: vip'}
const RULES='HALO! BOT STIKER @x_aja__\n\nSTIKER:\n- Kirim foto / video -> stiker\n- .st ha pasa -> stiker teks\n\nLIMIT:\n- Pribadi: 10x/hari\n- Grup: 20x/orang/hari\n- .st + stiker biasa: BEBAS\n- Ketik: udah share -> +2 limit\n\nGRUP:\n1. Tambahin bot ke grup '+BOT_NUMBER+'\n2. Jadikan bot ADMIN\n3. Di grup ketik: ss\n\nVIP: 1b=10k / 3b=20k / 1t=50k\nKetik: vip buat cara beli\nSaluran: '+SALURAN_PROMO+'\nDANA: '+DONASI_DANA+'\nKetik: ss / cek'
const RULES_GRUP='BOT DI GRUP UDAH NYALA!\n\nCARA PAKE:\n- Kirim FOTO -> ketik: stiker\n- Kirim VIDEO -> ketik: stiker\n- .st ha pasa\n\nLIMIT GRUP: 20x per orang / hari, .st BEBAS\nKetik: cek buat liat sisa\nMau UNLIMITED? Ketik: vip (di pribadi)\nSaluran: '+SALURAN_PROMO
const MENU_VIP='VIP - TANPA LIMIT!\n\nBEBAS:\n- Stiker bersuara 10x/hari, Grup 20x, Share +2\n- .st BEBAS\n\nVIP - UNLIMITED + PRIORITAS:\n- Stiker bersuara UNLIMITED\n- 1 BULAN (1b) = 10k\n- 3 BULAN (3b) = 20k\n- 1 TAHUN (1t) = 50k\n\nCARA BELI:\n1. Transfer ke DANA: '+DONASI_DANA+'\n2. Chat owner, bilang mau VIP 1b / 3b / 1t\n3. Owner kasih kode VIP\n4. Lu ketik: .vip KODE-LU\nContoh: .vip VIP-1B-A8K2'
const OWNER_HELP='BUKU OWNER\n\nSTIKER: Kirim foto/video -> stiker, .st ha pasa\nGRUP: ss -> nyalain bot di grup\nVIP: .buatvip 628xxx 1b, .listvip, .cekvip, tambah vip 628xxx / hapus vip 628xxx\nCEK: cek, .cekvip, .listvip, .cekall, .owner\nDANA: '+DONASI_DANA
function cekLimitSuara(u,r,m){if(isAlex(u)||isKoala(u)||isVIP(u)) return true; if(!db.limitSuara[u]||db.limitSuara[u].tanggal!==hariIni()) db.limitSuara[u]={tanggal:hariIni(),pribadi:0,grup:0,bonus:0}; let d=db.limitSuara[u],j=isGrup(r,m)?'grup':'pribadi',b=j==='grup'?20:10; if(d[j]>=b+(d.bonus||0)) return false; d[j]++; saveDB(); return true}
function masihAdaLimitSuara(u,r,m){if(isAlex(u)||isKoala(u)||isVIP(u)) return true; let d=db.limitSuara[u],j=isGrup(r,m)?'grup':'pribadi',b=j==='grup'?20:10; if(!d||d.tanggal!==hariIni()) return true; return (d[j]||0)<b+(d.bonus||0)}
function sisaLimitSuara(u,r,m){if(isAlex(u)||isKoala(u)) return 'UNLIMITED'; if(isVIP(u)) return 'UNLIMITED (VIP)'; let d=db.limitSuara[u],j=isGrup(r,m)?'grup':'pribadi',b=j==='grup'?20:10; if(!d||d.tanggal!==hariIni()) return b; return (b+(d.bonus||0))-(d[j]||0)}
function isVideoBuffer(b){if(!b||b.length<12) return false; let s=b.subarray(0,2000).toString('latin1'); return s.includes('ftyp')||s.includes('moov')}
function isWebpBuffer(b){if(!b||b.length<12) return false; return b[0]===0x52&&b[1]===0x49&&b[2]===0x46&&b[3]===0x46}
function bersihinBuatMemegen(t){return t.replace(/🤣|😂/g,'wkwk').replace(/😭/g,'nangis').replace(/🫩/g,'mata').replace(/😅/g,'hehe').replace(/😊|🙂/g,'senyum').replace(/😢|😥/g,'sedih').replace(/[^\p{L}\p{N} _\-\|]/gu,'').trim()}
async function buatStikerTeks(teks){let t=teks.slice(0,60).trim(); if(!t) throw new Error('Teks kosong'); let atas=t,bawah=''; if(t.includes('|')){let p=t.split('|'); atas=p[0].trim(); bawah=(p[1]||'').trim()} else {let s=t.indexOf(' '); if(s!==-1){atas=t.slice(0,s).trim(); bawah=t.slice(s+1).trim()}}; let a=encodeURIComponent((bersihinBuatMemegen(atas)||'HA').replace(/ /g,'_')), b=encodeURIComponent((bersihinBuatMemegen(bawah)||'PA').replace(/ /g,'_')); let r=await fetch('https://api.memegen.link/images/custom/'+a+'/'+b+'.png?background=transparent&font=impact'); if(r.ok){let buf=Buffer.from(await r.arrayBuffer()); if(buf.length>5000) return buf} throw new Error('Gagal bikin stiker teks, coba lagi')}
const client=new Client({authType:'pairing',phoneNumber:'6289699783880',sessionId:'lxha2011'})
client.on('pairing-code',(c)=>{console.log('=== KODE PAIRING LU: '+c+' ===')})
client.on('connect',(me)=>{console.log('=== BOT CONNECTED! === '+JSON.stringify(me||''))})
client.on('disconnect',(r)=>{console.log('=== BOT DISCONNECT: '+r+' ===')})
client.on('error',(e)=>{console.log('=== BOT ERROR: '+(e&&e.message||e)+' ===')})
console.log('=== BOT MULAI JALAN, TUNGGU KODE PAIRING... ===')
let lastMsgMap=new Map()
function isDobel(m,t){if(t==='ss') return false; let k=(m.roomId||m.chatId)+'|'+t+'|'+Math.floor(Date.now()/3000); if(lastMsgMap.has(k)) return true; lastMsgMap.set(k,Date.now()); return false}
let lastMediaCache=new Map(), lastStickerCache=new Map()
function simpanMediaTerakhir(r,b,t){lastMediaCache.set(r,{buffer:b,type:t,time:Date.now()})}
function simpanStickerTerakhir(r,b){lastStickerCache.set(r,{buffer:b,type:'sticker',time:Date.now()})}
function ambilMediaTerakhir(r){let d=lastMediaCache.get(r); if(!d) return null; if(Date.now()-d.time>600000){lastMediaCache.delete(r); return null} return d}
function ambilStickerTerakhir(r){let d=lastStickerCache.get(r); if(!d) return null; if(Date.now()-d.time>600000){lastStickerCache.delete(r); return null} return d}
async function downloadMediaRobust(o,label){let e=[]; try{if(o&&o.media&&typeof o.media.buffer==='function'){let b=await o.media.buffer(); if(Buffer.isBuffer(b)&&b.length>100) return b}}catch(err){e.push(err.message)}; try{if(typeof o.download==='function'){let b=await o.download(); if(Buffer.isBuffer(b)&&b.length>100) return b}}catch(err){e.push(err.message)}; throw new Error(label+' gagal download. '+e.join(' | '))}
async function handlePesan(msg){
try{
if(Array.isArray(msg)) msg=msg[0]; if(!msg||typeof msg!=='object') return
let roomId=String(msg.roomId||msg.chatId||(msg.key&&msg.key.remoteJid)||msg.remoteJid||'')
let sender=String(msg.senderId||msg.sender||(msg.key&&msg.key.participant)||roomId||'')
let raw=msg.text||msg.body||msg.caption||''; if(typeof raw!=='string') raw=String(raw||'')
let text=raw.trim().toLowerCase(); if(isDobel(msg,text)) return; if(!roomId) return; if(roomId==='status@broadcast') return; if(msg.isFromMe||(msg.key&&msg.key.fromMe)) return
let chatType=String(msg.chatType||msg.type||'').toLowerCase()
let isImage=chatType.includes('image')||(msg.media&&msg.media.type==='image')
let isVideo=chatType.includes('video')||(msg.media&&msg.media.type==='video')
let isStickerMsg=chatType.includes('sticker')||(msg.media&&msg.media.type==='sticker')
let isAnyMedia=isImage||isVideo||isStickerMsg||!!msg.media
let rawMsg=null; try{rawMsg=typeof msg.message==='function'?msg.message():msg.message}catch(e){}
if(rawMsg&&rawMsg.stickerMessage) isStickerMsg=true
if(rawMsg&&rawMsg.imageMessage) isImage=true
if(rawMsg&&rawMsg.videoMessage) isVideo=true
if(rawMsg&&(rawMsg.stickerMessage||rawMsg.imageMessage||rawMsg.videoMessage)) isAnyMedia=true
let hasReply=!!(msg.quoted||msg.quote||msg.replyTo||(msg.contextInfo&&msg.contextInfo.quotedMessage))
let balasAsli=async(txt)=>{if(typeof msg.reply==='function') return await msg.reply(txt); return await client.send(roomId).text(txt)}
let balas=async(txt)=>{return await balasAsli(txt)}
let grupMode=isGrup(roomId,msg)
let vipUser=isVIP(sender)
if(isAnyMedia&&text===''&&!hasReply){try{let b=await downloadMediaRobust(msg,'cache'); if(isStickerMsg) simpanStickerTerakhir(roomId,b); else simpanMediaTerakhir(roomId,b,isVideo?'video':'image')}catch(e){} return}
if(text==='ss'){if(grupMode){db.grupAktif[roomId]=true; saveDB(); await balas(RULES_GRUP+'\n\nBOT UDAH NYALA DI GRUP INI!'); return} await balas(notifSS(sender)); await balas(RULES); return}
if(text==='cek'){if(isKoala(sender)){await balas('Princess Koala, kamu VIP SELAMANYA! Limit UNLIMITED'); return} if(vipUser) await balas('KAMU VIP! Limit UNLIMITED + PRIORITAS! Sisa: '+(sisaHariVip(sender)===999?'SELAMANYA':sisaHariVip(sender)+' hari')); else await balas('Kamu BEBAS (bukan VIP).\nLimit stiker bersuara: '+sisaLimitSuara(sender,roomId,msg)+' / '+(isGrup(roomId,msg)?20:10)+'\n.st + stiker biasa: BEBAS!\nMau UNLIMITED? Ketik: vip (cuma 10k!)'); return}
if(text==='vip'||text==='menu vip'){await balas(MENU_VIP); return}
if(text==='.owner'||text==='owner'||text==='.help'||text==='help'){if(!isOwner(sender)){await balas('Cuma owner! Ketik: ss buat liat cara pake.'); return} await balas(OWNER_HELP); return}
if(text==='.cekall'||text==='cekall'){if(!isOwner(sender)){await balas('Cuma owner!'); return} await balas('BOT: '+BOT_NUMBER+'\nGrup aktif: '+Object.keys(db.grupAktif).length+'\nVIP aktif: '+Object.keys(db.vip).filter(j=>cekVip(j)).length); return}
if(text==='.cekvip'||text==='cekvip'){if(isKoala(sender)){await balas('Princess Koala, VIP SELAMANYA!'); return} let v=cekVip(sender); if(!v){await balas('Lu BELUM VIP!\n1b=10k / 3b=20k / 1t=50k\nTransfer ke DANA: '+DONASI_DANA+', chat owner, nanti dikasih kode'); return} await balas('VIP AKTIF! Sisa: '+(sisaHariVip(sender)===999?'SELAMANYA':sisaHariVip(sender)+' hari')); return}
if(text.startsWith('.buatvip ')){if(!isAlex(sender)){await balas('Cuma Mas Alex yang bisa buat kode VIP!'); return} let parts=raw.split(' ').filter(Boolean), nomor=(parts[1]||'').replace(/[^0-9]/g,''), paket=(parts[2]||'').toLowerCase(); if(!nomor||!HARGA_VIP[paket]){await balas('Cara pake:\n.buatvip 628123456789 1b\n.buatvip 628123456789 3b\n.buatvip 628123456789 1t'); return} let kode=buatKodeVip(paket); db.kodeVip[kode]={nomor,paket,dipakai:false,dibuat:Date.now()}; saveDB(); await balas('KODE VIP BERHASIL DIBUAT!\nNomor: '+nomor+'\nPaket: '+HARGA_VIP[paket].label+'\nKode: '+kode+'\nSuruh pembeli ketik: .vip '+kode); return}
if(text.startsWith('.vip ')||text.startsWith('vip ')){let m=raw.toUpperCase().match(/VIP-[A-Z0-9\-]+/); let kode=m?m[0]:''; if(!kode||!db.kodeVip[kode]){await balas('Kode VIP salah / ga ada! Contoh: .vip VIP-1B-A8K2'); return} let dc=db.kodeVip[kode]; if(dc.dipakai){await balas('Kode ini UDAH DIPAKE!'); return} let info=HARGA_VIP[dc.paket], expired=Date.now()+info.hari*86400000; db.vip[sender]={mulai:Date.now(),expired,paket:dc.paket,kode}; dc.dipakai=true; dc.dipakaiOleh=sender; saveDB(); await balas('VIP AKTIF! Paket: '+info.label+'\nAktif sampe: '+new Date(expired).toLocaleDateString('id-ID')+'\nSekarang UNLIMITED!'); return}
if(text==='.listvip'||text==='list vip'){if(!isOwner(sender)){await balas('Cuma owner!'); return} let list=Object.keys(db.vip).filter(j=>cekVip(j)); await balas(list.length?'LIST VIP:\n'+list.join('\n'):'Belum ada VIP.'); return}
if(text.startsWith('.hapusvip ')){if(!isAlex(sender)){await balas('Cuma Mas Alex!'); return} let nomor=raw.split(' ').pop().replace(/[^0-9]/g,''); delete db.vip[nomor+'@s.whatsapp.net']; saveDB(); await balas('VIP dicabut: '+nomor); return}
if(text.startsWith('tambah vip ')||text.startsWith('hapus vip ')){if(!isOwner(sender)){await balas('Cuma owner!'); return} let nomor=raw.split(' ').pop().replace(/[^0-9]/g,''); let jid=nomor+'@s.whatsapp.net'; if(text.startsWith('tambah vip ')){db.vip[jid]={mulai:Date.now(),expired:null,paket:'manual'}; saveDB(); await balas('UDAH JADI VIP MANUAL: '+nomor)} else {delete db.vip[jid]; saveDB(); await balas('VIP dihapus: '+nomor)} return}
if(grupMode){if(!db.grupAktif[roomId]&&text!=='ss') return}
let kirimStikerKeUser=async(tr,buf)=>{try{return await client.send(tr).sticker(buf,{animated:true,sound:true,pack:PACK_NAME,author:AUTHOR_NAME})}catch(e){return await client.send(tr).sticker(buf,{pack:PACK_NAME,author:AUTHOR_NAME})}}
async function ambilMediaUntukStiker(){if(isAnyMedia){let b=await downloadMediaRobust(msg,'pesan sekarang'); return {buffer:b,type:isStickerMsg?'sticker':(isVideo?'video':'image')}} let st=ambilStickerTerakhir(roomId); if(st) return {buffer:st.buffer,type:'sticker'}; let cached=ambilMediaTerakhir(roomId); if(cached) return {buffer:cached.buffer,type:cached.type}; throw new Error('Kirim foto/video/stiker dulu, tunggu KE-SAVE, baru ketik stiker.')}
if(text.startsWith('.st ')||text==='.st'){let isi=raw.replace(/^\.st\s*/i,'').trim(); if(!isi){await balas('Cara pake: .st ha pasa'); return} try{let buf=await buatStikerTeks(isi); await kirimStikerKeUser(roomId,buf); simpanStickerTerakhir(roomId,buf); await balas('UDAH JADI! Stiker teks: '+isi)}catch(e){await balas('Gagal bikin stiker teks: '+e.message)} return}
if(text==='udah join'||text==='udah join saluran'){db.sudahJoin[sender]=true; saveDB(); await balas('MAKASIH UDAH JOIN! Kirim foto + ketik: stiker'); return}
if(text==='udah share'||text==='udah share bot'||text==='share'||text==='sudah share'){if(!db.limitSuara[sender]) db.limitSuara[sender]={tanggal:hariIni(),pribadi:0,grup:0,bonus:0}; if(db.limitSuara[sender].tanggal!==hariIni()) db.limitSuara[sender]={tanggal:hariIni(),pribadi:0,grup:0,bonus:0}; db.limitSuara[sender].bonus=(db.limitSuara[sender].bonus||0)+2; saveDB(); await balas('MAKASIH UDAH SHARE! Limit +2 hari ini! Sisa: '+sisaLimitSuara(sender,roomId,msg)); return}
if(text==='share bot'||text==='cara share'){await balas('CARA SHARE BIAR +2 LIMIT:\n1. Share nomer ini: '+BOT_NUMBER+'\n2. Ketik: udah share'); return}
if((isImage||isVideo||isStickerMsg)&&text===''){try{let buf=await downloadMediaRobust(msg,'simpan'); if(isStickerMsg) simpanStickerTerakhir(roomId,buf); else simpanMediaTerakhir(roomId,buf,isVideo?'video':'image'); await balas('KE-SAVE!\nKetik: stiker buat jadiin stiker bersuara!')}catch(e){await balas('Kirim foto/video/stiker dulu, baru ketik: stiker')} return}
if(text==='stiker'){if(!masihAdaLimitSuara(sender,roomId,msg)){await balas('LIMIT HABIS! Share bot terus ketik: udah share buat +2. Mau UNLIMITED? Ketik: vip (cuma 10k!)'); return} try{let d=await ambilMediaUntukStiker(); cekLimitSuara(sender,roomId,msg); await kirimStikerKeUser(roomId,d.buffer); simpanStickerTerakhir(roomId,d.buffer); await balas('UDAH JADI!\nSisa limit: '+sisaLimitSuara(sender,roomId,msg))}catch(e){await balas('Kirim foto/video/stiker dulu, TERUS ketik: stiker. Error: '+e.message)} return}
}catch(e){console.log('ERROR HANDLER:',e)}
}
client.on('message',handlePesan)
