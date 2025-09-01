import { PrismaService } from '../prisma/prisma.service';
import { Sm2Service } from '../sm2/sm2.service';
import { Card } from '@prisma/client';
import { ConfigService } from '@nestjs/config';
export declare class CardService {
    private readonly prisma;
    private readonly sm2;
    private readonly configService;
    private openai;
    constructor(prisma: PrismaService, sm2: Sm2Service, configService: ConfigService);
    generateCards(context: string): Promise<void>;
    getNextCardToReview(): Promise<Card | null>;
    reviewCard(cardId: number, quality: number): Promise<Card>;
}
