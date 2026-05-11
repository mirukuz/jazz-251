import type { Question } from '../../types'

export function QuestionCard({ question }: { question: Question }) {
  return (
    <div className="w-full text-center py-4 px-2">
      <p className="text-2xl md:text-3xl font-bold text-white leading-snug">{question.prompt}</p>
    </div>
  )
}
