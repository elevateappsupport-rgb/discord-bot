
const { Client, GatewayIntentBits } = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

const TOKEN = process.env.DISCORD_TOKEN;
const WEBHOOK = process.env.N8N_WEBHOOK_URL;

if (!TOKEN || !WEBHOOK) {
  throw new Error("Discord Token oder n8n Webhook URL fehlt!");
}

client.once("ready", () => {
  console.log(`Bot online: ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  if (message.author.bot) return;

  try {
    await message.channel.sendTyping();

    const response = await fetch(WEBHOOK, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: message.content,
        username: message.author.username,
        channelId: message.channel.id
      })
    });

    if (!response.ok) {
      throw new Error(`n8n Fehler: ${response.status}`);
    }

    const data = await response.json();

    const answer = data.output || data.text || "Ich konnte keine Antwort erstellen.";

    await message.reply(answer.slice(0, 1900));

  } catch (error) {
    console.error(error);
    await message.reply("Entschuldigung, gerade ist ein Fehler aufgetreten.");
  }
});

client.login(TOKEN);
