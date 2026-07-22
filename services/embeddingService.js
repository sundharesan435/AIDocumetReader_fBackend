// services/embeddingService.js

let embedderPromise = null;

function getEmbedder() {
  if (!embedderPromise) {
    embedderPromise = (async () => {
      // Dynamic import - require() ku pathila, ESM package-ah async-ah
      // load pannурோm. Idhu ORU தடவை மட்டும் run aagும் (promise cache
      // aaganathunala, next call-la neradiya same promise return aagum).
      const { pipeline } = await import("@xenova/transformers");

      // "feature-extraction" task-ku, sentence-transformers/all-MiniLM-L6-v2
      // model-oda Xenova-converted version (ONNX format) load pannurom.
      // First time call panna, model file (~90MB) download aagi
      // local cache dir-la save aagum. Adhukku apparam offline-ла veala seiyum.
      return pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");
    })();
  }
  return embedderPromise;
}

/**
 * Multiple text chunks-ku vector embeddings generate pannum.
 * @param {string[]} chunks
 * @returns {Promise<number[][]>}
 */
async function embedChunks(chunks) {
  const embedder = await getEmbedder();
  const vectors = [];

  for (const chunk of chunks) {
    // pooling:"mean" - sentence-la irukura ovvoru word/token-oda vector-ah
    // average pannitu, oru single sentence-level vector-ah convert pannum.
    // normalize:true - vector-oda length-ah 1-a scale pannum (cosine
    // similarity search-ku idhu correct-a match aagum).
    const output = await embedder(chunk, { pooling: "mean", normalize: true });

    // output.data oru Float32Array - adha normal JS array-ah convert
    // pannitu, MongoDB-la store panna ready-a vekkurom.
    vectors.push(Array.from(output.data));
  }

  return vectors;
}

/**
 * User oda chat question-ku (query) embedding generate pannum,
 * appuram adha vachu vector search pannuvom.
 * @param {string} query
 * @returns {Promise<number[]>}
 */
async function embedQuery(query) {
  const embedder = await getEmbedder();
  const output = await embedder(query, { pooling: "mean", normalize: true });
  return Array.from(output.data);
}

module.exports = { embedChunks, embedQuery, getEmbedder };

// ---------------------------------------------

// const { HuggingFaceInferenceEmbeddings } = require("@langchain/community/embeddings/hf");

// let embeddingsInstance = null;

// function getEmbeddingsClient() {
//   if (!embeddingsInstance) {
//     embeddingsInstance = new HuggingFaceInferenceEmbeddings({
//       apiKey: process.env.HUGGINGFACE_API_KEY,
//       model: process.env.EMBEDDING_MODEL || "sentence-transformers/all-MiniLM-L6-v2",
//     });
//   }
//   return embeddingsInstance;
// }

// /**
//  * Multiple text chunks-ku vector embeddings generate pannum.
//  * @param {string[]} chunks
//  * @returns {Promise<number[][]>}
//  */
// async function embedChunks(chunks) {
//   const embeddings = getEmbeddingsClient();
//   return embeddings.embedDocuments(chunks);
// }

// /**
//  * User oda chat question-ku (query) embedding generate pannum,
//  * appuram adha vachu vector search pannuvom.
//  * @param {string} query
//  * @returns {Promise<number[]>}
//  */
// async function embedQuery(query) {
//   const embeddings = getEmbeddingsClient();
//   return embeddings.embedQuery(query);
// }

// module.exports = { embedChunks, embedQuery, getEmbeddingsClient };
