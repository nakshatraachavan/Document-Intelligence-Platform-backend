import * as fs from 'fs';
import * as pdfParse from 'pdf-parse';
import * as mammoth from 'mammoth';
import { BadRequestException } from '@nestjs/common';

export class FileProcessor {
  static async processFile(filePath: string, mimeType: string): Promise<string> {
    try {
      switch (mimeType) {
        case 'text/plain':
          return fs.readFileSync(filePath, 'utf-8');
        
        case 'application/pdf':
          const pdfBuffer = fs.readFileSync(filePath);
          const pdfData = await pdfParse(pdfBuffer);
          return pdfData.text;
        
        case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
          const docxBuffer = fs.readFileSync(filePath);
          const docxResult = await mammoth.extractRawText({ buffer: docxBuffer });
          return docxResult.value;
        
        default:
          throw new BadRequestException('Unsupported file type');
      }
    } catch (error) {
      throw new BadRequestException(`Error processing file: ${error.message}`);
    }
  }

  static calculateTotalPages(text: string, mimeType: string): number {
    // Simple page estimation based on character count
    const avgCharactersPerPage = 2000;
    return Math.ceil(text.length / avgCharactersPerPage);
  }
}