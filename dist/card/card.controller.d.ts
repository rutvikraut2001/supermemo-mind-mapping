import { CardService } from './card.service';
export declare class CardController {
    private readonly cardService;
    constructor(cardService: CardService);
    generateCards(file: Express.Multer.File): Promise<{
        message: string;
    }>;
    getNextCardToReview(): Promise<{
        id: number;
        question: string;
        answer: string;
        context: string | null;
        interval: number;
        repetition: number;
        easeFactor: number;
        createdAt: Date;
        updatedAt: Date;
        dueDate: Date;
    } | null>;
    reviewCard(id: string, quality: string): Promise<{
        id: number;
        question: string;
        answer: string;
        context: string | null;
        interval: number;
        repetition: number;
        easeFactor: number;
        createdAt: Date;
        updatedAt: Date;
        dueDate: Date;
    }>;
}
