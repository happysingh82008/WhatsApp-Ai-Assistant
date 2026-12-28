const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');
const qrcode = require('qrcode-terminal');
const axios = require('axios');

const BACKEND_BASE = 'http://127.0.0.1:5000';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let botActive = true;
const ENABLE_FOR_ALL_1ON1 = false;

const ALLOWED_NUMBERS = [
    '919634390058@s.whatsapp.net'
];

async function checkBackend() {
    try {
        await axios.get(`${BACKEND_BASE}/health`, { timeout: 3000 });
        console.log('Backend API (Port 5000) connected successfully.');
    } catch (err) {
        console.log('Warning: Backend API (Port 5000) abhi offline hai. Pehle server.py start karo.');
    }
}

async function startBridge() {
    await checkBackend();
    const { state, saveCreds } = await useMultiFileAuthState('auth_info');

    const sock = makeWASocket({
        auth: state,
        logger: pino({ level: 'silent' }),
        browser: ['Windows', 'Chrome', '120.0.0']
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', ({ connection, lastDisconnect, qr }) => {
        if (qr) {
            console.log('WhatsApp -> Linked Devices se QR scan karo:');
            qrcode.generate(qr, { small: true });
        }
        if (connection === 'close') {
            const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
            if (shouldReconnect) startBridge();
        } else if (connection === 'open') {
            console.log('WhatsApp Bridge LIVE hai!');
        }
    });

    sock.ev.on('messages.upsert', async ({ messages, type }) => {
        if (type !== 'notify') return;

        for (const msg of messages) {
            if (!msg.message) continue;

            const remoteJid = msg.key.remoteJid;
            const altJid = msg.key.remoteJidAlt || '';
            const text = (msg.message.conversation || msg.message.extendedTextMessage?.text || '').trim();
            if (!text) continue;

            if (msg.key.fromMe) {
                if (text.toLowerCase() === '!pause') {
                    botActive = false;
                    console.log('Bridge PAUSED');
                } else if (text.toLowerCase() === '!resume') {
                    botActive = true;
                    console.log('Bridge RESUMED');
                }
                continue;
            }

            if (!botActive) continue;
            if (remoteJid.endsWith('@g.us') || remoteJid === 'status@broadcast') continue;

            const isAllowed =
                ENABLE_FOR_ALL_1ON1 ||
                ALLOWED_NUMBERS.includes(remoteJid) ||
                ALLOWED_NUMBERS.includes(altJid);

            if (!isAllowed) {
                console.log(`[Blocked] Sender: ${remoteJid} | Alt: ${altJid}`);
                continue;
            }

            console.log(`[WhatsApp -> Backend] ${remoteJid}: ${text}`);

            try {
                await sock.sendPresenceUpdate('composing', remoteJid);

                const res = await axios.post(
                    `${BACKEND_BASE}/reply`,
                    { sender: altJid || remoteJid, message: text },
                    { timeout: 120000 }
                );

                const { reply, route } = res.data || {};
                if (reply) {
                    await sleep(2000 + Math.random() * 2000);
                    await sock.sendPresenceUpdate('paused', remoteJid);
                    await sock.sendMessage(remoteJid, { text: reply }, { quoted: msg });
                    console.log(`[Backend (${route}) -> WhatsApp]: ${reply}`);
                }
            } catch (err) {
                console.error('Bridge -> Backend failed:', err.message);
            }
        }
    });
}

startBridge();