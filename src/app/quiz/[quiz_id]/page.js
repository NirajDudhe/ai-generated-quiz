
"use client";

import QuizCard from "@/components/QuizCard";
import QuizResult from "@/components/QuizResult";

import { useParams, useRouter } from "next/navigation";

import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import {
  BrainCircuit,
  Timer,
  ArrowLeft,
  ArrowRight,
  CircleCheck,
  ListChecks,
  Send,
  LoaderCircle,
  AlertCircle,
  Info,
  House,
} from "lucide-react";


// Timer duration according to difficulty
const QUIZ_DURATION = {
  easy: 3 * 60,
  medium: 4 * 60,
  hard: 6 * 60,
};


// Difficulty badge styling
const difficultyStyles = {
  easy: "bg-green-100 text-green-700",
  medium: "bg-amber-100 text-amber-700",
  hard: "bg-red-100 text-red-700",
};


// Convert seconds into MM:SS format
function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(2, "0")}`;
}


export default function QuizTemplate() {

  const params = useParams();
  const router = useRouter();

  const quizId = params?.quiz_id;


  // Quiz states
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");


  // Question states
  const [questionNO, setQuestionNO] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});


  // Result states
  const [result, setResult] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");


  // Timer states
  const [timeLeft, setTimeLeft] = useState(null);
  const [deadline, setDeadline] = useState(null);
  const [isTimeUp, setIsTimeUp] = useState(false);


  // Refs
  const timerRef = useRef(null);

  // Prevent multiple simultaneous submissions
  const submittingRef = useRef(false);

  // Prevent repeated automatic submissions
  const autoSubmittedRef = useRef(false);

  // Store the latest selected answers
  const selectedAnswersRef = useRef({});

  // Track the current quiz
  const activeQuizRef = useRef(null);

  // Cancel submission when quiz changes or page unmounts
  const submitControllerRef = useRef(null);


  // Clear timer
  const clearTimer = useCallback(() => {

    if (timerRef.current !== null) {

      clearInterval(timerRef.current);

      timerRef.current = null;

    }

  }, []);


  // Handle option selection
  function handleOptionSelect(question_id, selectedOption) {

    if (
      submittingRef.current ||
      isTimeUp ||
      (deadline !== null && Date.now() >= deadline)
    ) {
      return;
    }

    const updatedAnswers = {
      ...selectedAnswersRef.current,
      [question_id]: selectedOption,
    };

    selectedAnswersRef.current = updatedAnswers;

    setSelectedAnswers(updatedAnswers);

  }


  // Submit quiz
  const handleSubmit = useCallback(async () => {

    if (
      submittingRef.current ||
      !quizId ||
      !quiz ||
      result !== null ||
      activeQuizRef.current !== quizId
    ) {
      return;
    }

    // Lock submission immediately
    submittingRef.current = true;

    const controller = new AbortController();

    submitControllerRef.current = controller;

    try {

      setIsSubmitting(true);
      setSubmitError("");

      const resp = await fetch(`/api/checkQuiz/${quizId}`, {

        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        signal: controller.signal,

        body: JSON.stringify({
          selectedAnswers: selectedAnswersRef.current,
        }),

      });

      const data = await resp.json();

      if (!resp.ok) {

        throw new Error(
          data.message || "Failed to submit quiz."
        );

      }


      // Validate result counts
      const counts = [
        data.correctCount,
        data.incorrectCount,
        data.unattemptedCount,
      ];

      if (
        !counts.every(
          (count) => Number.isInteger(count) && count >= 0
        ) ||
        !Array.isArray(data.review) ||
        data.review.length !== quiz.questions.length ||
        counts.reduce((sum, count) => sum + count, 0) !==
          data.review.length
      ) {

        throw new Error("Invalid quiz result received.");

      }


      // Ignore stale responses
      if (
        controller.signal.aborted ||
        activeQuizRef.current !== quizId
      ) {
        return;
      }


      // Stop the timer after successful submission
      clearTimer();

      setResult(data);

      console.log("Quiz result received:", data);

    } catch (error) {

      if (
        controller.signal.aborted ||
        activeQuizRef.current !== quizId
      ) {
        return;
      }

      console.error("Submission error:", error);

      setSubmitError(
        error.message || "Something went wrong."
      );

    } finally {

      if (
        submitControllerRef.current === controller
      ) {

        submitControllerRef.current = null;

        submittingRef.current = false;

        setIsSubmitting(false);

      }

    }

  }, [quizId, quiz, result, clearTimer]);


  // Previous question
  function handlePrev() {

    if (submittingRef.current || isTimeUp) return;

    setQuestionNO((prev) => Math.max(prev - 1, 0));

  }


  // Next question
  function handleClick() {

    if (submittingRef.current || isTimeUp || !quiz) {
      return;
    }

    setQuestionNO((prev) =>
      Math.min(prev + 1, quiz.questions.length - 1)
    );

  }


  // Jump to a particular question
  function handleQuestionJump(index) {

    if (submittingRef.current || isTimeUp || !quiz) {
      return;
    }

    if (index >= 0 && index < quiz.questions.length) {

      setQuestionNO(index);

    }

  }


  // Fetch quiz when page loads
  useEffect(() => {

    if (!quizId) return;

    const controller = new AbortController();

    activeQuizRef.current = quizId;


    async function fetchQuiz() {

      try {

        clearTimer();

        setLoading(true);
        setFetchError("");
        setQuiz(null);

        // Reset quiz states
        setQuestionNO(0);
        setSelectedAnswers({});
        setResult(null);
        setSubmitError("");
        setIsSubmitting(false);

        // Reset timer states
        setTimeLeft(null);
        setDeadline(null);
        setIsTimeUp(false);

        // Reset refs
        selectedAnswersRef.current = {};
        submittingRef.current = false;
        autoSubmittedRef.current = false;


        const response = await fetch(
          `/api/getQuiz/${quizId}`,
          {
            signal: controller.signal,
          }
        );

        if (!response.ok) {

          throw new Error(
            "Failed to fetch quiz. It may have expired."
          );

        }

        const data = await response.json();


        if (
          !Array.isArray(data.questions) ||
          data.questions.length === 0
        ) {

          throw new Error("No questions found.");

        }


        // Determine timer duration
        const difficulty = String(
          data.difficulty || "easy"
        ).toLowerCase();

        const duration =
          QUIZ_DURATION[difficulty] ?? QUIZ_DURATION.easy;


        if (!controller.signal.aborted) {

          setQuiz(data);

          setTimeLeft(duration);

          // Calculate the actual quiz ending time
          setDeadline(Date.now() + duration * 1000);

        }

      } catch (error) {

        if (controller.signal.aborted) return;

        console.error("Fetch error:", error);

        setFetchError(
          error.message || "Failed to load quiz."
        );

      } finally {

        if (!controller.signal.aborted) {

          setLoading(false);

        }

      }

    }


    fetchQuiz();


    // Cleanup when component unmounts
    // or quiz ID changes
    return () => {

      controller.abort();

      clearTimer();

      activeQuizRef.current = null;

      const submitController = submitControllerRef.current;

      submitControllerRef.current = null;

      submitController?.abort();

      submittingRef.current = false;

    };

  }, [quizId, clearTimer]);


  // Countdown timer
  useEffect(() => {

    if (
      !quiz ||
      deadline === null ||
      result !== null ||
      isTimeUp
    ) {
      return;
    }


    function updateTimer() {

      const remaining = Math.max(
        0,
        Math.ceil((deadline - Date.now()) / 1000)
      );

      setTimeLeft(remaining);


      // Stop the timer when time expires
      if (remaining === 0) {

        clearTimer();

        setIsTimeUp(true);

      }

    }


    // Create interval
    timerRef.current = setInterval(updateTimer, 1000);

    // Immediately calculate the remaining time
    updateTimer();


    // Clear interval on cleanup
    return clearTimer;

  }, [quiz, deadline, result, isTimeUp, clearTimer]);


  // Automatically submit when time is over
  useEffect(() => {

    if (
      !isTimeUp ||
      !quiz ||
      result !== null ||
      isSubmitting ||
      autoSubmittedRef.current
    ) {
      return;
    }

    // Auto-submit only once
    autoSubmittedRef.current = true;

    handleSubmit();

  }, [
    isTimeUp,
    quiz,
    result,
    isSubmitting,
    handleSubmit,
  ]);


  // Invalid quiz ID
  if (!quizId) {

    return null;

  }


  // Initial loading screen
  if (loading) {

    return (

      <main className="min-h-screen bg-slate-50 flex flex-col justify-center items-center gap-4 px-4">

        <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center">

          <LoaderCircle
            size={32}
            className="text-indigo-600 animate-spin"
          />

        </div>

        <h2 className="text-xl font-bold text-slate-900">
          Preparing your quiz
        </h2>

        <p className="text-sm text-slate-500 text-center">
          Get ready to test your knowledge.
        </p>

      </main>

    );

  }


  // Quiz fetching error
  if (fetchError || !quiz) {

    return (

      <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4">

        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-sm">

          <div className="w-14 h-14 mx-auto rounded-full bg-red-50 flex items-center justify-center mb-4">

            <AlertCircle
              size={28}
              className="text-red-500"
            />

          </div>

          <h2 className="text-xl font-bold text-slate-900">
            Unable to load quiz
          </h2>

          <p className="text-sm text-slate-500 mt-3">
            {fetchError || "Quiz not found."}
          </p>

          <button
            type="button"
            onClick={() => router.push("/")}
            className="mt-6 inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl text-sm font-medium cursor-pointer"
          >

            <House size={17} />

            Back to Home

          </button>

        </div>

      </main>

    );

  }


  // Display result after successful submission
  if (result !== null) {

    return (

      <QuizResult
        result={result}
        topic={quiz.topic}
        difficulty={quiz.difficulty}
        onHome={() => router.push("/")}
        onNewQuiz={() => router.push("/")}
      />

    );

  }


  // Derived values
  const totalQuestions = quiz.questions.length;

  const currentQuestion = quiz.questions[questionNO];

  const isLastQuestion =
    questionNO === totalQuestions - 1;


  // Check whether a question is answered
  function isQuestionAnswered(questionId) {

    const answer = selectedAnswers[questionId];

    return (
      answer !== undefined &&
      answer !== null &&
      answer !== ""
    );

  }


  const answeredCount = quiz.questions.filter(
    (question) => isQuestionAnswered(question.question_id)
  ).length;


  const unattemptedCount =
    totalQuestions - answeredCount;


  const progress =
    (answeredCount / totalQuestions) * 100;


  const difficulty = String(
    quiz.difficulty || "easy"
  ).toLowerCase();


  const totalDuration =
    QUIZ_DURATION[difficulty] ?? QUIZ_DURATION.easy;


  const timerProgress =
    ((timeLeft ?? totalDuration) / totalDuration) * 100;


  const isLowTime =
    timeLeft !== null && timeLeft <= 30;


  const isQuizLocked = isSubmitting || isTimeUp;


  // Main Quiz UI
  return (

    <main className="min-h-screen bg-slate-50 text-slate-900">


      {/* Navbar */}
      <header className="bg-white border-b border-slate-200">

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-3">

          <div className="flex items-center gap-3">

            <div className="w-11 h-11 shrink-0 rounded-xl bg-indigo-600 flex items-center justify-center">

              <BrainCircuit
                size={25}
                className="text-white"
              />

            </div>

            <div>

              <h1 className="text-xl font-bold">
                QuizAI
              </h1>

              <p className="hidden sm:block text-xs text-slate-500">
                Learn. Practice. Improve.
              </p>

            </div>

          </div>


          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-500">

            <ListChecks size={17} />

            Quiz in progress

          </div>

        </div>

      </header>


      {/* Main Container */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">


        {/* Quiz Header */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-6">

          <div>

            <p className="text-sm font-medium text-indigo-600 mb-2">
              Programming quiz
            </p>

            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight capitalize">
              {quiz.topic} Quiz
            </h2>


            <div className="flex items-center gap-3 mt-3">

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                  difficultyStyles[difficulty] ||
                  difficultyStyles.easy
                }`}
              >
                {difficulty}
              </span>

              <span className="text-sm text-slate-500">
                {totalQuestions} Questions
              </span>

            </div>

          </div>


          {/* Countdown Timer */}
          <div
            className={`w-full sm:w-52 rounded-2xl border p-4 shadow-sm transition-colors ${
              isLowTime
                ? "bg-red-50 border-red-200"
                : "bg-white border-slate-200"
            }`}
          >

            <div className="flex items-center justify-between gap-4">

              <div className="flex items-center gap-2">

                <Timer
                  size={19}
                  className={
                    isLowTime
                      ? "text-red-600"
                      : "text-indigo-600"
                  }
                />

                <span className="text-xs font-medium text-slate-500">
                  Time remaining
                </span>

              </div>

            </div>


            <div
              role="timer"
              className={`mt-2 text-3xl font-bold tabular-nums tracking-tight ${
                isLowTime
                  ? "text-red-600"
                  : "text-slate-900"
              }`}
            >

              {formatTime(timeLeft ?? totalDuration)}

            </div>


            {/* Timer Progress Bar */}
            <div className="mt-3 h-1.5 rounded-full bg-slate-200 overflow-hidden">

              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isLowTime
                    ? "bg-red-500"
                    : "bg-indigo-600"
                }`}
                style={{
                  width: `${timerProgress}%`,
                }}
              />

            </div>

          </div>

        </section>


        {/* Quiz Progress */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 mb-6">

          <div className="flex items-center justify-between gap-2 mb-3">

            <p className="text-sm font-semibold text-slate-700">
              Quiz progress
            </p>

            <p className="text-xs sm:text-sm font-medium text-indigo-600">
              {answeredCount} of {totalQuestions} answered
            </p>

          </div>


          <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">

            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300"
              style={{
                width: `${progress}%`,
              }}
            />

          </div>


          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">

            <span>
              {Math.round(progress)}% completed
            </span>

            <span>
              {unattemptedCount} remaining
            </span>

          </div>

        </section>


        {/* Low Time Warning */}
        {isLowTime && !isTimeUp && (

          <div
            role="status"
            className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >

            <AlertCircle
              size={19}
              className="shrink-0"
            />

            Less than 30 seconds remaining. Your quiz
            will be submitted automatically.

          </div>

        )}


        {/* Time Expired Message */}
        {isTimeUp && (

          <div
            role="status"
            className="mb-5 flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-4 text-sm text-amber-800"
          >

            <Timer
              size={20}
              className="shrink-0"
            />

            {isSubmitting
              ? "Time is up! Evaluating your quiz..."
              : "Time is up! You can no longer change your answers."}

          </div>

        )}


        {/* Responsive Quiz Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-6 items-start">


          {/* Question Section */}
          <section className="min-w-0 bg-white border border-slate-200 rounded-2xl shadow-sm p-5 sm:p-8">


            {/* Question Information */}
            <div className="flex items-center justify-between gap-3 mb-6">

              <span className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-600">

                QUESTION {String(questionNO + 1).padStart(2, "0")}
                {" / "}
                {totalQuestions}

              </span>

              <span className="text-xs text-slate-400">
                Single choice
              </span>

            </div>


            {/* Existing QuizCard Component */}
            <fieldset
              disabled={isQuizLocked}
              className={`min-w-0 ${
                isQuizLocked
                  ? "pointer-events-none opacity-70"
                  : ""
              }`}
            >

              <QuizCard
                question={currentQuestion}
                questionNumber={questionNO + 1}
                onOptionSelect={handleOptionSelect}
                selectedOption={
                  selectedAnswers[currentQuestion.question_id]
                }
              />

            </fieldset>


            {/* Answered Status */}
            {isQuestionAnswered(currentQuestion.question_id) && (

              <div className="mt-5 flex items-center gap-2 text-sm text-green-600">

                <CircleCheck size={17} />

                Answer saved

              </div>

            )}


            {/* Submission Error */}
            {submitError && (

              <div
                role="alert"
                className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600"
              >

                <div className="flex items-start gap-2">

                  <AlertCircle
                    size={18}
                    className="shrink-0"
                  />

                  <p>{submitError}</p>

                </div>


                {/* Retry Submission */}
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="mt-3 font-semibold underline cursor-pointer disabled:opacity-50"
                >
                  Retry submission
                </button>

              </div>

            )}


            {/* Navigation */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-6">


              {/* Previous Button */}
              <button
                type="button"
                disabled={
                  questionNO === 0 || isQuizLocked
                }
                onClick={handlePrev}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 sm:px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >

                <ArrowLeft size={17} />

                Previous

              </button>


              {/* Next or Submit Button */}
              <button
                type="button"
                disabled={isQuizLocked}
                onClick={
                  isLastQuestion
                    ? handleSubmit
                    : handleClick
                }
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 sm:px-5 py-3 text-sm font-semibold text-white transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                  isLastQuestion
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-indigo-600 hover:bg-indigo-700"
                }`}
              >

                {isSubmitting ? (

                  <>
                    <LoaderCircle
                      size={17}
                      className="animate-spin"
                    />

                    Evaluating...
                  </>

                ) : isLastQuestion ? (

                  <>
                    Submit Quiz

                    <Send size={16} />
                  </>

                ) : (

                  <>
                    Next Question

                    <ArrowRight size={17} />
                  </>

                )}

              </button>

            </div>

          </section>


          {/* Question Navigator */}
          <aside className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 lg:sticky lg:top-6">


            <div className="flex items-center gap-2">

              <ListChecks
                size={20}
                className="text-indigo-600"
              />

              <h3 className="font-bold text-slate-900">
                Question navigator
              </h3>

            </div>


            <p className="mt-2 text-xs text-slate-500">
              Jump directly to any question.
            </p>


            {/* Question Number Buttons */}
            <div className="grid grid-cols-5 gap-2 mt-5">

              {quiz.questions.map((question, index) => {

                const isCurrent = index === questionNO;

                const isAnswered = isQuestionAnswered(
                  question.question_id
                );

                return (

                  <button
                    type="button"
                    key={question.question_id}
                    disabled={isQuizLocked}
                    aria-current={
                      isCurrent ? "step" : undefined
                    }
                    aria-label={`Question ${index + 1}, ${
                      isAnswered
                        ? "answered"
                        : "unattempted"
                    }`}
                    onClick={() =>
                      handleQuestionJump(index)
                    }
                    className={`aspect-square rounded-lg border text-sm font-semibold transition-all cursor-pointer disabled:cursor-not-allowed ${
                      isCurrent
                        ? "bg-indigo-600 border-indigo-600 text-white shadow-sm"
                        : isAnswered
                        ? "bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:border-indigo-400"
                    }`}
                  >

                    {index + 1}

                  </button>

                );

              })}

            </div>


            {/* Navigator Legend */}
            <div className="mt-5 space-y-3 text-xs text-slate-500">

              <div className="flex items-center gap-2">

                <span className="w-3 h-3 rounded-sm bg-indigo-600" />

                Current question

              </div>

              <div className="flex items-center gap-2">

                <span className="w-3 h-3 rounded-sm bg-green-100 border border-green-300" />

                Answered

              </div>

              <div className="flex items-center gap-2">

                <span className="w-3 h-3 rounded-sm bg-slate-100 border border-slate-300" />

                Unattempted

              </div>

            </div>


            {/* Answer Summary */}
            <div className="mt-5 pt-5 border-t border-slate-100 grid grid-cols-2 gap-3">

              <div className="bg-green-50 rounded-xl p-3">

                <p className="text-xs text-green-700">
                  Answered
                </p>

                <p className="text-2xl font-bold text-green-600 mt-1">
                  {answeredCount}
                </p>

              </div>


              <div className="bg-slate-50 rounded-xl p-3">

                <p className="text-xs text-slate-500">
                  Remaining
                </p>

                <p className="text-2xl font-bold text-slate-700 mt-1">
                  {unattemptedCount}
                </p>

              </div>

            </div>


            {/* Submit Quiz Button */}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isQuizLocked}
              className="mt-5 w-full flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >

              {isSubmitting ? (

                <>
                  <LoaderCircle
                    size={17}
                    className="animate-spin"
                  />

                  Evaluating...
                </>

              ) : (

                <>
                  <Send size={16} />

                  Submit Quiz
                </>

              )}

            </button>

          </aside>

        </div>


        {/* Footer Information */}
        <footer className="mt-7 flex items-start justify-center gap-2 text-xs sm:text-sm text-slate-500">

          <Info
            size={16}
            className="shrink-0 mt-0.5"
          />

          <p>
            Your quiz will be automatically submitted
            when the timer ends.
          </p>

        </footer>

      </div>

    </main>

  );

}
