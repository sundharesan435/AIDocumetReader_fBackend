// services/chunkingService.js
// ---------------------------------------------
// STEP 3: Chunking
// Full document text-ah oru periya string-ah vaichuku embedding pannunu poyita,
// LLM context window mudinja pogum + retrieval accuracy kammiyaagum.
//
// Adhunala, text-ah chinna chinna "chunks"-ah split pannurom (e.g. 1000 characters),
// with some "overlap" (e.g. 150 characters) - so oru chunk end aagira idathula
// irukura context, next chunk start-la kuda konjam repeat aagum. Idhu meaning
// break aagama irukum-nu ensure pannum.
//
// LangChain oda RecursiveCharacterTextSplitter use pannalam, illana
// idhu maadhiri simple custom splitter kuda podhum.
// ---------------------------------------------

const { RecursiveCharacterTextSplitter } = require("langchain/text_splitter");

/**
 * Text-ah overlapping chunks-ah split pannum.
 * @param {string} text - full extracted document text
 * @param {object} opts
 * @returns {Promise<string[]>}
 */
async function chunkText(text, opts = {}) {
  const { chunkSize = 1000, chunkOverlap = 150 } = opts;

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize,
    chunkOverlap,
    separators: ["\n\n", "\n", ". ", " ", ""], // paragraph -> sentence -> word level
  });

  const chunks = await splitter.splitText(text);

  // Empty/very short chunks-ah filter pannurom (noise reduce panna)
  return chunks.map((c) => c.trim()).filter((c) => c.length > 20);
}

module.exports = { chunkText };
