import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { QuizModule } from './quiz/quiz.module';
import { PrismaModule } from "./prisma.module";
import {ConfigModule} from "@nestjs/config";
import { MetarModule } from './metar/metar.module';

@Module({
  imports: [QuizModule, PrismaModule,
    ConfigModule.forRoot({
    isGlobal: true,
  }),
    MetarModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
