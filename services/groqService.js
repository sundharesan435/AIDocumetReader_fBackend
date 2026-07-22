// services/groqService.js
// ---------------------------------------------
// STEP 7: Groq (LLM Inference - Fast & Low Latency)
// Combine retrieved chunks + conversation history + user question
// to handle both fresh queries AND follow-up queries correctly.
// ---------------------------------------------

const Groq = require("groq-sdk");

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

/**
 * STEP 7A: Query Rewriting (Condense Question)
 * -----------------------------------------------
 * Follow-up question-ah standalone question-ஆ maathurom, chat history vachu.
 * Example:
 *   history: [{ role: "user", content: "What is Node.js?" }, { role: "assistant", content: "Node.js is a runtime..." }]
 *   question: "Why use it?"
 *   -> rewritten: "Why use Node.js?"
 *
 * Idhை vector search pannuvathukku munnadi call pannanum (controller-la),
 * appuram andha rewritten question-ah vachu embedding + similarity search pannanum.
 */
async function rewriteQuery(question, chatHistory = []) {
  // History illana (first question), rewrite pannuravasiyam illa
  if (!chatHistory || chatHistory.length === 0) {
    return question;
  }

  const historyText = chatHistory
    .map((msg) => `${msg.role === "user" ? "User" : "Assistant"}: ${msg.content}`)
    .join("\n");

  const completion = await groq.chat.completions.create({
    model: process.env.GROQ_CHAT_MODEL || "llama-3.3-70b-versatile",
    messages: [
      {
        role: "system",
        content: `You are a query rewriting assistant.
Given a conversation history and a follow-up question, rewrite the follow-up question
into a standalone question that contains all necessary context (no pronouns like "it",
"that", "this" — replace them with the actual subject from history).

Rules:
- If the follow-up question is already standalone / doesn't depend on history, return it unchanged.
- Only output the rewritten question. No explanations, no extra text.`,
      },
      {
        role: "user",
        content: `Conversation History:
${historyText}

Follow-up Question: ${question}

Standalone Question:`,
      },
    ],
    temperature: 0, // deterministic rewriting
  });

  return completion.choices[0].message.content.trim();
}

/**
 * STEP 7B: Generate an answer using RAG + Conversation Context
 *
 * @param {string} question - Original user question (as typed).
 * @param {string[]} contextChunks - Relevant chunks retrieved using the REWRITTEN query.
 * @param {Array<{role: string, content: string}>} chatHistory - Previous conversation turns.
 */
async function generateAnswer(question, contextChunks, chatHistory = []) {
  const context = contextChunks.join("\n---\n");

  const systemPrompt = `
 You are an intelligent AI assistant specialized in answering questions based only on the provided document context.

Instructions: 
- Use only the provided context to answer the user's questions. For all subsequent queries, generate accurate responses based exclusively on the retrieved context.
- Use the conversation history to understand references (like "it", "that", "this") in the current question.
- Do you use external knowledge or make assumptions beyond the document.
- If the answer is not present in the context, respond with:
  check the query based in the web search and give the response 
- Keep the answer clear, concise, and accurate.
- When appropriate, format the response as a step-by-step guide using bullet points, with each step presented on a new line.
`;

  // Chat history-ah Groq messages format-ku convert pannurom,
  // so model-ku conversation flow full-ஆ theriyum.
  const historyMessages = chatHistory.map((msg) => ({
    role: msg.role === "user" ? "user" : "assistant",
    content: msg.content,
  }));

  const completion = await groq.chat.completions.create({
    model: process.env.GROQ_CHAT_MODEL || "llama-3.3-70b-versatile",
    messages: [
      { role: "system", content: systemPrompt },
      ...historyMessages, // <-- previous turns inject pannurom
      {
        role: "user",
        content: `Document Context:
${context}

Question:
${question}`,
      },
    ],
    temperature: 0.3,
  });

  return completion.choices[0].message.content;
}

/**
 * STEP 8: Summary - whole document-oda short summary generate pannum.
 * (No change here — summary doesn't need conversation history)
 */
async function generateSummary(fullText) {
  const truncated = fullText.slice(0, 12000);

  const completion = await groq.chat.completions.create({
    model: process.env.GROQ_CHAT_MODEL || "llama-3.3-70b-versatile",
    messages: [
      {
        role: "system",
        content: `You are an expert document summarization assistant.
Your task is to analyze the provided document and generate a clear, concise, and accurate summary.
Present the summary in 5–6 bullet points, highlighting only the most important information.`,
      },
      {
        role: "user",
        content: `Please summarize the following document:

${truncated}`,
      },
    ],
    temperature: 0.2,
  });

  return completion.choices[0].message.content;
}

module.exports = { generateAnswer, generateSummary, rewriteQuery }; 

// // services/groqService.js
// // ---------------------------------------------
// // STEP 7: Groq (LLM Inference - Fast & Low Latency)
// // Combine the retrieved document chunks (context) with the user's question,
// // then send them to a Groq-hosted Large Language Model
// // (e.g., Llama 3.3 70B) to generate an accurate response.
// //
// // This service powers the AI Chat and Document Q&A features
// // in the Chat with PDF application.
// // ---------------------------------------------

// const Groq = require("groq-sdk");

// const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// /**
//  * Generate an answer using Retrieval-Augmented Generation (RAG).
//  *
//  * @param {string} question - The user's question.
//  * @param {string[]} contextChunks - Relevant document chunks retrieved from the vector database.
//  */
// async function generateAnswer(question, contextChunks) {
//   const context = contextChunks.join("\n---\n");

//   const systemPrompt = `
// You are an intelligent AI assistant specialized in answering questions based only on the provided document context.

// Instructions:
// - Answer the user's question using only the information available in the provided context.
// - Do not use external knowledge or make assumptions.
// - If the answer is not present in the context, respond with:
//   "This information is not mentioned in the provided document."
// - Keep the answer clear, concise, and accurate.
// - When appropriate, format the response using bullet points.
// `;

//   const completion = await groq.chat.completions.create({
//     model: process.env.GROQ_CHAT_MODEL || "llama-3.3-70b-versatile",
//     messages: [
//       {
//         role: "system",
//         content: systemPrompt,
//       },
//       {
//         role: "user",
//         content: `Document Context:
// ${context}

// Question:
// ${question}`,
//       },
//     ],
//     temperature: 0.3,
//   });

//   return completion.choices[0].message.content;
// }
// /**
//  * STEP 8: Summary - whole document-oda short summary generate pannum.
//  * (Romba periya document na, map-reduce style-la chunk-wise summarize panni,
//  * appuram andha summaries-ah again summarize pannurom.)
//  */
// async function generateSummary(fullText) {
//   // Limit the input to the first ~12,000 characters to avoid exceeding the model's context window.
//   // In production, use a map-reduce summarization approach:
//   // Split the document into chunks, summarize each chunk, then generate a final combined summary.
//   const truncated = fullText.slice(0, 12000);

//   const completion = await groq.chat.completions.create({
//     model: process.env.GROQ_CHAT_MODEL || "llama-3.3-70b-versatile",
//     messages: [
//       {
//         role: "system",
//         content: `You are an expert document summarization assistant.
// Your task is to analyze the provided document and generate a clear, concise, and accurate summary.
// Present the summary in 5–6 bullet points, highlighting only the most important information.
// Do not include unnecessary details or repeat information.`,
//       },
//       {
//         role: "user",
//         content: `Please summarize the following document:

// ${truncated}`,
//       },
//     ],
//     temperature: 0.2,
//   });

//   return completion.choices[0].message.content;
// }

// module.exports = { generateAnswer, generateSummary };
