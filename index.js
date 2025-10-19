const { Client, GatewayIntentBits, Partials } = require('discord.js');

const TOKEN = process.env.TOKEN;
const CHANNEL_ID = '1428766805245034609';
const ROLE_ID = '1428725197803884545';
const GUILD_ID = '869611542897905705';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ],
  partials: [Partials.Channel]
});

client.once('ready', () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
  try {
    if (message.channel.id !== CHANNEL_ID) return;
    if (!message.webhookId) return;

    const match = message.content.match(/(\d{17,20})/);
    if (!match) return;

    const userId = match[1];
    const guild = message.guild ?? (await client.guilds.fetch(GUILD_ID));

    let member;
    try {
      member = await guild.members.fetch(userId);
    } catch (err) {
      await message.reply(`❌ User with ID ${userId} not found in this server.`);
      return;
    }

    const botMember = await guild.members.fetch(client.user.id);
    if (!botMember.permissions.has('ManageRoles')) {
      await message.reply(':warning: I do not have permission to manage roles.');
      return;
    }

    const targetRole = await guild.roles.fetch(ROLE_ID);
    if (!targetRole) {
      await message.reply(':warning: Target role not found.');
      return;
    }

    if (botMember.roles.highest.position <= targetRole.position) {
      await message.reply(':warning: I cannot assign that role (my role is too low).');
      return;
    }

    await member.roles.add(ROLE_ID, `Auto role via message ${message.id}`);
    await message.reply(`✅ Role added to <@${userId}> successfully!`);

    try {
      await member.send('You have obtained your permanent key, go to the site https://kingenscripts.netlify.app/ to use your key');
      console.log(`✅ DM sent to ${member.user.tag}`);
    } catch (dmErr) {
      console.log(`⚠️ Could not send DM to ${member.user.tag} - DMs might be disabled`);
    }

  } catch (err) {
    console.error('Error handling message:', err);
    try {
      await message.reply(':x: An unexpected error occurred.');
    } catch (_) {}
  }
});

client.login(TOKEN);
