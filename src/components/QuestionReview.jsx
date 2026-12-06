
"use client";

import { useState } from "react";

import {
  CircleCheck,
  CircleX,
  CircleMinus,
  Circle,
  Lightbulb,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

const statusConfig = {
  correct: {
    label: "Correct",
    icon: CircleCheck,
    className: "bg-green-50 text-green-600",
  },
  incorrect: {
    label: "Incorrect",
    icon: CircleX,
    className: "bg-red-50 text-red-600",
  },
  unattempted: {
    label: "Unattempted",
    icon: CircleMinus,
    className: "bg-gray-100 text-gray-600",
  },
};

export default function QuestionReview({
  result,
  questionNumber,
}) {
  const [showExplanation, setShowExplanation] = useState(true);
    console.log("result 1111", result);
    
    
  const status = statusConfig[result.status];
  const StatusIcon = status.icon;

  return (
    <article className="bg-white border border-gray-200 rounded-2xl shadow-sm p-5 sm:p-8">

      {/* Question Header */}
      <div className="flex justify-between items-center gap-3 mb-4">

        <span className="text-sm font-medium text-gray-500">
          Question {questionNumber}
        </span>

        <span
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${status.className}`}
        >
          <StatusIcon size={14} />
          {status.label}
        </span>

      </div>

      {/* Question Text */}
      <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-6 whitespace-pre-wrap break-words">
        {result.question}
      </h3>

      {/* Options */}
      <div className="space-y-3">

        {result.options.map((option, index) => {

            const isCorrect =
                index === Number(result.correctOptionIndex);

            const isSelected =
                result.selectedOptionIndex != null &&
                index === Number(result.selectedOptionIndex);

          let optionStyle = "border-gray-200 bg-white text-gray-700";

          let OptionIcon = Circle;
          let iconStyle = "text-gray-400";

          // Highlight the correct option.
          if (isCorrect) {
            optionStyle = "border-green-300 bg-green-50 text-green-800";

            OptionIcon = CircleCheck;
            iconStyle = "text-green-600";
          }

          // Highlight the incorrectly selected option.
          else if (isSelected) {
            optionStyle = "border-red-300 bg-red-50 text-red-800";

            OptionIcon = CircleX;
            iconStyle = "text-red-600";
          }

          return (
            <div
              key={option._id}
              className={`flex items-start gap-3 border rounded-xl p-4 ${optionStyle}`}
            >

              {/* Option Status Icon */}
              <OptionIcon
                size={20}
                className={`shrink-0 mt-0.5 ${iconStyle}`}
              />

              <div className="flex-1 min-w-0">

                {/* Option Text */}
                <div className="flex items-start gap-2">

                  <span className="font-medium text-sm shrink-0">
                    {String.fromCharCode(65 + index)}.
                  </span>

                  <span className="text-sm whitespace-pre-wrap break-words">
                    {option.text}
                  </span>

                </div>

                {/* Option Labels */}
                {isCorrect && isSelected ? (

                  <p className="text-xs font-medium text-green-600 mt-1.5">
                    Your answer · Correct
                  </p>

                ) : isCorrect ? (

                  <p className="text-xs font-medium text-green-600 mt-1.5">
                    Correct answer
                  </p>

                ) : isSelected ? (

                  <p className="text-xs font-medium text-red-600 mt-1.5">
                    Your answer · Incorrect
                  </p>

                ) : null}

              </div>

            </div>
          );
        })}

      </div>

      {/* Unattempted Message */}
      {result.status === "unattempted" && (

        <div className="flex items-center gap-2 text-sm text-gray-500 mt-4">

          <CircleMinus size={16} className="shrink-0" />

          <p>You did not attempt this question.</p>

        </div>

      )}

      {/* Answer Explanation */}
      <div className="mt-6 bg-indigo-50 border border-indigo-100 rounded-xl p-4">

        <button
          type="button"
          aria-expanded={showExplanation}
          onClick={() =>
            setShowExplanation((prev) => !prev)
          }
          className="w-full flex items-center justify-between gap-3 text-indigo-700 cursor-pointer"
        >

          <span className="flex items-center gap-2 text-sm font-semibold">

            <Lightbulb
              size={18}
              className="shrink-0"
            />

            Answer explanation

          </span>

          {showExplanation ? (

            <ChevronUp
              size={18}
              className="shrink-0"
            />

          ) : (

            <ChevronDown
              size={18}
              className="shrink-0"
            />

          )}

        </button>

        {showExplanation && (

          <p className="mt-3 text-sm text-gray-700 leading-relaxed whitespace-pre-wrap break-words">

            {result.explanation ||
              "No explanation available."}

          </p>

        )}

      </div>

    </article>
  );
}
