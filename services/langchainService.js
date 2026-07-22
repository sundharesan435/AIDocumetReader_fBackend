// services/langchainService.js
// ---------------------------------------------
// STEP 6: LangChain.js
// Idhu oru "orchestration layer" - embedding, vector search, and LLM call
// ellam sethu oru clean "RAG pipeline"-ah expose pannum. Manual-a ovvoru
// service-ah call panradhukku pathila, LangChain oda MongoDBAtlasVectorSearch
// + RetrievalQAChain use panni same velaya thooya way-la pannalaam.
//
// Idhu file rendu approach kaamikum:
//   1) Manual pipeline (embeddingService + vectorSearchService + groqService)
//      - already work aaguthu, full control kedaikum (services/ files use pannalam)
//   2) LangChain oda high-level abstraction (idhu file)
//      - konjam quick-a RAG chain build panna help pannum
// ---------------------------------------------

const { MongoDBAtlasVectorSearch } = require("@langchain/mongodb");
const { ChatGroq } = require("@langchain/groq");
const { RunnableSequence, RunnablePassthrough } = require("@langchain/core/runnables");
const { StringOutputParser } = require("@langchain/core/output_parsers");
const { PromptTemplate } = require("@langchain/core/prompts");
const { getEmbeddingsClient } = require("./embeddingService");
const mongoose = require("mongoose");

/**
 * MongoDB Atlas-ah LangChain vector store-ah wrap panni return pannum.
 */
function getVectorStore() {
  const collection = mongoose.connection.collection(
    process.env.MONGODB_COLLECTION || "document_chunks"
  );

  return new MongoDBAtlasVectorSearch(getEmbeddingsClient(), {
    collection,
    indexName: process.env.MONGODB_VECTOR_INDEX || "vector_index",
    textKey: "text",
    embeddingKey: "embedding",
  });
}

/**
 * Oru document-ku specific RAG chain build   pannum - retriever (top-K similar
 * chunks) + prompt template + Groq LLM + output parser ellam sequence-ah join pannurom.
 */
async function buildRagChain(documentId) {
  const vectorStore = getVectorStore();

  const retriever = vectorStore.asRetriever({
    k: 5,
    filter: { documentId },
  });

  const llm = new ChatGroq({
    apiKey: process.env.GROQ_API_KEY,
    model: process.env.GROQ_CHAT_MODEL || "llama-3.3-70b-versatile",
    temperature: 0.3,
  });

  const prompt = PromptTemplate.fromTemplate(`
Neeyum oru PDF assistant. Kudukapadura context vachu mattum question-ku answer pannu.
Context la illama irundha, "Idhu document-la illa"-nu clear-a sollu.

Context:
{context}

Question: {question}
`);

  // RunnableSequence: retriever -> format context -> prompt -> llm -> string output
  const chain = RunnableSequence.from([
    {
      context: async (input) => {
        const docs = await retriever.invoke(input.question);
        return docs.map((d) => d.pageContent).join("\n---\n");
      },
      question: new RunnablePassthrough().pick("question"),
    },
    prompt,
    llm,
    new StringOutputParser(),
  ]);

  return chain;
}

module.exports = { getVectorStore, buildRagChain };
