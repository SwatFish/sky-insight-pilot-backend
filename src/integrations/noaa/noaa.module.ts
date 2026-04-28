import { Module } from '@nestjs/common';
import { NoaaService } from './noaa.service';

@Module({
    providers: [NoaaService],
    exports: [NoaaService],
})
export class NoaaModule {}