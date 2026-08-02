import dotenv from "dotenv"
dotenv.config()

import { Client, GatewayIntentBits, Partials, REST, Routes } from "discord.js"
import fetch from "node-fetch"
import { connectDB } from "../models/db.js"
import { registerCommands } from "../commands/register.js"

await connectDB()

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ],
  partials: [Partials.GuildMember]
})

client.once("ready", async () => {
  console.log(`Bot online as ${client.user.tag}`)

  const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN)
  await registerCommands(rest)

  for (const [guildId, guild] of client.guilds.cache) {
    const owner = await guild.fetchOwner()

    await fetch(`${process.env.BACKEND_URL}/api/bot/sync`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        guildId,
        name: guild.name,
        icon: guild.iconURL(),
        ownerId: owner.user.id,
        memberCount: guild.memberCount
      })
    })

    console.log(`Synced guild ${guildId} to backend`)
  }
})

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return

  const { commandName } = interaction

  if (commandName === "setserver") {
    const type = interaction.options.getString("type")

    await fetch(`${process.env.BACKEND_URL}/api/server/${interaction.guild.id}/type`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ serverType: type })
    })

    await interaction.reply(`Server type updated to **${type}**`)
  }

  if (commandName === "resetserver") {
    await fetch(`${process.env.BACKEND_URL}/api/server/${interaction.guild.id}/reset`, {
      method: "POST",
      headers: { "Content-Type": "application/json" }
    })

    await interaction.reply("Server type has been reset.")
  }
})

client.login(process.env.DISCORD_TOKEN)
