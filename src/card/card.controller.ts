import {
  Controller,
  Get,
  Param,
  Post,
  Put,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CardService } from './card.service';

@Controller('cards')
export class CardController {
  constructor(private readonly cardService: CardService) {}

  @Post('generate')
  @UseInterceptors(FileInterceptor('file'))
  async generateCards(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    const context = file.buffer.toString('utf-8');
    await this.cardService.generateCards(context);
    return { message: 'Card generation started' };
  }

  @Get('next')
  async getNextCardToReview() {
    return this.cardService.getNextCardToReview();
  }

  @Put(':id/review')
  async reviewCard(@Param('id') id: string, @Param('quality') quality: string) {
    return this.cardService.reviewCard(parseInt(id, 10), parseInt(quality, 10));
  }
}
