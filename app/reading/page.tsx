"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { getRandomQuestion, getReadingChoices } from "@/data/kanji8";
import type { KanjiData } from "@/data/kanji8";
import { useScore } from "@/hooks/useScore";
import Confetti from "@/components/Confetti";

type Phase = "setup" | "question" | "correct" | "wrong" | "finished";

const COUNT_OPTIONS = [5, 10, 15, 20];

export default function ReadingPage() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [totalCount, setTotalCount] = useState(10);
  const [current, setCurrent] = useState<KanjiData | null>(null);
  const [choices, setChoices] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [answered, setAnswered] = useState(0);       // 何問目か（1始まり）
  const [correctCount, setCorrectCount] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const { addRecord } = useScore();

  const loadQuestion = useCallback(() => {
    const q = getRandomQuestion();
    const c = getReadingChoices(q);
    setCurrent(q);
    setChoices(c);
    setPhase("question");
    setSelected(null);
  }, []);

  const startQuiz = (count: number) => {
    setTotalCount(count);
    setAnswered(0);
    setCorrectCount(0);
    const q = getRandomQuestion();
    const c = getReadingChoices(q);
    setCurrent(q);
    setChoices(c);
    setSelected(null);
    setPhase("question");
  };

  const handleAnswer = (choice: string) => {
    if (!current || phase !== "question") return;
    setSelected(choice);
    const isCorrect = choice === current.wordReading;
    const newAnswered = answered + 1;
    const newCorrect = correctCount + (isCorrect ? 1 : 0);
    setAnswered(newAnswered);
    setCorrectCount(newCorrect);
    addRecord({ type: "reading", kanji: current.kanji, correct: isCorrect });

    if (isCorrect) {
      setPhase("correct");
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 2500);
    } else {
      setPhase("wrong");
    }
  };

  const handleNext = () => {
    if (answered >= totalCount) {
      setPhase("finished");
    } else {
      loadQuestion();
    }
  };

  const pct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  // ---- セットアップ画面 ----
  if (phase === "setup") {
    return (
      <main className="min-h-screen bg-gradient-to-b from-blue-100 to-sky-50 flex flex-col items-center px-4 py-6">
        <div className="w-full max-w-md flex items-center mb-8">
          <Link href="/" className="text-blue-600 font-bold text-lg hover:underline">
            ← もどる
          </Link>
        </div>

        <div className="text-5xl mb-3">📖</div>
        <h2 className="text-2xl font-black text-blue-800 mb-2">よみ もんだい</h2>
        <p className="text-gray-500 font-bold mb-8">なんもん やる？</p>

        <div className="w-full max-w-md grid grid-cols-2 gap-4">
          {COUNT_OPTIONS.map((n) => (
            <button
              key={n}
              onClick={() => startQuiz(n)}
              className="bg-blue-500 hover:bg-blue-600 active:scale-95 text-white rounded-3xl py-8 shadow-lg transition-all flex flex-col items-center gap-1"
            >
              <span className="text-5xl font-black">{n}</span>
              <span className="text-lg font-bold">もん</span>
            </button>
          ))}
        </div>
      </main>
    );
  }

  // ---- 終了画面 ----
  if (phase === "finished") {
    const stars = pct >= 80 ? 3 : pct >= 50 ? 2 : 1;
    return (
      <main className="min-h-screen bg-gradient-to-b from-blue-100 to-sky-50 flex flex-col items-center justify-center px-4 py-6">
        <Confetti active={pct >= 80} />
        <div className="w-full max-w-md text-center">
          <div className="text-6xl mb-3">{"⭐".repeat(stars)}{"☆".repeat(3 - stars)}</div>
          <div className="text-3xl font-black text-blue-800 mb-1">おわったよ！</div>
          <div className="text-2xl font-bold text-gray-600 mb-6">
            {totalCount}もんちゅう <span className="text-green-600 font-black text-3xl">{correctCount}</span>もん せいかい！
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-lg mb-6">
            <div className="text-5xl font-black text-blue-600 mb-2">{pct}%</div>
            <div className="w-full bg-gray-200 rounded-full h-5 overflow-hidden">
              <div
                className="h-5 rounded-full transition-all duration-1000"
                style={{
                  width: `${pct}%`,
                  background: pct >= 80 ? "#22c55e" : pct >= 50 ? "#f59e0b" : "#ef4444",
                }}
              />
            </div>
            <div className="mt-3 text-base font-bold text-gray-500">
              {pct >= 80 ? "すごい！かんぺきだ！🌟" : pct >= 50 ? "いい感じ！もっとれんしゅうしよう💪" : "がんばれ！もう一回チャレンジ！😊"}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <button
              onClick={() => setPhase("setup")}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-black text-xl py-4 rounded-2xl shadow-lg transition-all active:scale-95"
            >
              🔁 もう一度やる
            </button>
            <Link
              href="/"
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-black text-xl py-4 rounded-2xl shadow transition-all active:scale-95 text-center block"
            >
              🏠 ホームにもどる
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!current) return null;

  // ---- 問題画面 ----
  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-100 to-sky-50 flex flex-col items-center px-4 py-6">
      <Confetti active={showConfetti} />

      {/* Header */}
      <div className="w-full max-w-md flex items-center justify-between mb-4">
        <Link href="/" className="text-blue-600 font-bold text-lg hover:underline">
          ← もどる
        </Link>
        <div className="text-base font-bold text-gray-600">
          ⭕{correctCount} / {answered}もん
        </div>
      </div>

      {/* 進捗バー */}
      <div className="w-full max-w-md mb-5">
        <div className="flex justify-between text-sm font-bold text-blue-700 mb-1">
          <span>📖 よみ もんだい</span>
          <span>{answered} / {totalCount}もん</span>
        </div>
        <div className="w-full bg-blue-100 rounded-full h-4 overflow-hidden">
          <div
            className="h-4 bg-blue-500 rounded-full transition-all duration-500"
            style={{ width: `${(answered / totalCount) * 100}%` }}
          />
        </div>
      </div>

      {/* Question card */}
      <div className="w-full max-w-md bg-white rounded-3xl shadow-lg p-6 mb-6 text-center">
        <p className="text-gray-500 font-bold mb-2 text-base">つぎのことばのよみかたは？</p>
        <div className="text-7xl font-black text-gray-800 my-4">{current.word}</div>
        <p className="text-gray-400 text-sm">（{current.meaning}）</p>
      </div>

      {/* Choices */}
      {phase === "question" && (
        <div className="w-full max-w-md grid grid-cols-2 gap-3">
          {choices.map((choice) => (
            <button
              key={choice}
              onClick={() => handleAnswer(choice)}
              className="bg-blue-500 hover:bg-blue-600 active:scale-95 text-white font-black text-xl py-5 rounded-2xl shadow transition-all"
            >
              {choice}
            </button>
          ))}
        </div>
      )}

      {/* 正解 */}
      {phase === "correct" && (
        <div className="w-full max-w-md text-center">
          <div className="text-6xl mb-2">🎉</div>
          <div className="text-3xl font-black text-green-600 mb-2">せいかい！</div>
          <div className="text-xl text-gray-600 mb-6">
            「{current.word}」は <span className="text-blue-700 font-black">{current.wordReading}</span> だよ！
          </div>
          <button
            onClick={handleNext}
            className="w-full bg-green-500 hover:bg-green-600 text-white font-black text-xl py-4 rounded-2xl shadow-lg transition-all active:scale-95"
          >
            {answered >= totalCount ? "🏁 けっかをみる" : "つぎのもんだい ➡️"}
          </button>
        </div>
      )}

      {/* 不正解 */}
      {phase === "wrong" && (
        <div className="w-full max-w-md text-center">
          <div className="text-6xl mb-2">😢</div>
          <div className="text-3xl font-black text-red-500 mb-2">もう一度がんばろう！</div>
          <div className="text-xl text-gray-600 mb-1">正しいよみかたは…</div>
          <div className="text-3xl font-black text-blue-700 mb-4">{current.wordReading}</div>
          <div className="grid grid-cols-2 gap-3 mb-4">
            {choices.map((choice) => (
              <div
                key={choice}
                className={`py-4 rounded-2xl font-black text-xl text-center ${
                  choice === current.wordReading
                    ? "bg-green-100 border-4 border-green-400 text-green-700"
                    : choice === selected
                    ? "bg-red-100 border-4 border-red-400 text-red-600"
                    : "bg-gray-100 text-gray-400"
                }`}
              >
                {choice}
                {choice === current.wordReading && " ✅"}
                {choice === selected && choice !== current.wordReading && " ❌"}
              </div>
            ))}
          </div>
          <button
            onClick={handleNext}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-black text-xl py-4 rounded-2xl shadow-lg transition-all active:scale-95"
          >
            {answered >= totalCount ? "🏁 けっかをみる" : "つぎのもんだい ➡️"}
          </button>
        </div>
      )}
    </main>
  );
}
