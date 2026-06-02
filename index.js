const {
    Client,
    GatewayIntentBits,
    PermissionsBitField,
    ActivityType,
    EmbedBuilder
} = require("discord.js");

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

// Kanaal waar de embed gestuurd wordt bij opstarten
const CHANNEL_ID = "1511111161834111085";

// Link detectie
const LINK_REGEX = /(https?:\/\/[^\s]+)|(www\.[^\s]+)|(discord\.gg\/[^\s]+)/gi;

// ======================
// READY
// ======================

client.on("ready", async () => {
    console.log(`✅ ${client.user.tag} is online!`);

    // Status
    client.user.setActivity("FloppyPaste.nl", {
        type: ActivityType.Watching
    });

    // Opstart embed
    try {
        const channel = await client.channels.fetch(CHANNEL_ID);

        if (channel) {
            const embed = new EmbedBuilder()
                .setColor("#5865F2")
                .setTitle("🚀 FloppyPaste")
                .setURL("https://floppypaste.nl")
                .setDescription(
                    [
                        "**Welkom bij FloppyPaste!**",
                        "",
                        "🛒 Goedkope Nitro & Server Boosts",
                        "⚡ Snelle levering",
                        "🔒 Veilige service",
                        "",
                        "🌐 **Website**",
                        "https://floppypaste.nl",
                        "",
                        "💬 **Discord Server**",
                        "https://discord.gg/floppypaste"
                    ].join("\n")
                )
                .setThumbnail("https://floppypaste.nl/logo.webp")
                .setFooter({
                    text: "FloppyPaste Market"
                })
                .setTimestamp();

            await channel.send({ embeds: [embed] });
        }
    } catch (error) {
        console.log("⚠️ Opstart-embed niet verstuurd:", error.message);
    }
});

// ======================
// BERICHTEN CONTROLEREN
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

            await message.delete().catch(() => {});

            const warning = await message.channel.send({
                content: `🚫 ${message.author}, je mag geen links sturen.`
            }).catch(() => null);

            if (warning) {
                setTimeout(() => {
                    warning.delete().catch(() => {});
                }, 5000);
            }

            return;
        }
    }

    // ======================
    // BESCHERMDE USERS TAGGEN
    // ======================

    const taggedProtectedUser = message.mentions.users.some(user =>
        PROTECTED_USERS.includes(user.id)
    );

    if (taggedProtectedUser) {

        await message.reply({
            content: "🚫 Jij mag deze persoon niet taggen."
        }).catch(() => {});

        try {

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
// LOGIN
// ======================

client.login(process.env.TOKEN);
