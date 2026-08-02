import dotenv from "dotenv"
dotenv.config()

import { Client, GatewayIntentBits, Collection } from "discord.js"
import fs from "fs"
import path from "path"
import { pathToFileURL } from "url"

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
})

client.commands = new Collection()

// Load commands from folders (Windows-safe ESM loader)
const commandsPath = path.join(process.cwd(), "commands")
const folders = fs.readdirSync(commandsPath)

for (const folder of folders) {
  const folderPath = path.join(commandsPath, folder)
  const files = fs.readdirSync(folderPath).filter(f => f.endsWith(".js"))

  for (const file of files) {
    const filePath = path.join(folderPath, file)
    const fileUrl = pathToFileURL(filePath).href

    const command = (await import(fileUrl)).default
    client.commands.set(command.name, command)
  }
}

client.on("ready", () => {
  console.log(`Bot logged in as ${client.user.tag}`)
})

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return

  const command = client.commands.get(interaction.commandName)
  if (!command) return

  try {
    await command.execute(interaction)
  } catch (err) {
    console.error(err)
    await interaction.reply("Error executing command.")
  }
})

client.login(process.env.DISCORD_TOKEN)
