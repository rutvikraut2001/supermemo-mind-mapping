import { Test, TestingModule } from '@nestjs/testing';
import { Sm2Service } from './sm2.service';

describe('Sm2Service', () => {
  let service: Sm2Service;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [Sm2Service],
    }).compile();

    service = module.get<Sm2Service>(Sm2Service);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
