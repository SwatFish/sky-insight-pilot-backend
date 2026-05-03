import { Test, TestingModule } from '@nestjs/testing';
import { MetarController } from './metar.controller';
import { MetarService } from './metar.service';

describe.skip('MetarController', () => {
  let controller: MetarController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MetarController],
      providers: [MetarService],
    }).compile();

    controller = module.get<MetarController>(MetarController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
