
"use client";

import { useState } from "react";
import QuestionReview from "./QuestionReview";
import { ClipboardList } from "lucide-react";

export default function AnswerReview({ results }) {
   
    
  const [filter, setFilter] = useState("all");

  const filters = [
    {
      label: "All",
      value: "all",
      count: results.length,
    },
    {
      label: "Correct",
      value: "correct",
      count: results.filter(
        (item) => item.status === "correct"
      ).length,
    },
    {
      label: "Incorrect",
      value: "incorrect",
      count: results.filter(
        (item) => item.status === "incorrect"
      ).length,
    },
    {
      label: "Unattempted",
      value: "unattempted",
      count: results.filter(
        (item) => item.status === "unattempted"
      ).length,
    },
  ];

  // Preserve the original question numbers
  // before applying any filters.
  const numberedResults = results.map((result, index) => ({
    ...result,
    questionNumber: index + 1,
  }));

  const filteredResults =
    filter === "all"
      ? numberedResults
      : numberedResults.filter(
          (item) => item.status === filter
        );

  return (
    <section className="mt-10">

      {/* Section Header */}
      <div className="mb-5">

        <div className="flex items-center gap-2">

          <ClipboardList
            size={24}
            className="text-indigo-600"
          />

          <h2 className="text-2xl font-bold text-gray-900">
            Answer Review
          </h2>

        </div>

        <p className="text-sm text-gray-500 mt-2">
          Review your answers and learn from your mistakes.
        </p>

      </div>

      {/* Filter Buttons */}
      <div className="flex flex-wrap gap-2 mb-6">

        {filters.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={filter === item.value}
            onClick={() => setFilter(item.value)}
            className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${
              filter === item.value
                ? "bg-indigo-600 border-indigo-600 text-white"
                : "bg-white border-gray-200 text-gray-600 hover:bg-gray-100"
            }`}
          >
            {item.label} ({item.count})
          </button>
        ))}

      </div>

      {/* Number of Displayed Questions */}
      <p className="text-sm text-gray-500 mb-4">
        Showing {filteredResults.length} of {results.length} questions
      </p>

      {/* Question Review Cards */}
      <div className="space-y-5">

        {filteredResults.length > 0 ? (
                
                
          filteredResults.map((result) => (
            <QuestionReview
              key={result.question_id}
              result={result}
              questionNumber={result.questionNumber}
            />
          ))

        ) : (

          <div className="flex flex-col items-center bg-white border border-gray-200 rounded-xl p-10 text-center">

            <ClipboardList
              size={36}
              className="text-gray-300 mb-3"
            />

            <h3 className="text-gray-700 font-medium">
              No questions found
            </h3>

            <p className="text-sm text-gray-500 mt-1">
              There are no questions in this category.
            </p>

            <button
              type="button"
              onClick={() => setFilter("all")}
              className="mt-4 text-sm font-medium text-indigo-600 hover:text-indigo-800 cursor-pointer"
            >
              View all questions
            </button>

          </div>

        )}

      </div>

    </section>
  );
}
