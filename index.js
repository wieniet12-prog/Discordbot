const {
    Client,
    GatewayIntentBits,
    PermissionsBitField,
    ActivityType,
    EmbedBuilder
} = require("discord.js");

const express = require("express");

// ======================
// EXPRESS (RENDER WEB SERVICE)
// ======================

const app = express();

app.get("/", (req, res) => {
    res.status(200).send("FloppyPaste Bot is online!");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`🌐 Webserver draait op poort ${PORT}`);
});

// ======================
// DISCORD CLIENT
// ======================

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers
    ]
});

// ======================
// INSTELLINGEN
// ======================

// Gebruikers die niet getagd mogen worden
const PROTECTED_USERS = [
    "1392162334343954594",
    "1412425756146929784"
];

// Rol die links mag sturen
const LINK_BYPASS_ROLE = "1511383212817907914";

// Kanaal waar de embed gestuurd wordt
const CHANNEL_ID = "1511111161834111085";

// Link detectie
const LINK_REGEX =
    /(https?:\/\/\S+|www\.\S+|discord\.gg\/\S+|discord\.com\/invite\/\S+)/i;

// ======================
// READY
// ======================

client.once("ready", async () => {
    console.log(`✅ ${client.user.tag} is online!`);

    // Status
    client.user.setPresence({
        activities: [
            {
                name: "FloppyPaste.nl",
                type: ActivityType.Watching
            }
        ],
        status: "online"
    });

    // Opstart embed
    try {
        const channel = await client.channels.fetch(CHANNEL_ID);

        if (channel) {
            const embed = new EmbedBuilder()
                .setColor("#5865F2")
                .setTitle("🚀 FloppyPaste Market")
                .setURL("https://floppypaste.nl")
                .setDescription(
                    [
                        "**Welkom bij FloppyPaste!**",
                        "",
                        "🛒 Goedkope Nitro & Server Boosts",
                        "⚡ Snelle levering",
                        "🔒 Veilige service",
                        "",
                        "🌐 Website",
                        "https://floppypaste.nl",
                        "",
                        "💬 Discord",
                        "https://discord.gg/floppypaste"
                    ].join("\n")
                )
                .setThumbnail("https://floppypaste.nl/logo.webp")
                .setFooter({
                    text: "FloppyPaste.nl"
                })
                .setTimestamp();

            await channel.send({
                embeds: [embed]
            });
        }
    } catch (error) {
        console.error("⚠️ Embed fout:", error);
    }
});

// ======================
// BERICHTEN
// ======================

client.on("messageCreate", async (message) => {
    if (!message.guild) return;
    if (message.author.bot) return;

    // ======================
    // LINKS BLOKKEREN
    // ======================

    if (LINK_REGEX.test(message.content)) {

        const hasBypassRole =
            message.member.roles.cache.has(LINK_BYPASS_ROLE);

        if (!hasBypassRole) {

            try {
                await message.delete();

                const warning = await message.channel.send({
                    content: `🚫 ${message.author}, je mag geen links sturen.`
                });

                setTimeout(async () => {
                    await warning.delete().catch(() => {});
                }, 5000);

            } catch (error) {
                console.error("Link blokkeren mislukt:", error);
            }

            return;
        }
    }

    // ======================
    // BESCHERMDE GEBRUIKERS
    // ======================

    const taggedProtectedUser = message.mentions.users.some(user =>
        PROTECTED_USERS.includes(user.id)
    );

    if (taggedProtectedUser) {

        try {
            await message.reply({
                content: "🚫 Jij mag deze persoon niet taggen."
            });

            const member = await message.guild.members.fetch(
                message.author.id
            );

            if (
                member.moderatable &&
                !member.permissions.has(
                    PermissionsBitField.Flags.Administrator
                )
            ) {
                await member.timeout(
                    30 * 60 * 1000,
                    "Beschermde gebruiker getagd"
                );
            }

        } catch (error) {
            console.error("Timeout fout:", error);
        }
    }
});

// ======================
// ERROR HANDLING
// ======================

process.on("unhandledRejection", (error) => {
    console.error("Unhandled Rejection:", error);
});

process.on("uncaughtException", (error) => {
    console.error("Uncaught Exception:", error);
});

// ======================
// LOGIN
// ======================

client.login(process.env.TOKEN);
