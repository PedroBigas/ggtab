import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';

/** Global porque quase todos os módulos usam o banco. */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
