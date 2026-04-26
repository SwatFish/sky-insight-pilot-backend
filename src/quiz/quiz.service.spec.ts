import {Test, TestingModule} from '@nestjs/testing';
import {QuizService} from './quiz.service';
import {PrismaService} from "../prisma.service";
import {prismaMock} from "../../test/prisma/prisma.mock";
import {CreateQuizDto, QuizCategoryDto, QuizDifficultyDto} from "./dto/create-quiz.dto";

describe('QuizService', () => {
  let service: QuizService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [QuizService,  {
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
            options: true
          }
        }
      }
    })
    expect(result).toEqual(quizzes);
  });


  it('should create a quiz and save it', async() => {
    const quizMock: CreateQuizDto  = {
      title: 'quiz-title',
      description: 'quiz-decription',
      category: QuizCategoryDto.METEOROLOGY,
      difficulty: QuizDifficultyDto.BEGINNER,
    }

    const createdQuiz = {
      id: 'quiz-1',
      ...quizMock,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    prismaMock.quiz.create.mockResolvedValue(createdQuiz);
    const result = await service.create(quizMock);
    expect(prismaMock.quiz.create).toHaveBeenCalledWith({data: quizMock});
    expect(result).toEqual(createdQuiz);
    expect(prismaMock.quiz.create).toHaveBeenCalledTimes(1);
  })
});
