
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  BrainCircuit,
  Sparkles,
  ArrowRight,
  CircleCheck,
  Circle,
  LoaderCircle,
  ListChecks,
  ChartNoAxesColumnIncreasing,
  SignalLow,
  SignalMedium,
  SignalHigh,
  AlertCircle,
} from "lucide-react";

const topics = [
  {
    value: "javaScript",
    label: "JavaScript",
    logo: "JS",
    description: "Web development",
    iconStyle: "bg-yellow-100 text-yellow-700",
  },
  {
    value: "python",
    label: "Python",
    logo: "Py",
    description: "General purpose",
    iconStyle: "bg-blue-100 text-blue-700",
  },
  {
    value: "java",
    label: "Java",
    logo: "J",
    description: "Object-oriented",
    iconStyle: "bg-orange-100 text-orange-700",
  },
];

const difficulties = [
  {
    value: "easy",
    label: "Easy",
    description: "Fundamentals and basic concepts",
    icon: SignalLow,
    iconStyle: "bg-green-100 text-green-600",
    textStyle: "text-green-600",
  },
  {
    value: "medium",
    label: "Medium",
    description: "Intermediate concepts and logic",
    icon: SignalMedium,
    iconStyle: "bg-amber-100 text-amber-600",
    textStyle: "text-amber-600",
  },
  {
    value: "hard",
    label: "Hard",
    description: "Advanced concepts and challenges",
    icon: SignalHigh,
    iconStyle: "bg-red-100 text-red-600",
    textStyle: "text-red-600",
  },
];

const features = [
  {
    icon: BrainCircuit,
    title: "AI Generated",
    description: "Fresh questions every time",
  },
  {
    icon: ListChecks,
    title: "10 Questions",
    description: "Focused coding practice",
  },
  {
    icon: ChartNoAxesColumnIncreasing,
    title: "Instant Results",
    description: "Detailed answer explanations",
  },
];

export default function HomePage() {
  const [selectedOption, setSelectedOption] = useState("javaScript");

  const [difficulty, setDifficulty] =useState("easy");

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const router = useRouter();

  const selectedTopic = topics.find(
    (topic) => topic.value === selectedOption
  );

  const selectedDifficulty = difficulties.find(
    (item) => item.value === difficulty
  );

  // Generate quiz
  async function handleClick() {
    if (loading) return;

    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/generateQuiz", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          topic: selectedOption,
          difficulty: difficulty,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to generate quiz."
        );
      }

      if (
        typeof data.quiz_id !== "string" ||
        !data.quiz_id.trim()
      ) {
        throw new Error("Invalid quiz ID received.");
      }

      localStorage.setItem("quiz_id", data.quiz_id);

      router.replace(`/quiz/${data.quiz_id}`);

    } catch (error) {
      console.error("Quiz generation error:", error);

      setError(
        error.message || "Something went wrong."
      );

      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">

      {/* Navbar */}
      <header className="bg-white border-b border-slate-200">

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-3">

          {/* Logo */}
          <div className="flex items-center gap-3">

            <div className="w-11 h-11 shrink-0 rounded-xl bg-indigo-600 flex items-center justify-center shadow-sm">

              <BrainCircuit
                size={25}
                className="text-white"
              />

            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-900">
                QuizAI
              </h1>

              <p className="hidden sm:block text-xs text-slate-500">
                Learn. Practice. Improve.
              </p>
            </div>

          </div>

          {/* AI Badge */}
          <div className="flex items-center gap-1.5 bg-indigo-50 text-indigo-600 rounded-full px-3 py-1.5 text-xs sm:text-sm font-medium">

            <Sparkles size={15} />
            AI Powered

          </div>

        </div>

      </header>

      {/* Main Content */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">

        {/* Hero Section */}
        <section className="text-center mb-10">

          <div className="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-100 text-indigo-600 px-4 py-2 rounded-full text-xs sm:text-sm font-medium mb-6">

            <Sparkles size={16} />
            Your personal coding challenge

          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight">

            Test your knowledge.

            <span className="block text-indigo-600 mt-2">
              Level up your skills.
            </span>

          </h2>

          <p className="max-w-xl mx-auto mt-5 text-sm sm:text-base text-slate-500 leading-relaxed">

            Generate personalized programming quizzes
            with AI. Choose your topic, select a difficulty
            and start learning.

          </p>

        </section>

        {/* Quiz Configuration Card */}
        <section className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl shadow-sm p-5 sm:p-8">

          {/* Card Header */}
          <div className="mb-8">

            <h2 className="text-xl sm:text-2xl font-bold">
              Customize your quiz
            </h2>

            <p className="text-sm text-slate-500 mt-2">
              Choose your preferences to get started.
            </p>

          </div>

          {/* Topic Selection */}
          <fieldset disabled={loading}>

            <legend className="flex items-center gap-3 font-semibold mb-4">

              <span className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center text-sm">
                1
              </span>

              Select a topic

            </legend>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

              {topics.map((topic) => {
                const isSelected =
                  selectedOption === topic.value;

                return (
                  <label
                    key={topic.value}
                    className={`relative flex sm:flex-col items-center sm:items-start gap-3 rounded-xl border-2 p-4 transition-all focus-within:ring-2 focus-within:ring-indigo-400 ${
                      loading
                        ? "cursor-not-allowed opacity-70"
                        : "cursor-pointer"
                    } ${
                      isSelected
                        ? "border-indigo-500 bg-indigo-50/60"
                        : "border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50"
                    }`}
                  >

                    <input
                      type="radio"
                      name="topic"
                      value={topic.value}
                      checked={isSelected}
                      onChange={(e) =>
                        setSelectedOption(e.target.value)
                      }
                      className="sr-only"
                    />

                    {/* Topic Logo */}
                    <div
                      className={`w-12 h-12 shrink-0 rounded-xl flex items-center justify-center text-lg font-bold ${topic.iconStyle}`}
                    >
                      {topic.logo}
                    </div>

                    {/* Topic Details */}
                    <div className="flex-1 pr-5 sm:pr-0">

                      <h3 className="font-semibold text-slate-900">
                        {topic.label}
                      </h3>

                      <p className="text-xs text-slate-500 mt-1">
                        {topic.description}
                      </p>

                    </div>

                    {/* Selection Icon */}
                    <div className="absolute top-4 right-3">

                      {isSelected ? (
                        <CircleCheck
                          size={18}
                          className="text-indigo-600"
                        />
                      ) : (
                        <Circle
                          size={18}
                          className="text-slate-300"
                        />
                      )}

                    </div>

                  </label>
                );
              })}

            </div>

          </fieldset>

          {/* Divider */}
          <div className="border-t border-slate-100 my-7" />

          {/* Difficulty Selection */}
          <fieldset disabled={loading}>

            <legend className="flex items-center gap-3 font-semibold mb-4">

              <span className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center text-sm">
                2
              </span>

              Choose difficulty

            </legend>

            <div className="space-y-3">

              {difficulties.map((item) => {
                const Icon = item.icon;

                const isSelected =
                  difficulty === item.value;

                return (
                  <label
                    key={item.value}
                    className={`flex items-center gap-3 sm:gap-4 rounded-xl border-2 p-3 sm:p-4 transition-all focus-within:ring-2 focus-within:ring-indigo-400 ${
                      loading
                        ? "cursor-not-allowed opacity-70"
                        : "cursor-pointer"
                    } ${
                      isSelected
                        ? "border-indigo-500 bg-indigo-50/60"
                        : "border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50"
                    }`}
                  >

                    <input
                      type="radio"
                      name="difficulty"
                      value={item.value}
                      checked={isSelected}
                      onChange={(e) =>
                        setDifficulty(e.target.value)
                      }
                      className="sr-only"
                    />

                    {/* Difficulty Icon */}
                    <div
                      className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center ${item.iconStyle}`}
                    >
                      <Icon size={24} />
                    </div>

                    {/* Difficulty Details */}
                    <div className="flex-1 min-w-0">

                      <h3 className="text-sm sm:text-base font-semibold text-slate-900">
                        {item.label}
                      </h3>

                      <p className="text-xs sm:text-sm text-slate-500 mt-1">
                        {item.description}
                      </p>

                    </div>

                    {/* Selection Icon */}
                    {isSelected ? (
                      <CircleCheck
                        size={20}
                        className="shrink-0 text-indigo-600"
                      />
                    ) : (
                      <Circle
                        size={20}
                        className="shrink-0 text-slate-300"
                      />
                    )}

                  </label>
                );
              })}

            </div>

          </fieldset>

          {/* Quiz Summary */}
          <div className="mt-7 bg-slate-50 border border-slate-100 rounded-xl p-4">

            <p className="text-xs font-semibold tracking-wider text-slate-500 mb-4">
              YOUR QUIZ SUMMARY
            </p>

            <div className="grid grid-cols-3 gap-2 sm:gap-4">

              <div>
                <p className="text-xs text-slate-500">
                  Topic
                </p>

                <p className="text-xs sm:text-sm font-semibold text-slate-800 mt-1">
                  {selectedTopic.label}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Difficulty
                </p>

                <p
                  className={`text-xs sm:text-sm font-semibold mt-1 ${selectedDifficulty.textStyle}`}
                >
                  {selectedDifficulty.label}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Questions
                </p>

                <p className="text-xs sm:text-sm font-semibold text-slate-800 mt-1">
                  10 MCQs
                </p>
              </div>

            </div>

          </div>

          {/* Error Message */}
          {error && (

            <div
              role="alert"
              className="flex items-start gap-2 mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
            >

              <AlertCircle
                size={18}
                className="shrink-0 mt-0.5"
              />

              <p>{error}</p>

            </div>

          )}

          {/* Generate Quiz Button */}
          <button
            type="button"
            onClick={handleClick}
            disabled={loading}
            aria-busy={loading}
            className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:bg-indigo-400 disabled:cursor-not-allowed text-white rounded-xl px-5 py-4 flex items-center justify-center gap-3 font-semibold text-base transition-colors cursor-pointer shadow-sm"
          >

            {loading ? (
              <>
                <LoaderCircle
                  size={21}
                  className="animate-spin"
                />

                Generating your quiz...
              </>
            ) : (
              <>
                <Sparkles size={20} />

                Generate Quiz

                <ArrowRight size={20} />
              </>
            )}

          </button>

          {/* Loading Information */}
          {loading && (

            <p
              role="status"
              className="text-center text-sm text-indigo-600 mt-4 animate-pulse"
            >
              AI is preparing your personalized questions.
              Please wait...
            </p>

          )}

          <p className="text-xs text-slate-400 text-center mt-4">
            No registration required. Start learning instantly.
          </p>

        </section>

        {/* Features Section */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">

          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="flex sm:flex-col items-center sm:text-center gap-3 p-4"
              >

                <div className="w-11 h-11 shrink-0 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">

                  <Icon size={23} />

                </div>

                <div>

                  <h3 className="text-sm font-semibold text-slate-700">
                    {feature.title}
                  </h3>

                  <p className="text-xs text-slate-500 mt-1">
                    {feature.description}
                  </p>

                </div>

              </div>
            );
          })}

        </section>

        {/* Footer */}
        <footer className="mt-8 pt-6 border-t border-slate-200 text-center">

          <p className="text-xs text-slate-400">
            QuizAI · Built for curious developers
          </p>

        </footer>

      </div>

    </main>
  );
}
