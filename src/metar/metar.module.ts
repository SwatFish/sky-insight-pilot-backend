import { Module } from '@nestjs/common';
import { MetarService } from './metar.service';
import { MetarController } from './metar.controller';
import { NoaaModule } from '../integrations/noaa/noaa.module';

@Module({
  imports: [NoaaModule],
  controllers: [MetarController],
  providers: [MetarService],
})
export class MetarModule {}
