import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Sm2Service } from '../sm2/sm2.service';
import { Card } from '@prisma/client';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { GeneratedCardDto } from './dto/create-card.dto';

@Injectable()
export class CardService {
  private openai: OpenAI;

  constructor(
    private readonly prisma: PrismaService,
    private readonly sm2: Sm2Service,
    private readonly configService: ConfigService,
  ) {
    this.openai = new OpenAI({
      apiKey: this.configService.get<string>('OPENROUTER_API_KEY'),
      baseURL: 'https://openrouter.ai/api/v1',
    });
  }

  async generateCards(context: string): Promise<void> {
    const response = await this.openai.chat.completions.create({
      model: 'openai/gpt-oss-120b:free',
      messages: [
        {
          role: 'system',
          content:
            "You are a helpful assistant that generates flashcards in JSON format. Each flashcard should have a 'question' and a short 'answer' (a single word or a short phrase, not a full sentence). The output should be only the JSON array of cards, with no other text or explanation.",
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

      // The model might return the JSON inside a markdown code block.
      // Let's try to extract it.
      const jsonRegex = /```json\s*([\s\S]*?)\s*```/;
      const match = messageContent.match(jsonRegex);

      if (match && match[1]) {
        jsonString = match[1];
      }

      try {
        const generatedCards = JSON.parse(jsonString) as GeneratedCardDto[];

        for (const card of generatedCards) {
          await this.prisma.card.create({
            data: {
              question: card.question,
              answer: card.answer,
              context: context,
            },
          });
        }
      } catch (error) {
        console.error(
          'Failed to parse JSON from model response:',
          messageContent,
        );
        // Optionally, re-throw or handle the error appropriately
        throw new Error(
          'Failed to parse flashcards from the generated response.',
        );
      }
    }
  }

  async getNextCardToReview(): Promise<Card | null> {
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

  async reviewCard(cardId: number, quality: number): Promise<Card> {
    const card = await this.prisma.card.findUnique({ where: { id: cardId } });
    if (!card) {
      throw new Error('Card not found');
    }

    const { repetitions, easeFactor, interval } = this.sm2.calculate(
      quality,
      card.repetition,
      card.easeFactor,
      card.interval,
    );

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
}
