import { IsEnum, IsString } from 'class-validator';

export enum QuizCategoryDto {
    METEOROLOGY = 'meteorology',
    NAVIGATION = 'navigation',
    REGULATIONS = 'regulations',
    AERODYNAMICS = 'aerodynamics',
    RADIO_COMMUNICATION = 'radio_communication',
}

export enum QuizDifficultyDto {
    BEGINNER = 'beginner',
    INTERMEDIATE = 'intermediate',
    ADVANCED = 'advanced',
}

export class CreateQuizDto {
    @IsString()
    title: string;

    @IsString()
    description: string;

    @IsEnum(QuizCategoryDto)
    category: QuizCategoryDto;

    @IsEnum(QuizDifficultyDto)
    difficulty: QuizDifficultyDto;
}