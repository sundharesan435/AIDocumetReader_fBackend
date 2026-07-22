// services/vectorSearchService.js
// ---------------------------------------------
// STEP 5: MongoDB Atlas Vector Search
// Embeddings (vectors) ah MongoDB Atlas collection-la store pannurom, appuram
// Atlas oda "$vectorSearch" aggregation stage use panni, oru query vector-oda
// closest matching chunks-ah (cosine similarity) fetch pannurom.
//
// IMPORTANT: Atlas UI la கீழ் கண்ட மாதிரி oru Vector Search Index create panna vendum:
// {
//   "fields": [
//     {
//       "type": "vector",
//       "path": "embedding",
//       "numDimensions": 384,
//       "similarity": "cosine"
//     },
//     { "type": "filter", "path": "documentId" }
//   ]
// }
// ---------------------------------------------

const mongoose = require("mongoose");

// Chunk schema - text + its vector embedding + which document it belongs to
const chunkSchema = new mongoose.Schema({
  documentId: { type: String, required: true, index: true },
  userId: { type: String, required: true },
  text: { type: String, required: true },
  embedding: { type: [Number], required: true },
  chunkIndex: { type: Number },
});

const ChunkModel = mongoose.models.DocumentChunk ||
   mongoose.model(
    "DocumentChunk",
    chunkSchema,
    process.env.MONGODB_COLLECTION || "document_chunks"
  );

/**
 * Chunks + embeddings-ah MongoDB Atlas-la save pannum.
 */
async function storeChunks({ documentId, userId, chunks, vectors }) {
  const docs = chunks.map((text, i) => ({
    documentId,
    userId,
    text,
    embedding: vectors[i],
    chunkIndex: i,
  }));

  await ChunkModel.insertMany(docs);
  return docs.length;
}

/**
 * Atlas $vectorSearch use panni, query-oda semantically similar
 * top-K chunks-ah fetch pannum. (RAG-oda "Retrieval" step)
 */
async function similaritySearch({ documentId, queryVector, topK = 5 }) { 
  console.log("documentId",documentId)
    console.log("queryVector ========== ",queryVector)

  const results = await ChunkModel.aggregate([
    {
      $vectorSearch: {
        index: process.env.MONGODB_VECTOR_INDEX || "vector_index",
        path: "embedding",
        queryVector,
        numCandidates: 100,
        limit: topK,
        filter: { documentId },
      },
    },
    {
      $project: {
        text: 1,
        chunkIndex: 1,
        score: { $meta: "vectorSearchScore" },
      },
    },
  ]); 
  console.log("results", results) 


  return results;
}

module.exports = { ChunkModel, storeChunks, similaritySearch };
