import mongoose from "mongoose"

export async function connectDB() {
  if (!process.env.MONGO_URI) {
    console.error("Missing MONGO_URI in bot/.env")
    return
  }

  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log("Bot MongoDB connected.")
  } catch (err) {
    console.error("Bot MongoDB error:", err)
  }
}
