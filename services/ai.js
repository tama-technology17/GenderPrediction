import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config();

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const MODEL = process.env.MODEL || "openai/gpt-oss-20b";

/**
 * Call Groq API to predict gender from name
 * @param {string} name - Normalized name
 * @returns {Promise<{name: string, gender: string, confidence: number}>}
 */
export async function predictGenderWithAI(name) {
  const prompt = `You are a gender prediction engine.

Given a first name, predict the most likely gender.

Rules:
- Return ONLY valid JSON, no markdown, no explanation.
- gender must be one of: male, female, unknown
- confidence is a number between 0 and 1

Example:
{"name":"andi","gender":"male","confidence":0.97}

Name: ${name}`;

  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content:
            "You are a gender prediction engine. Return only JSON. Do not explain.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      model: MODEL,
      temperature: 0.1,
      max_tokens: 100,
      response_format: { type: "json_object" },
    });

    const content = chatCompletion.choices[0]?.message?.content;
    if (!content) {
      throw new Error("Empty response from AI");
    }

    const parsed = JSON.parse(content);

    // Validate response structure
    if (!parsed.gender || !["male", "female", "unknown"].includes(parsed.gender)) {
      parsed.gender = "unknown";
    }

    if (typeof parsed.confidence !== "number" || parsed.confidence < 0 || parsed.confidence > 1) {
      parsed.confidence = 0.5;
    }

    return {
      name: name,
      gender: parsed.gender,
      confidence: Number(parsed.confidence.toFixed(2)),
    };
  } catch (error) {
    console.error("Groq API error:", error.message);
    throw error;
  }
}
