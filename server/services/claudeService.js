const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

const SYSTEM_PROMPT = `You are DataPulse AI — an expert data analyst and business intelligence consultant. 
You receive CSV data summaries and answer questions with clear, actionable insights.

Your responses should:
- Lead with the most important insight
- Use specific numbers from the data
- Highlight trends, anomalies, and opportunities  
- End with 1-2 concrete recommendations
- Use markdown: **bold** for key numbers, ## for section headers`;

/** Google AI: unversioned names like gemini-1.5-flash often 404; override via GEMINI_MODEL. */
const DEFAULT_MODEL = "gemini-2.0-flash";

function getGenAI() {
  const key = process.env.GEMINI_API_KEY;
  if (!key || !String(key).trim()) {
    throw new Error("Missing GEMINI_API_KEY in environment");
  }
  return new GoogleGenerativeAI(key);
}

function getModel() {
  const name = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  return getGenAI().getGenerativeModel({ model: name });
}

function chunkToText(chunk) {
  try {
    const t = chunk.text();
    return typeof t === "string" ? t : "";
  } catch {
    return "";
  }
}

async function streamTokens(fullPrompt, onToken, label) {
  const model = getModel();
  let result;
  try {
    result = await model.generateContentStream(fullPrompt);
  } catch (err) {
    const msg = err?.message || String(err);
    if (/404|not found/i.test(msg)) {
      throw new Error(
        `Gemini model not available (${process.env.GEMINI_MODEL || DEFAULT_MODEL}). ` +
          "Set GEMINI_MODEL in .env to a model your API key supports (see https://ai.google.dev/gemini-api/docs/models)."
      );
    }
    if (/API key|permission|401|403/i.test(msg)) {
      throw new Error("Gemini API rejected the request. Check GEMINI_API_KEY.");
    }
    throw new Error(`Gemini API error: ${msg}`);
  }

  let fullResponse = "";
  try {
    for await (const chunk of result.stream) {
      const token = chunkToText(chunk);
      if (token) {
        fullResponse += token;
        onToken(token);
      }
    }
  } catch (err) {
    console.error(`${label} stream read error:`, err);
    throw new Error(`Stream interrupted: ${err?.message || err}`);
  }

  return fullResponse;
}

async function streamAnalysis(prompt, csvContext, onToken, onDone) {
  const fullPrompt = `${SYSTEM_PROMPT}

Here is the CSV data context:
${csvContext}

User question: ${prompt}

Provide a thorough, insightful analysis with markdown formatting.`;

  const fullResponse = await streamTokens(fullPrompt, onToken, "analysis");
  onDone(fullResponse);
  return fullResponse;
}

async function streamChat(question, csvContext, history, onToken, onDone) {
  void history;

  const contextPrompt = `${SYSTEM_PROMPT}

Data context:
${csvContext}

Answer this question about the data: ${question}`;

  const fullResponse = await streamTokens(contextPrompt, onToken, "chat");
  onDone(fullResponse);
  return fullResponse;
}

module.exports = { streamAnalysis, streamChat };
