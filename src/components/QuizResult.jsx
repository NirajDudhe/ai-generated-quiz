
"use client";

import ResultSummary from "./ResultSummary";
import AnswerReview from "./AnswerReview";
import { House, ArrowRight } from "lucide-react";

export default function QuizResult({
  result,
  topic,
  difficulty,
  onHome,
  onNewQuiz,
}) {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8">

      <div className="max-w-3xl mx-auto">

        {/* Result Summary */}
        <ResultSummary
          correctCount={result.correctCount}
          incorrectCount={result.incorrectCount}
          unattemptedCount={result.unattemptedCount}
          topic={topic}
          difficulty={difficulty}
        />

        {/* Detailed Answer Review */}
        <AnswerReview results={result.review} />

        {/* Navigation Buttons */}
        <div className="flex flex-col sm:flex-row justify-between gap-3 mt-8 pb-8">

          <button
            type="button"
            onClick={onHome}
            className="flex items-center justify-center gap-2 bg-white border border-gray-200 rounded-xl px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <House size={16} />
            Back to Home
          </button>

          <button
            type="button"
            onClick={onNewQuiz}
            className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-5 py-3 text-sm font-semibold transition-colors cursor-pointer"
          >
            Start New Quiz
            <ArrowRight size={16} />
          </button>

        </div>

      </div>

    </main>
  );
}
