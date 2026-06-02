const {
    Client,
    GatewayIntentBits,
    PermissionsBitField
} = require("discord.js");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers
    ]
});

// Gebruikers die niet getagd mogen worden
const PROTECTED_USERS = [
    "1392162334343954594",
    "1412425756146929784"
];

// Rol die links mag sturen
const LINK_BYPASS_ROLE = "ROL_ID_HIER";

// Regex voor links
const LINK_REGEX = /(https?:\/\/[^\s]+)|(www\.[^\s]+)/gi;

client.on("ready", () => {
    console.log(`${client.user.tag} is online!`);
});

client.on("messageCreate", async (message) => {
    if (!message.guild || message.author.bot) return;

    // ==========================
    // LINK BLOKKEREN
    // ==========================
    if (LINK_REGEX.test(message.content)) {
        const hasBypassRole = message.member.roles.cache.has(LINK_BYPASS_ROLE);

        if (!hasBypassRole) {
            await message.delete().catch(() => {});

            return message.channel.send({
                content: `${message.author}, je mag geen links sturen.`
            }).then(msg => {
                setTimeout(() => msg.delete().catch(() => {}), 5000);
            });
        }
    }

    // ==========================
    // BESCHERMDE GEBRUIKERS TAGGEN
    // ==========================
    const taggedProtectedUser = message.mentions.users.some(user =>
        PROTECTED_USERS.includes(user.id)
    );

    if (taggedProtectedUser) {

        await message.reply("Jij mag deze persoon niet taggen.");

        try {
            const member = await message.guild.members.fetch(message.author.id);

            if (
                member.moderatable &&
                !member.permissions.has(PermissionsBitField.Flags.Administrator)
            ) {
                await member.timeout(
                    30 * 60 * 1000,
                    "Beschermde gebruiker getagd"
                );
            }
        } catch (err) {
            console.error(err);
        }
    }
});

client.login(process.env.TOKEN);
