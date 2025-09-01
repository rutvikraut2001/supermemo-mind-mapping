import { Module } from '@nestjs/common';
import { CardService } from './card.service';
import { CardController } from './card.controller';
import { Sm2Module } from '../sm2/sm2.module';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [Sm2Module, PrismaModule],
  providers: [CardService],
  controllers: [CardController],
})
export class CardModule {}
