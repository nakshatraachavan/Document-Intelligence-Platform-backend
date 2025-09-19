import { Module } from '@nestjs/common';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';
import { PrismaService } from '../database/prisma.service';
import { ChromaService } from '../database/chroma.service';

@Module({
  controllers: [DocumentsController],
  providers: [DocumentsService, PrismaService, ChromaService],
})
export class DocumentsModule {}