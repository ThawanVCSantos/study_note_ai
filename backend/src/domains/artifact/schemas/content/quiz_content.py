from pydantic import BaseModel


class QuizQuestion(BaseModel):
    question: str
    options: list[str]
    correct_index: int


class QuizContent(BaseModel):
    questions: list[QuizQuestion]
