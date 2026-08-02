export default {
  name: "setserver",
  description: "Set the server ID for guild command registration",
  options: [
    {
      name: "id",
      description: "Server ID",
      type: 3,
      required: true
    }
  ],

  async execute(interaction) {
    const guildId = interaction.options.getString("id")

    const res = await fetch(`${process.env.BACKEND_URL}/api/serverconfig/set`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ guildId })
    })

    const data = await res.json()

    await interaction.reply(`Server ID set to **${data.guildId}**.`)
  }
}
