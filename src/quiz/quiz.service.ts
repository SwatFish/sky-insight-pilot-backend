import {BadRequestException, Injectable} from '@nestjs/common';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { UpdateQuizDto } from './dto/update-quiz.dto';
import {PrismaService} from "../prisma.service";
import {CreateQuestionDto} from "./dto/create-question.dto";
import {UpdateQuestionDto} from "./dto/update-question.dto";

@Injectable()
export class QuizService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateQuizDto) {
    return this.prisma.quiz.create({
      data: {
        title: dto.title,
        description: dto.description,
        category: dto.category,
        difficulty: dto.difficulty,
      },
    });
  }

  findAll() {
    return this.prisma.quiz.findMany({
      include: {
        questions: {
          include: {
            options: true,
          },
        },
      },
    });
  }

  findOne(id: number) {
    return `This action returns a #${id} quiz`;
  }

  update(id: number, updateQuizDto: UpdateQuizDto) {
    return `This action updates a #${id} quiz`;
  }

  remove(id: string) {
    return this.prisma.quiz.delete({
      where: { id },
    });
  }

  async addQuestion(quizId: string, dto: CreateQuestionDto) {
    console.log(dto);
    const question = await this.prisma.quizQuestion.create({
      data: {
        text: dto.text,
        explanation: dto.explanation,
        quizId,
        options: {
          create: dto.options.map((opt, index) => ({
            text: opt.text,
            label: opt.id,
            order: index,
          })),
        },
      },
      include: {
        options: true,
      },
    });
    const correct = question.options.find(
        (o) => o.label === dto.correctOptionId
    );

    return this.prisma.quizQuestion.update({
      where: { id: question.id },
      data: {
        correctOptionId: correct?.id,
      },
      include: {
        options: true,
      },
    });
  }

  async deleteQuestion(quizId: string, questionId: string) {
    console.log('deleting..', quizId, questionId);
    const exists = await this.prisma.quizQuestion.findUnique({
      where: { id: questionId }
    });
    console.log(exists);
    return this.prisma.quizQuestion.delete({
      where: {
        id: questionId
      }
    })
  }

  async put(quizId: string, questionId: string, dto: UpdateQuestionDto) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Update de vraag zelf
      await tx.quizQuestion.update({
        where: { id: questionId },
        data: {
          text: dto.text,
          explanation: dto.explanation,
        },
      });

      // 2. Update bestaande opties (HIER komt jouw code)
      for (const option of dto.options) {
        await tx.quizOption.update({
          where: { id: option.id },
          data: {
            label: option.label,
            text: option.text,
          },
        });
      }

      // 3. Zet correctOptionId (blijft geldig want IDs veranderen niet)
      await tx.quizQuestion.update({
        where: { id: questionId },
        data: {
          correctOptionId: dto.correctOptionId,
        },
      });

      // 4. Return met relations
      return tx.quizQuestion.findUnique({
        where: { id: questionId },
        include: {
          options: true,
          correctOption: true,
        },
      });
    });
  }
}
