const express = require("express");
const app = express();
const cors = require("cors");
const dotenv = require("dotenv");
const Openai = require("openai");

app.use(express.json({ limit: "8kb" }));

app.use(
  cors({
    origin: true,
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "x-api-key"],
    preflightContinue: false,
    optionsSuccessStatus: 204,
  })
);

dotenv.config();
const { OPENAI_API_KEY, PORT = 8080 } = process.env;

const client = Openai({ apiKey: OPENAI_API_KEY });

if (!OPENAI_API_KEY) {
  console.error("Missing OPENAI_API_KEY in .env");
  process.exit(1);
}

app.post("/api/formal", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || typeof text !== "string" || text.trim().length === 0) {
      console.warn("Bad request: no text");
      return res.status(400).json({ error: "No text provided" });
    }

    console.log("Received request to convert. text:", text.slice(0, 200));

    const prompt = `Convert the following text into a formal tone. Preserve meaning and keep it roughly similar length unless necessary.\n\nText:\n${text}`;

    const openaiResponse = await client.responses.create({
      model: "gpt-3.5-turbo",
      input: prompt,
    });

    const payload = await openaiResponse.output_text;

    if (!payload) {
      console.error("OpenAI returned unexpected response:", openaiResponse);
      return res.status(502).json({ error: "OpenAI returned no text" });
    }

    console.log(payload);

    return res.json({ formalText: payload });
  } catch (err) {
    console.error("Server error in /api/convert:", err);
    return res
      .status(500)
      .json({ error: "Server error", details: String(err) });
  }
});

app.post("/api/casual", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || typeof text !== "string" || text.trim().length === 0) {
      console.warn("Bad request: no text");
      return res.status(400).json({ error: "No text provided" });
    }

    console.log("Received request to convert. text:", text.slice(0, 200));

    const prompt = `Convert the following text into a casual tone with appropriate emojis. Preserve meaning and keep it roughly similar length unless necessary.\n\nText:\n${text}`;

    const openaiResponse = await client.responses.create({
      model: "gpt-3.5-turbo",
      input: prompt,
    });

    const payload = await openaiResponse.output_text;

    if (!payload) {
      console.error("OpenAI returned unexpected response:", openaiResponse);
      return res.status(502).json({ error: "OpenAI returned no text" });
    }

    console.log(payload);

    return res.json({ casualText: payload });
  } catch (err) {
    console.error("Server error in /api/casual:", err);
    return res
      .status(500)
      .json({ error: "Server error", details: String(err) });
  }
});

app.listen(PORT, () => {
  console.log(`Server is listening on ${PORT}`);
});
