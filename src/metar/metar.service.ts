import { Injectable, NotFoundException } from '@nestjs/common';
import { NoaaService } from '../integrations/noaa/noaa.service';
import { MetarFormatter } from './metar-formatter';

@Injectable()
export class MetarService {
  constructor(private readonly noaaService: NoaaService) {}

  async getMetarByIcao(icao: string) {
    const noaaResponse = await this.noaaService.getLatestMetar(icao);

    if (!noaaResponse) {
      throw new NotFoundException(`No METAR found for ICAO ${icao}`);
    }

    return MetarFormatter.format(noaaResponse);
  }
}
