import dotenv from "dotenv"
dotenv.config()

import { REST, Routes } from "discord.js"
import fs from "fs"
import path from "path"
import { pathToFileURL } from "url"

// Load commands from folders (Windows-safe)
const commands = []
const commandsPath = path.join(process.cwd(), "commands")
const folders = fs.readdirSync(commandsPath)

for (const folder of folders) {
  const folderPath = path.join(commandsPath, folder)
  const files = fs.readdirSync(folderPath).filter(f => f.endsWith(".js"))

  for (const file of files) {
    const filePath = path.join(folderPath, file)
    const fileUrl = pathToFileURL(filePath).href

    const command = (await import(fileUrl)).default
    commands.push(command)
  }
}

// Fetch server ID from backend
const config = await fetch(`${process.env.BACKEND_URL}/api/serverconfig/get`)
  .then(res => res.json())

if (!config.guildId) {
  console.log("No server ID set. Run /setserver first.")
  process.exit(0)
}

const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN)

async function deploy() {
  try {
    console.log(`Registering commands for server ${config.guildId}...`)

    await rest.put(
      Routes.applicationGuildCommands(
        process.env.CLIENT_ID,
        config.guildId
      ),
      { body: commands }
    )

    console.log("Guild commands registered instantly.")
  } catch (err) {
    console.error(err)
  }
}

deploy()
