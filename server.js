
// server.js
require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
const port = process.env.PORT || 3000;
const apiKey = process.env.OPENAI_API_KEY;

if (!apiKey) {
  console.error("Missing OPENAI_API_KEY in .env");
  process.exit(1);
}

app.use(express.json());

// Serve index.html and any other static files from this folder
app.use(express.static(__dirname));

app.post("/api/chat", async (req, res) => {
  const { summaryPrompt } = req.body || {};
  if (!summaryPrompt) {
    return res.status(400).json({ error: "Missing summaryPrompt" });
  }

  try {
    const openaiRes = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        input: summaryPrompt
      })
    });

    if (!openaiRes.ok) {
      const text = await openaiRes.text();
      return res.status(500).json({ error: "OpenAI error", details: text });
    }

    const data = await openaiRes.json();
    const text =
      data.output?.[0]?.content?.[0]?.text || "Model returned no text.";

    return res.json({ output: text });
  } catch (err) {
    console.error(err);
    return res
      .status(500)
      .json({ error: "Server error", details: String(err) });
  }
});

// Fallback: serve index.html for root
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(port, () => {
  console.log(`Spes running on http://localhost:${port}`);
});
