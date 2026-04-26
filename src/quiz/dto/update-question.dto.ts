export class UpdateQuestionDto {
    text: string;
    options:  { id: string; text: string, label: string }[];
    correctOptionId: string;
    explanation: string;
}