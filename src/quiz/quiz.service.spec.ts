import { Test, TestingModule } from '@nestjs/testing';
import { QuizService } from './quiz.service';
import { PrismaService } from '../prisma.service';
import { prismaMock } from '../../test/prisma/prisma.mock';
import {
  CreateQuizDto,
  QuizCategoryDto,
  QuizDifficultyDto,
} from './dto/create-quiz.dto';
import { NotFoundException } from '@nestjs/common';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { QuizOption, QuizQuestion } from '@prisma/client';
import { CreateQuestionDto } from './dto/create-question.dto';

describe('QuizService', () => {
  let service: QuizService;

  beforeEach(async () => {
    jest.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        QuizService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
      ],
    }).compile();

    service = module.get<QuizService>(QuizService);
  });

  it('Fetching all quizzes should fetch questions', async () => {
    const quizzes = [
      {
        id: 'quiz-1',
        title: 'Test quiz',
        questions: [],
      },
    ];

    prismaMock.quiz.findMany.mockResolvedValue(quizzes);

    const result = await service.findAll();
    expect(prismaMock.quiz.findMany).toHaveBeenCalledWith({
      include: {
        questions: {
          include: {
            options: true,
          },
        },
      },
    });
    expect(result).toEqual(quizzes);
  });

  it('should create a quiz and save it', async () => {
    const quizMock: CreateQuizDto = {
      title: 'quiz-title',
      description: 'quiz-decription',
      category: QuizCategoryDto.METEOROLOGY,
      difficulty: QuizDifficultyDto.BEGINNER,
    };

    const createdQuiz = {
      id: 'quiz-1',
      ...quizMock,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    prismaMock.quiz.create.mockResolvedValue(createdQuiz);
    const result = await service.create(quizMock);
    expect(prismaMock.quiz.create).toHaveBeenCalledWith({ data: quizMock });
    expect(result).toEqual(createdQuiz);
    expect(prismaMock.quiz.create).toHaveBeenCalledTimes(1);
  });

  it('should remove a quiz when deleted', async () => {
    const id = 'mock-id';
    await service.remove(id);
    expect(prismaMock.quiz.delete).toHaveBeenCalledWith({
      where: { id },
    });
  });

  it('should remove a question from a quiz', async () => {
    const quizId = 'quizId';
    const questionId = 'questionId';

    const question = {
      id: questionId,
      quizId,
      text: 'Vraag',
      explanation: 'Uitleg',
      order: 0,
      correctOptionId: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    prismaMock.quizQuestion.findFirst.mockResolvedValue(question);
    prismaMock.quizQuestion.delete.mockResolvedValue(question);
    const result = await service.deleteQuestion(quizId, questionId);
    expect(prismaMock.quizQuestion.findFirst).toHaveBeenCalledWith({
      where: {
        id: questionId,
        quizId: quizId,
      },
    });

    expect(prismaMock.quizQuestion.delete).toHaveBeenCalledWith({
      where: {
        id: questionId,
      },
    });

    expect(result).toEqual(question);
  });

  it('should throw if question does not exist for the quiz', async () => {
    const quizId = 'quiz-1';
    const questionId = 'question-1';

    prismaMock.quizQuestion.findFirst.mockResolvedValue(null);

    await expect(service.deleteQuestion(quizId, questionId)).rejects.toThrow(
      'Question not found for this quiz',
    );

    expect(prismaMock.quizQuestion.delete).not.toHaveBeenCalled();
  });

  it('should update a question with its options and correctOptionId', async () => {
    const quizId = 'quiz-1';
    const questionId = 'question-1';

    const dto: UpdateQuestionDto = {
      text: 'Nieuwe vraag',
      explanation: 'Nieuwe uitleg',
      correctOptionId: 'option-1',
      options: [
        {
          id: 'option-1',
          label: 'A',
          text: 'Antwoord A',
        },
        {
          id: 'option-2',
          label: 'B',
          text: 'Antwoord B',
        },
      ],
    };

    const existingQuestion = {
      id: questionId,
      quizId,
    };

    const updatedQuestion = {
      id: questionId,
      quizId,
      text: dto.text,
      explanation: dto.explanation,
      correctOptionId: dto.correctOptionId,
      options: dto.options,
      correctOption: dto.options[0],
    };

    prismaMock.$transaction.mockImplementation(
      async <T>(
        callback: (tx: typeof prismaMock) => Promise<T>,
      ): Promise<T> => {
        return callback(prismaMock);
      },
    );
    prismaMock.quizQuestion.findFirst.mockResolvedValue(existingQuestion);
    prismaMock.quizQuestion.findUnique.mockResolvedValue(updatedQuestion);

    const result = await service.put(quizId, questionId, dto);

    expect(prismaMock.$transaction).toHaveBeenCalledTimes(1);

    expect(prismaMock.quizQuestion.findFirst).toHaveBeenCalledWith({
      where: {
        id: questionId,
        quizId,
      },
    });

    expect(prismaMock.quizQuestion.update).toHaveBeenNthCalledWith(1, {
      where: { id: questionId },
      data: {
        text: dto.text,
        explanation: dto.explanation,
      },
    });

    expect(prismaMock.quizOption.update).toHaveBeenCalledTimes(2);

    expect(prismaMock.quizOption.update).toHaveBeenNthCalledWith(1, {
      where: { id: 'option-1' },
      data: {
        label: 'A',
        text: 'Antwoord A',
      },
    });

    expect(prismaMock.quizOption.update).toHaveBeenNthCalledWith(2, {
      where: { id: 'option-2' },
      data: {
        label: 'B',
        text: 'Antwoord B',
      },
    });

    expect(prismaMock.quizQuestion.update).toHaveBeenNthCalledWith(2, {
      where: { id: questionId },
      data: {
        correctOptionId: dto.correctOptionId,
      },
    });

    expect(prismaMock.quizQuestion.findUnique).toHaveBeenCalledWith({
      where: { id: questionId },
      include: {
        options: true,
        correctOption: true,
      },
    });

    expect(result).toEqual(updatedQuestion);
  });

  it('should throw NotFoundException if question does not belong to quiz', async () => {
    const quizId = 'quiz-1';
    const questionId = 'question-1';

    const dto: UpdateQuestionDto = {
      text: 'Nieuwe vraag',
      explanation: 'Nieuwe uitleg',
      correctOptionId: 'option-1',
      options: [],
    };

    prismaMock.$transaction.mockImplementation(
      async <T>(
        callback: (tx: typeof prismaMock) => Promise<T>,
      ): Promise<T> => {
        return callback(prismaMock);
      },
    );

    prismaMock.quizQuestion.findFirst.mockResolvedValue(null);

    await expect(service.put(quizId, questionId, dto)).rejects.toThrow(
      NotFoundException,
    );

    expect(prismaMock.quizQuestion.findFirst).toHaveBeenCalledWith({
      where: {
        id: questionId,
        quizId,
      },
    });

    expect(prismaMock.quizQuestion.update).not.toHaveBeenCalled();
    expect(prismaMock.quizOption.update).not.toHaveBeenCalled();
    expect(prismaMock.quizQuestion.findUnique).not.toHaveBeenCalled();
  });

  it('should add a question with options and set the correct option', async () => {
    const quizId = 'quiz-1';

    const dto: CreateQuestionDto = {
      text: 'Nieuwe vraag',
      explanation: 'Nieuwe uitleg',
      correctOptionId: 'A',
      options: [
        {
          id: 'A',
          text: 'Antwoord A',
        },
        {
          id: 'B',
          text: 'Antwoord B',
        },
      ],
    };

    const createdQuestion: QuizQuestion & { options: QuizOption[] } = {
      id: 'question-1',
      quizId,
      text: dto.text,
      explanation: dto.explanation,
      order: 0,
      correctOptionId: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      options: [
        {
          id: 'option-db-1',
          questionId: 'question-1',
          label: 'A',
          text: 'Antwoord A',
          order: 0,
          createdAt: new Date(),
        },
        {
          id: 'option-db-2',
          questionId: 'question-1',
          label: 'B',
          text: 'Antwoord B',
          order: 1,
          createdAt: new Date(),
        },
      ],
    };

    const updatedQuestion: QuizQuestion & { options: QuizOption[] } = {
      ...createdQuestion,
      correctOptionId: 'option-db-1',
    };

    prismaMock.quizQuestion.create.mockResolvedValue(createdQuestion);
    prismaMock.quizQuestion.update.mockResolvedValue(updatedQuestion);

    const result = await service.addQuestion(quizId, dto);

    expect(prismaMock.quizQuestion.create).toHaveBeenCalledWith({
      data: {
        text: dto.text,
        explanation: dto.explanation,
        quizId,
        options: {
          create: [
            {
              text: 'Antwoord A',
              label: 'A',
              order: 0,
            },
            {
              text: 'Antwoord B',
              label: 'B',
              order: 1,
            },
          ],
        },
      },
      include: {
        options: true,
      },
    });

    expect(prismaMock.quizQuestion.update).toHaveBeenCalledWith({
      where: { id: 'question-1' },
      data: {
        correctOptionId: 'option-db-1',
      },
      include: {
        options: true,
      },
    });

    expect(result).toEqual(updatedQuestion);
  });

  it('should handle missing correct option', async () => {
    const quizId = 'quiz-1';

    const dto: CreateQuestionDto = {
      text: 'Vraag',
      explanation: 'Uitleg',
      correctOptionId: 'Z', // bestaat niet
      options: [
        { id: 'A', text: 'A' },
        { id: 'B', text: 'B' },
      ],
    };

    const createdQuestion = {
      id: 'question-1',
      quizId,
      text: dto.text,
      explanation: dto.explanation,
      order: 0,
      correctOptionId: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      options: [
        {
          id: 'option-db-1',
          questionId: 'question-1',
          label: 'A',
          text: 'A',
          order: 0,
          createdAt: new Date(),
        },
      ],
    };

    prismaMock.quizQuestion.create.mockResolvedValue(createdQuestion);
    prismaMock.quizQuestion.update.mockResolvedValue({
      ...createdQuestion,
      correctOptionId: undefined,
    });

    await service.addQuestion(quizId, dto);

    expect(prismaMock.quizQuestion.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          correctOptionId: undefined,
        },
      }),
    );
  });
});
