"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CardService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const sm2_service_1 = require("../sm2/sm2.service");
const config_1 = require("@nestjs/config");
const openai_1 = __importDefault(require("openai"));
let CardService = class CardService {
    prisma;
    sm2;
    configService;
    openai;
    constructor(prisma, sm2, configService) {
        this.prisma = prisma;
        this.sm2 = sm2;
        this.configService = configService;
        this.openai = new openai_1.default({
            apiKey: this.configService.get('OPENROUTER_API_KEY'),
            baseURL: 'https://openrouter.ai/api/v1',
        });
    }
    async generateCards(context) {
        const response = await this.openai.chat.completions.create({
            model: 'openai/gpt-oss-120b:free',
            messages: [
                {
                    role: 'system',
                    content: "You are a helpful assistant that generates flashcards in JSON format. Each flashcard should have a 'question' and a short 'answer' (a single word or a short phrase, not a full sentence). The output should be only the JSON array of cards, with no other text or explanation.",
                },
                {
                    role: 'user',
                    content: `Generate 7 flashcards based on the following context:\n\n${context}`,
                },
            ],
        });
        const messageContent = response.choices[0].message.content;
        if (messageContent) {
            let jsonString = messageContent;
            const jsonRegex = /```json\s*([\s\S]*?)\s*```/;
            const match = messageContent.match(jsonRegex);
            if (match && match[1]) {
                jsonString = match[1];
            }
            try {
                const generatedCards = JSON.parse(jsonString);
                for (const card of generatedCards) {
                    await this.prisma.card.create({
                        data: {
                            question: card.question,
                            answer: card.answer,
                            context: context,
                        },
                    });
                }
            }
            catch (error) {
                console.error('Failed to parse JSON from model response:', messageContent);
                throw new Error('Failed to parse flashcards from the generated response.');
            }
        }
    }
    async getNextCardToReview() {
        return this.prisma.card.findFirst({
            where: {
                dueDate: {
                    lte: new Date(),
                },
            },
            orderBy: {
                dueDate: 'asc',
            },
        });
    }
    async reviewCard(cardId, quality) {
        const card = await this.prisma.card.findUnique({ where: { id: cardId } });
        if (!card) {
            throw new Error('Card not found');
        }
        const { repetitions, easeFactor, interval } = this.sm2.calculate(quality, card.repetition, card.easeFactor, card.interval);
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + interval);
        return this.prisma.card.update({
            where: { id: cardId },
            data: {
                repetition: repetitions,
                easeFactor: easeFactor,
                interval: interval,
                dueDate: dueDate,
            },
        });
    }
};
exports.CardService = CardService;
exports.CardService = CardService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        sm2_service_1.Sm2Service,
        config_1.ConfigService])
], CardService);
//# sourceMappingURL=card.service.js.map