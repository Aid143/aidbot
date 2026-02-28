const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder } = require('discord.js');
const { joinVoiceChannel, createAudioPlayer, createAudioResource, AudioPlayerStatus } = require('@discordjs/voice');

// Token and server details (keep secure)
const TOKEN = 'MTQ3NzEzOTE2MDEwMjg2MzA1MA.GJDIjF.o6zz9_4SZdeIRTxlDtu7Y7ulvvY_LAi7QVUdM0';
const GUILD_ID = '1416391294590386249';
const CLIENT_ID = '1477139160102863050';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates,
  ],
});

// Define slash commands
const commands = [
  new SlashCommandBuilder()
    .setName('aid')
    .setDescription('Bot joins the voice channel you are in'),
].map(cmd => cmd.toJSON());

// Register slash commands
const rest = new REST({ version: '10' }).setToken(TOKEN);

(async () => {
  try {
    console.log('Registering /aid command...');
    await rest.put(
      Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),  // Use strings for IDs
      { body: commands },
    );
    console.log('/aid command registered successfully.');
  } catch (error) {
    console.error('Error registering commands:', error);
  }
})();

// Listen for slash command interactions
client.on('interactionCreate', async interaction => {
  if (!interaction.isCommand()) return;

  if (interaction.commandName === 'aid') {
    const memberVC = interaction.member.voice.channel;
    if (!memberVC) {
      return interaction.reply({ content: "You must be in a voice channel first!", ephemeral: true });
    }

    try {
      // Join the voice channel
      const connection = joinVoiceChannel({
        channelId: memberVC.id,
        guildId: memberVC.guild.id,
        adapterCreator: memberVC.guild.voiceAdapterCreator,
        selfDeaf: false, // The bot will not mute itself
      });

      // Create silent audio stream to prevent disconnect
      const player = createAudioPlayer();
      const resource = createAudioResource('path/to/silent_audio.mp3'); // Use a silent audio file
      player.play(resource);
      connection.subscribe(player);

      await interaction.reply(`✅ I have joined **${memberVC.name}** and will stay active!`);
    } catch (error) {
      console.error('Failed to join voice channel:', error);
      await interaction.reply({ content: "Failed to join your voice channel.", ephemeral: true });
    }
  }
});

// Use the recommended event name for discord.js v14+
client.once('clientReady', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

// Login with the bot token
client.login(TOKEN);