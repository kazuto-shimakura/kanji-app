"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { kanjiList, getReadingChoices } from "@/data/kanji8";
import type { KanjiData } from "@/data/kanji8";
import { useScore } from "@/hooks/useScore";
import StrokeOrderViewer from "@/components/StrokeOrderViewer";
import Confetti from "@/components/Confetti";

type Phase = "question" | "correct" | "wrong";

export default function ReviewPage() {
  const { records, getStats, addRecord } = useScore();
  const [reviewList, setReviewList] = useState<KanjiData[]>([]);
  const [current, setCurrent] = useState<KanjiData | null>(null);
  const [choices, setChoices] = useState<string[]>([]);
  const [phase, setPhase] = useState<Phase>("question");
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [showConfetti, setShowConfetti] = useState(false);
  const [showStroke, setShowStroke] = useState(false);
  const [queueIndex, setQueueIndex] = useState(0);

  useEffect(() => {
    const stats = getStats();
    const weakKanjiKeys = Object.keys(stats.weakKanji);

    if (weakKanjiKeys.length === 0) {
      // No weak kanji: review all
      setReviewList([...kanjiList].sort(() => Math.random() - 0.5));
    } else {
      // Sort by mistake count descending
      const sorted = weakKanjiKeys
        .sort((a, b) => (stats.weakKanji[b] ?? 0) - (stats.weakKanji[a] ?? 0))
        .map((k) => kanjiList.find((kd) => kd.kanji === k))
        .filter(Boolean) as KanjiData[];
      setReviewList(sorted);
    }
    setQueueIndex(0);
  }, []);

  useEffect(() => {
    if (reviewList.length === 0) return;
    const idx = queueIndex % reviewList.length;
    const q = reviewList[idx];
    const c = getReadingChoices(q);
    setCurrent(q);
    setChoices(c);
    setPhase("question");
    setSelected(null);
    setShowStroke(false);
  }, [reviewList, queueIndex]);

  const handleAnswer = (choice: string) => {
    if (!current || phase !== "question") return;
    setSelected(choice);
    const isCorrect = choice === current.wordReading;
    setScore((s) => ({
      correct: s.correct + (isCorrect ? 1 : 0),
      total: s.total + 1,
    }));
    addRecord({ type: "reading", kanji: current.kanji, correct: isCorrect });

    if (isCorrect) {
      setPhase("correct");
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 2500);
    } else {
      setPhase("wrong");
    }
  };

  const next = () => {
    setQueueIndex((i) => i + 1);
  };

  if (reviewList.length === 0) return (
    <main className="min-h-screen bg-gradient-to-b from-purple-100 to-violet-50 flex flex-col items-center justify-center px-4">
      <div className="text-5xl mb-4">📚</div>
      <p className="text-xl font-black text-purple-700">よみこみちゅう…</p>
    </main>
  );

  if (!current) return null;

  return (
    <main className="min-h-screen bg-gradient-to-b from-purple-100 to-violet-50 flex flex-col items-center px-4 py-6">
      <Confetti active={showConfetti} />

      <div className="w-full max-w-md flex items-center justify-between mb-6">
        <Link href="/" className="text-purple-700 font-bold text-lg hover:underline">
          ← もどる
        </Link>
        <div className="text-base font-bold text-gray-600">
          ⭕{score.correct} / {score.total}もん
        </div>
      </div>

      <h2 className="text-2xl font-black text-purple-800 mb-2">🔄 ふくしゅう</h2>
      <p className="text-sm text-purple-600 font-medium mb-4">
        まちがえた かんじを おさらいしよう！
      </p>

      <div className="w-full max-w-md bg-white rounded-3xl shadow-lg p-6 mb-6 text-center">
        <p className="text-gray-500 font-bold mb-2 text-sm">よみかたは？</p>
        <div className="text-7xl font-black text-gray-800 my-4">{current.word}</div>
        <p className="text-gray-400 text-sm">{current.meaning}</p>
      </div>

      {phase === "question" && (
        <div className="w-full max-w-md grid grid-cols-2 gap-3">
          {choices.map((choice) => (
            <button
              key={choice}
              onClick={() => handleAnswer(choice)}
              className="bg-purple-500 hover:bg-purple-600 active:scale-95 text-white font-black text-xl py-5 rounded-2xl shadow transition-all"
            >
              {choice}
            </button>
          ))}
        </div>
      )}

      {phase !== "question" && (
        <div className="w-full max-w-md text-center">
          <div className="text-5xl mb-2">{phase === "correct" ? "🎉" : "😢"}</div>
          <div className={`text-2xl font-black mb-4 ${phase === "correct" ? "text-green-600" : "text-red-500"}`}>
            {phase === "correct" ? "せいかい！" : "もう一度がんばろう！"}
          </div>

          {phase === "wrong" && (
            <div className="bg-white rounded-2xl p-4 mb-4 text-center">
              <p className="text-gray-500 text-sm mb-1">ただしいよみかたは…</p>
              <p className="text-3xl font-black text-blue-700">{current.wordReading}</p>
            </div>
          )}

          {/* Stroke order toggle */}
          <button
            onClick={() => setShowStroke((v) => !v)}
            className="w-full mb-3 bg-yellow-400 hover:bg-yellow-500 text-yellow-900 font-black text-lg py-3 rounded-2xl shadow transition-all active:scale-95"
          >
            {showStroke ? "▲ かきじゅんをとじる" : "📝 かきじゅんをみる"}
          </button>

          {showStroke && (
            <div className="bg-white rounded-2xl p-4 mb-4">
              <StrokeOrderViewer
                kanji={current.kanji}
                word={current.word}
                wordReading={current.wordReading}
              />
            </div>
          )}

          <button
            onClick={next}
            className="w-full bg-purple-500 hover:bg-purple-600 text-white font-black text-xl py-4 rounded-2xl shadow-lg transition-all active:scale-95"
          >
            つぎのもんだい ➡️
          </button>
        </div>
      )}
    </main>
  );
}
