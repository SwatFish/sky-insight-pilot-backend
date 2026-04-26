export class CreateQuestionDto {
    text: string;
    options: { id: string; text: string }[];
    correctOptionId: string;
    explanation: string;
}