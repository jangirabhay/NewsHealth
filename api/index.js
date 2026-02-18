const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());



let isConnected = false;

async function connectDB() {
  if (isConnected) return;

  const db = await mongoose.connect(process.env.MONGO_URI);
  isConnected = db.connections[0].readyState;
  console.log("MongoDB connected");
}



const HealthSchema = new mongoose.Schema({
  Author: { type: String, required: true },
  Date: { type: Date, required: true },
  Image: { type: String, required: true },
  Title: { type: String, required: true },
  NewsUrl: { type: String, required: true },
  details: { type: String, required: true },
  Description: { type: String, required: true },
});

const Health =
  mongoose.models.Health || mongoose.model("Health", HealthSchema);


// Root route
app.get("/", (req, res) => {
  res.status(200).json({ message: "HealthNews API running 🚀" });
});

app.get("/api/health", async (req, res) => {
  try {
    await connectDB();
    const records = await Health.find({});
    res.json(records);
  } catch (error) {
    res.status(500).json({
      message: "Server error fetching records",
      error: error.message,
    });
  }
});

app.post("/api/health", async (req, res) => {
  try {
    await connectDB();
    const newHealth = new Health(req.body);
    const savedHealth = await newHealth.save();
    res.status(201).json(savedHealth);
  } catch (error) {
    res.status(400).json({
      message: "Validation failed",
      error: error.message,
    });
  }
});

app.patch("/api/health/:id", async (req, res) => {
  try {
    await connectDB();
    const updated = await Health.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Health record not found" });
    }

    res.json(updated);
  } catch (error) {
    res.status(400).json({
      message: "Update failed",
      error: error.message,
    });
  }
});

app.delete("/api/health/:id", async (req, res) => {
  try {
    await connectDB();
    const deleted = await Health.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Record not found" });
    }

    res.json({ message: "Record deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


module.exports = app;
