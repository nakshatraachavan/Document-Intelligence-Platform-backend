import { Injectable } from '@nestjs/common';
import { ChromaClient } from 'chromadb';
import OpenAI from 'openai';

@Injectable()
export class ChromaService {
  private client: ChromaClient;
  private documentCollection: any;
  private documentChunkCollection: any;
  private openai: OpenAI;

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  async onModuleInit() {
    // Initialize ChromaDB client
    this.client = new ChromaClient({
      path: `http://${process.env.CHROMA_HOST || 'localhost'}:${process.env.CHROMA_PORT || 8000}`,
    });

    try {
      // Create or get collections without embedding function
      this.documentCollection = await this.client.getOrCreateCollection({
        name: 'documents',
      });

      this.documentChunkCollection = await this.client.getOrCreateCollection({
        name: 'document_chunks',
      });
    } catch (error) {
      console.error('ChromaDB initialization error:', error);
    }
  }

  private async createEmbedding(text: string): Promise<number[]> {
    try {
      const response = await this.openai.embeddings.create({
        model: 'text-embedding-3-small', // cost-effective and latest model
        input: text,
      });

      return response.data[0].embedding;
    } catch (error) {
      console.error('Error creating embedding:', error);
      throw error;
    }
  }

  async addDocument(name: string, totalPages: number) {
    const embedding = await this.createEmbedding(name);

    const result = await this.documentCollection.add({
      documents: [name],
      metadatas: [{ name, totalPages }],
      embeddings: [embedding],
      ids: [`doc_${Date.now()}`],
    });

    return result.ids[0];
  }

  async addChunk(documentId: string, chunkNumber: number, chunkText: string) {
    const embedding = await this.createEmbedding(chunkText);

    await this.documentChunkCollection.add({
      documents: [chunkText],
      metadatas: [{ documentId, chunkNumber }],
      embeddings: [embedding],
      ids: [`chunk_${documentId}_${chunkNumber}`],
    });
  }
}
