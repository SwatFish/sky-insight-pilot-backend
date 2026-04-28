import { Injectable } from '@nestjs/common';
import { PrismaService } from "../prisma.service";
import {NoaaService} from "../integrations/noaa/noaa.service";

@Injectable()
export class MetarService {
    constructor(private readonly noaaService: NoaaService) {}

    getMetarByIcao(icao: string) {
        return  this.noaaService.getLatestMetar(icao);
    }


}
