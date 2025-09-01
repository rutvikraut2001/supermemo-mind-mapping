import { Injectable } from '@nestjs/common';

@Injectable()
export class Sm2Service {
  calculate(
    quality: number,
    repetitions: number,
    easeFactor: number,
    interval: number,
  ): { repetitions: number; easeFactor: number; interval: number } {
    if (quality < 3) {
      repetitions = 0;
      interval = 1;
    } else {
      easeFactor =
        easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
      if (easeFactor < 1.3) {
        easeFactor = 1.3;
      }

      if (repetitions === 0) {
        interval = 1;
      } else if (repetitions === 1) {
        interval = 6;
      } else {
        interval = Math.round(interval * easeFactor);
      }
      repetitions++;
    }

    return { repetitions, easeFactor, interval };
  }
}
