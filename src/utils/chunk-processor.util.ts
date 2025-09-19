import { get_encoding } from 'tiktoken';

export class ChunkProcessor {
  private static readonly CHUNK_LENGTH = 25;
  private static readonly CHUNK_OVERLAP = 5;

  static splitInChunks(documentText: string): string[] {
    const chunks: string[] = [];
    const encoding = get_encoding('cl100k_base'); // GPT-4 encoding
    
    try {
      // Convert text to tokens
      const tokens = encoding.encode(documentText);
      
      // Create chunks with overlap
      for (let i = 0; i < tokens.length; i += this.CHUNK_LENGTH - this.CHUNK_OVERLAP) {
        const chunkTokens = tokens.slice(i, i + this.CHUNK_LENGTH);
        const chunkText = new TextDecoder().decode(encoding.decode(chunkTokens));
        chunks.push(chunkText);
        
        // Break if we've reached the end
        if (i + this.CHUNK_LENGTH >= tokens.length) {
          break;
        }
      }
    } finally {
      encoding.free();
    }
    
    return chunks;
  }
}