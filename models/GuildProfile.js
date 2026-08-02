import mongoose from "mongoose"

const GuildProfileSchema = new mongoose.Schema({
  guildId: { type: String, required: true, unique: true },
  serverType: { type: String, default: null },
  name: String,
  icon: String,
  ownerId: String,
  memberCount: Number,
  createdAt: { type: Date, default: Date.now }
})

export const GuildProfile = mongoose.model("GuildProfile", GuildProfileSchema)
