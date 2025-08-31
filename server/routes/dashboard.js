import express from "express";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

const router = express.Router();

router.post("/summarize", async (req, res) => {
  try {
    const { text, length } = req.body;

    if (!text) {
      return res.status(400).json({ error: "No text provided" });
    }

    const lengthMap = {
      short: 100,
      medium: 250,
      long: 500,
    };

    const wordCount = lengthMap[length] || 100;

    const prompt = `
    You are an expert summarization assistant.
    
    Task:
    Read the text between <<< and >>> and produce a concise, faithful summary.

    Requirements:
    - Length: about ${wordCount} words (${length}).
    - Structure: 
      1) One-line-gist (1 sentence). 
      2) One concise paragraph using the remaining words to explain the main ideas.
      3) A "Key points:" section with 4–8 bullet points (each 8–20 words) that highlight the essential facts or takeaways.
    - Focus: capture the central thesis, main arguments, conclusions, and any recommendations. Exclude trivial examples, raw data tables, and details that do not change the core meaning.
    - Style: clear, neutral, direct. Use complete sentences; avoid filler and speculative language.
    - Faithfulness: do not invent facts. If the text does not state something, do not add it. If asked to infer, label it as inference.
    - Language: match the language of the input text.
    - Output: Plain text only; start with TL;DR on one line, then the paragraph, then "Key points:" with bullets. Do NOT include analysis of how you produced the summary.

    Text to summarize:
    <<<
    ${text}
    >>>
    `;

    const result = await model.generateContent(prompt);

    const summary = result.response.text();

    res.json({ summary });
  } catch (err) {
    console.error("Summarization error:", err);
    res.status(500).json({ error: "Summarization failed" });
  }
});

export default router;
