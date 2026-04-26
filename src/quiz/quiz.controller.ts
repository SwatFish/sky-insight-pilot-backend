import {Controller, Get, Post, Body, Patch, Param, Delete, Put} from '@nestjs/common';
import { QuizService } from './quiz.service';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { UpdateQuizDto } from './dto/update-quiz.dto';
import {CreateQuestionDto} from "./dto/create-question.dto";
import {UpdateQuestionDto} from "./dto/update-question.dto";

@Controller('quiz')
export class QuizController {
  constructor(private readonly quizService: QuizService) {
  }

  @Post()
  create(@Body() createQuizDto: CreateQuizDto) {
    return this.quizService.create(createQuizDto);
  }

  @Get()
  findAll() {
    return this.quizService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.quizService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateQuizDto: UpdateQuizDto) {
    return this.quizService.update(+id, updateQuizDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.quizService.remove(id);
  }

  @Post(':quizId/questions')
  addQuestion(
      @Param('quizId') quizId: string,
      @Body() dto: CreateQuestionDto
  ) {
    return this.quizService.addQuestion(quizId, dto);
  }

  @Delete(':quizId/questions/:questionId')
  removeQuestion(
      @Param('quizId') quizId: string,
      @Param('questionId') questionId: string
  ) {
    console.log('inside delete question..');
    this.quizService.deleteQuestion(quizId, questionId);
  }

  // TODO: replace with axios.patch(`/quizzes/${quizId}/questions/${questionId}`, data)



@Put(':quizId/questions/:questionId')
  updateQuestion(
    @Param('quizId') quizId: string,
    @Param('questionId') questionId: string,
    @Body() dto: UpdateQuestionDto
) {
    this.quizService.put(quizId, questionId, dto);
  }
}