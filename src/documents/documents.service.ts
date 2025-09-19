import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { ChromaService } from '../database/chroma.service';
import { FileProcessor } from '../utils/fire-processor.util';
import { ChunkProcessor } from '../utils/chunk-processor.util';

@Injectable()
export class DocumentsService {
  constructor(
    private prisma: PrismaService,
    private chroma: ChromaService,
  ) {}

  async uploadDocument(file: Express.Multer.File, name: string) {
    try {
      // 1. Process the file content
      const content = await FileProcessor.processFile(file.path, file.mimetype);
      const totalPages = FileProcessor.calculateTotalPages(content, file.mimetype);

      // 2. Split content into chunks
      const chunks = ChunkProcessor.splitInChunks(content);

      // 3. Store document in ChromaDB
      const chromaId = await this.chroma.addDocument(name, totalPages);

      // 4. Store chunks in ChromaDB
      for (let i = 0; i < chunks.length; i++) {
        await this.chroma.addChunk(chromaId, i + 1, chunks[i]);
      }

      // 5. Store metadata in PostgreSQL
      const document = await this.prisma.document.create({
        data: {
          name,
          chromaId,
          totalPages,
          filePath: file.path,
          fileSize: file.size,
          mimeType: file.mimetype,
        },
      });

      return {
        success: true,
        message: 'Document uploaded successfully',
        data: {
          id: document.id,
          name: document.name,
          totalChunks: chunks.length,
          totalPages,
        },
      };
    } catch (error) {
      throw new Error(`Document upload failed: ${error.message}`);
    }
  }

  async getAllDocuments() {
    return this.prisma.document.findMany({
      select: {
        id: true,
        name: true,
        totalPages: true,
        fileSize: true,
        mimeType: true,
        uploadedAt: true,
      },
    });
  }

  async getDocumentById(id: number) {
    return this.prisma.document.findUnique({
      where: { id },
    });
  }

  async deleteDocument(id: number) {
    // Implementation for deletion (for later phases)
    const document = await this.prisma.document.findUnique({ where: { id } });
    if (!document) {
      throw new Error('Document not found');
    }

    // Delete from PostgreSQL
    await this.prisma.document.delete({ where: { id } });

    return { success: true, message: 'Document deleted successfully' };
  }
}