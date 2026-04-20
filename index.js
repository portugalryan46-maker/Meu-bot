const { default: makeWASocket, useMultiFileAuthState, Browsers } = require("@whiskeysockets/baileys")
const readline = require("readline")

async function conectarBot() {
    const { state, saveCreds } = await useMultiFileAuthState('auth')
    const sock = makeWASocket({
        auth: state,
        browser: Browsers.ubuntu('Chrome')
    })

    sock.ev.on('creds.update', saveCreds)

    sock.ev.on('connection.update', async (update) => {
        const { connection } = update

        if(connection === 'open') {
            console.log('✅ BOT CONECTADO!')
        }

        if(connection === 'close') {
            console.log('Conexão fechada. Reinicia o bot manualmente.')
        }
    })

    if (!sock.authState.creds.registered) {
        const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
        const question = (text) => new Promise((resolve) => rl.question(text, resolve))
        
        setTimeout(async () => {
            try {
                const numero = await question('Digita teu número com DDI e DDD, ex: 5521999998888\n> ')
                const codigo = await sock.requestPairingCode(numero)
                console.log(`\nCÓDIGO DE PAREAMENTO: ${codigo}\n`)
                console.log('WhatsApp > Aparelhos conectados > Conectar com número de telefone')
                rl.close()
            } catch (e) {
                console.log('Erro ao gerar código:', e)
                rl.close()
            }
        }, 3000)
    }

    sock.ev.on('group-participants.update', async (update) => {
        try {
            if (update.action === 'add') {
                for (const participante of update.participants) {
                    let msg = `Seja bem-vindo(a) @${participante.split('@')[0]} ao grupo! 🎉\n\nLeia as regras e se divirta!`
                    await sock.sendMessage(update.id, {
                        text: msg,
                        mentions: [participante]
                    })
                }
            }
            if (update.action === 'remove') {
                for (const participante of update.participants) {
                    let msg = `Adeus @${participante.split('@')[0]} 👋`
                    await sock.sendMessage(update.id, {
                        text: msg,
                        mentions: [participante]
                    })
                }
            }
        } catch (erro) {
            console.log('Erro nas boas-vindas:', erro)
        }
    })
}

conectarBot()
