import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import mongoose from "mongoose";
import requestIp from "request-ip";

const app = express();
app.use(cors());
app.use(express.json());

// 📌 MongoDB connection
mongoose.connect("mongodb://127.0.0.1:27017/webdefender", {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log("✅ MongoDB Connected"))
.catch(err => console.error("❌ MongoDB Error:", err));

// 📌 Schema for logs
const logSchema = new mongoose.Schema({
  ip: String,
  url: String,
  status: String, // "safe" or "unsafe"
  os: String,
  userAgent: String,
  threats: Object,
  timestamp: { type: Date, default: Date.now }
});

const Log = mongoose.model("Log", logSchema);

const API_KEY = process.env.API_KEY; // API key

// 🟢 Check URL API
app.post("/check-url", async (req, res) => {
  const { url } = req.body;
  const clientIp = requestIp.getClientIp(req) || "unknown";

  try {
    const response = await fetch(
      `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${API_KEY}`,
      {
        method: "POST",
        body: JSON.stringify({
          client: {
            clientId: "web-threat-defender",
            clientVersion: "1.0"
          },
          threatInfo: {
            threatTypes: [
              "MALWARE",
              "SOCIAL_ENGINEERING",
              "UNWANTED_SOFTWARE",
              "POTENTIALLY_HARMFUL_APPLICATION"
            ],
            platformTypes: ["ANY_PLATFORM"],
            threatEntryTypes: ["URL"],
            threatEntries: [{ url }]
          }
        }),
        headers: { "Content-Type": "application/json" }
      }
    );

    const data = await response.json();
    let safe = true;
    let threats = null;

    if (data && data.matches && data.matches.length > 0) {
      safe = false;
      threats = data.matches;
    }

    // 📌 Save log into DB
    const log = new Log({
      ip: clientIp,
      url,
      status: safe ? "safe" : "unsafe",
      os: req.body?.os || req.headers['sec-ch-ua-platform'] || req.headers['user-agent'] || 'unknown',
      userAgent: req.body?.userAgent || req.headers['user-agent'] || '',
      threats
    });
    await log.save();

    res.json({ safe, threats });
  } catch (error) {
    console.error("Error checking URL:", error);
    res.status(500).json({ error: "Failed to check URL" });
  }
});

// 🟢 Get all logs
app.get("/logs", async (req, res) => {
  try {
    const logs = await Log.find().sort({ timestamp: -1 }).limit(50);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch logs" });
  }
});

app.listen(5000, () => {
  console.log("✅ Backend running on http://localhost:5000");
});
