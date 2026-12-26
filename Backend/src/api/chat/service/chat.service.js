import { text } from "express";
import dbconfig from "../../../../db/db.config.js";

// this function is a function written to get the chat conversation history.

import { GoogleGenAI } from "@google/genai";

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

const geminiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
// Giving the API key as an object to the function
async function run() {
  const response = await geminiClient.models.generateContent({
    model: GEMINI_MODEL,
    contents: "Hello. Can you tell me what express is?",
  });

  console.log(response.text);
}
run();

export const getRecentConversations = async (limit = 5) => {
  // validate the limit parameter to ensure it's a positive integer
  const normalizedLimit = Number.parseInt(limit, 10);
  const safeLimit =
    Number.isNaN(normalizedLimit) || normalizedLimit <= 0
      ? 20
      : normalizedLimit;
  const [rows] = await dbconfig.execute(
    `SELECT id, role, content, created_at  FROM conversations ORDER BY id DESC LIMIT ${safeLimit}`,
  );
  return rows.reverse(); // this reverses the order to send it to the AI since rows is mentioned as array
};
const generateAssistantAnswer = async ({ rows, question }) => {
  // Ensure rows is an array to prevent .map() crashes
  const safeRows = Array.isArray(rows) ? rows : [];

  const formattedHistory = safeRows.map((row) => ({
    role: row.role === "assistant" ? "model" : "user",
    parts: [{ text: row.content }],
  }));
  const chat = geminiClient.chats.create({
    model: GEMINI_MODEL,
    history: formattedHistory,
  });

  const result = await chat.sendMessage({ message: question });
  // console.log(result.usageMetadata.totalTokenCount);
  return {
    text: result.text,
    totalTokens: result.usageMetadata.totalTokenCount,
  };
};

export async function createconversationservice(question) {
  try {
    // validate the question input
    if (!question.trim()) {
      const error = new Error("Invalid question input");
      error.status = 400; // Bad Request
      throw error;
    }

    // Grab the recent conversations from the database
    const rows = await getRecentConversations(5);

    // 1. Insert user message into database
    const [result] = await dbconfig.execute(
      "INSERT INTO conversations (role, content) VALUES (?, ?)",
      ["user", question],
    );

    // 2. Generate assistant response
    const { text, totalTokens } = await generateAssistantAnswer({
      rows,
      question,
    });

    // 3. Insert assistant message into database
    const [assistantResult] = await dbconfig.execute(
      "INSERT INTO conversations (role, content) VALUES (?, ?)",
      ["assistant", text],
    );

    // 4. Return formatted data object to controller
    return {
      userConversation: {
        id: result.insertId,
        role: "user",
        content: question,
      },
      assistantConversation: {
        id: assistantResult.insertId,
        role: "assistant",
        content: text,
      },
    };
  } catch (error) {
    throw error;
  }
}
