import dotenv from "dotenv"
dotenv.config()

import { REST, Routes } from "discord.js"

const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN)

async function clear() {
  try {
    await rest.put(
      Routes.applicationCommands(process.env.CLIENT_ID),
      { body: [] }
    )

    console.log("All global commands cleared.")
  } catch (err) {
    console.error(err)
  }
}

clear()
