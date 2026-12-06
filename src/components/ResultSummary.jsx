
import {
  Trophy,
  CircleCheck,
  CircleX,
  CircleMinus,
} from "lucide-react";

export default function ResultSummary({
  correctCount,
  incorrectCount,
  unattemptedCount,
  topic,
  difficulty,
}) {
  const totalQuestions =
    correctCount + incorrectCount + unattemptedCount;

  function getPercentage(count) {
    return totalQuestions > 0
      ? (count / totalQuestions) * 100
      : 0;
  }

  const percentage = Math.round(
    getPercentage(correctCount)
  );

  const radius = 83;
  const circumference = 2 * Math.PI * radius;

  const strokeOffset =
    circumference -
    (getPercentage(correctCount) / 100) * circumference;

  function getPerformanceMessage() {
    if (totalQuestions === 0) {
      return "No questions evaluated";
    }

    if (percentage >= 90) {
      return "Outstanding performance!";
    }

    if (percentage >= 80) {
      return "Excellent work!";
    }

    if (percentage >= 60) {
      return "Well done!";
    }

    if (percentage >= 40) {
      return "Keep practising!";
    }

    return "Keep learning!";
  }

  const stats = [
    {
      label: "Correct",
      count: correctCount,
      icon: CircleCheck,
      className:
        "bg-green-50 border-green-100 text-green-600",
      barColor: "bg-green-500",
    },
    {
      label: "Incorrect",
      count: incorrectCount,
      icon: CircleX,
      className:
        "bg-red-50 border-red-100 text-red-600",
      barColor: "bg-red-500",
    },
    {
      label: "Unattempted",
      count: unattemptedCount,
      icon: CircleMinus,
      className:
        "bg-gray-50 border-gray-200 text-gray-500",
      barColor: "bg-gray-300",
    },
  ];

  return (
    <>
      {/* Page Header */}
      <div className="flex items-center justify-between gap-3 mb-6">

        <div>
          <p className="text-sm text-indigo-600 capitalize">
            {topic}
          </p>

          <h1 className="text-2xl font-bold text-gray-900">
            Quiz Result
          </h1>
        </div>

        <span className="bg-indigo-100 text-indigo-600 text-sm px-4 py-1 rounded-full capitalize">
          {difficulty}
        </span>

      </div>

      {/* Main Result Card */}
      <section className="bg-white border border-gray-200 rounded-2xl shadow-sm p-5 sm:p-8">

        {/* Completion Header */}
        <div className="flex flex-col items-center text-center">

          <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mb-4">
            <Trophy className="w-8 h-8 text-indigo-600" />
          </div>

          <h2 className="text-2xl font-bold text-gray-900">
            Quiz Completed!
          </h2>

          <p className="text-sm text-gray-500 mt-2">
            You have successfully completed the {topic} quiz.
          </p>

        </div>

        {/* Circular Score Indicator */}
        <div className="flex flex-col items-center my-8">

          <div className="relative w-48 h-48">

            <svg
              viewBox="0 0 200 200"
              className="w-full h-full -rotate-90"
              aria-hidden="true"
            >
              {/* Background Circle */}
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke="#e0e7ff"
                strokeWidth="11"
              />

              {/* Progress Circle */}
              {correctCount > 0 && (
                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  stroke="#4f39f6"
                  strokeWidth="11"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  className="transition-all duration-1000 ease-out"
                />
              )}

            </svg>

            {/* Score Text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">

              <span className="text-5xl font-bold text-gray-900">
                {percentage}%
              </span>

              <span className="text-sm text-gray-500 mt-1">
                Your score
              </span>

              <span className="text-sm text-gray-500 mt-1">
                {correctCount} out of {totalQuestions}
              </span>

            </div>

          </div>

          {/* Performance Message */}
          <h3 className="text-xl font-semibold text-gray-900 mt-4 text-center">
            {getPerformanceMessage()}
          </h3>

          <p className="text-sm text-gray-500 text-center mt-1">
            Keep practising to improve your knowledge.
          </p>

        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4">

          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className={`flex flex-col items-center gap-2 rounded-xl border py-5 px-1 sm:px-3 ${stat.className}`}
              >

                <Icon className="w-6 h-6" />

                <span className="text-3xl font-bold">
                  {stat.count}
                </span>

                <span className="text-[10px] sm:text-sm font-medium text-center">
                  {stat.label}
                </span>

              </div>
            );
          })}

        </div>

        {/* Performance Breakdown */}
        <div className="mt-8">

          <div className="flex justify-between items-center gap-2 mb-3">

            <h3 className="text-sm font-semibold text-gray-700">
              Performance breakdown
            </h3>

            <span className="text-xs text-gray-500">
              {totalQuestions} questions
            </span>

          </div>

          {/* Progress Bar */}
          <div
            className="flex h-2.5 bg-gray-100 rounded-full overflow-hidden"
            aria-hidden="true"
          >

            {stats.map((stat) => (
              <div
                key={stat.label}
                className={`${stat.barColor} transition-all duration-700`}
                style={{
                  width: `${getPercentage(stat.count)}%`,
                }}
              />
            ))}

          </div>

          {/* Progress Bar Labels */}
          <div className="flex flex-wrap justify-between gap-2 mt-3 text-xs">

            <span className="text-green-600">
              {Math.round(getPercentage(correctCount))}% Correct
            </span>

            <span className="text-red-600">
              {Math.round(getPercentage(incorrectCount))}% Incorrect
            </span>

            <span className="text-gray-500">
              {Math.round(getPercentage(unattemptedCount))}% Skipped
            </span>

          </div>

        </div>

      </section>
    </>
  );
}
