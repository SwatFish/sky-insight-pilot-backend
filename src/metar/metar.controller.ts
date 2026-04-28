import {Controller, Get, Param} from '@nestjs/common';
import { MetarService } from './metar.service';

@Controller('metar')
export class MetarController {
  constructor(private readonly metarService: MetarService) {}

  @Get(':icao')
  async getMetarByIcao(@Param('icao') icao: string) {
       return await this.metarService.getMetarByIcao(icao);
    }
}
