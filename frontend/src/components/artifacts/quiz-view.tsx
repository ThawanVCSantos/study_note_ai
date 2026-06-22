import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { ScrollArea } from '@/components/ui/scroll-area'
import { parseQuizContent } from '@/types/artifact-content'
import { cn } from '@/lib/utils'

type QuizViewProps = {
  content: unknown
}

export function QuizView({ content }: QuizViewProps) {
  const { t } = useTranslation()
  const parsed = parseQuizContent(content)
  const [selectedByQuestion, setSelectedByQuestion] = useState<Record<number, number>>({})

  if (!parsed) {
    return null
  }

  return (
    <ScrollArea className="h-full min-h-0 flex-1">
      <div className="flex flex-col gap-6 pr-4">
        {parsed.questions.map((question, questionIndex) => {
          const selectedIndex = selectedByQuestion[questionIndex]

          return (
            <article key={questionIndex} className="rounded-lg border border-border p-4">
              <p className="text-sm font-medium">
                {questionIndex + 1}. {question.question}
              </p>
              <ul className="mt-3 flex flex-col gap-2">
                {question.options.map((option, optionIndex) => {
                  const isSelected = selectedIndex === optionIndex
                  const isCorrect = optionIndex === question.correct_index
                  const showResult = selectedIndex !== undefined

                  return (
                    <li key={optionIndex}>
                      <button
                        type="button"
                        className={cn(
                          'w-full rounded-md border px-3 py-2 text-left text-sm transition-colors',
                          !showResult && 'hover:bg-muted/50',
                          showResult && isCorrect && 'border-emerald-500/40 bg-emerald-500/10',
                          showResult &&
                            isSelected &&
                            !isCorrect &&
                            'border-red-500/40 bg-red-500/10',
                        )}
                        onClick={() =>
                          setSelectedByQuestion((current) => ({
                            ...current,
                            [questionIndex]: optionIndex,
                          }))
                        }
                      >
                        {option}
                      </button>
                    </li>
                  )
                })}
              </ul>
              {selectedIndex !== undefined && selectedIndex !== question.correct_index && (
                <p className="mt-2 text-xs text-muted-foreground">
                  {t('artifacts.quiz.correctAnswer', {
                    answer: question.options[question.correct_index],
                  })}
                </p>
              )}
            </article>
          )
        })}
      </div>
    </ScrollArea>
  )
}
