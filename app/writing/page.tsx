"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { getRandomQuestion } from "@/data/kanji8";
import type { KanjiData } from "@/data/kanji8";
import { useScore } from "@/hooks/useScore";
import HandwritingCanvas from "@/components/HandwritingCanvas";
import StrokeOrderViewer from "@/components/StrokeOrderViewer";
import Confetti from "@/components/Confetti";

type Phase = "setup" | "question" | "check" | "result" | "finished";

const COUNT_OPTIONS = [5, 10, 15, 20];

export default function WritingPage() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [totalCount, setTotalCount] = useState(10);
  const [current, setCurrent] = useState<KanjiData | null>(null);
  const [judged, setJudged] = useState<boolean | null>(null);
  const [answered, setAnswered] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const { addRecord } = useScore();

  const loadQuestion = useCallback(() => {
    const q = getRandomQuestion();
    setCurrent(q);
    setPhase("question");
    setJudged(null);
  }, []);

  const startQuiz = (count: number) => {
    setTotalCount(count);
    setAnswered(0);
    setCorrectCount(0);
    const q = getRandomQuestion();
    setCurrent(q);
    setJudged(null);
    setPhase("question");
  };

  const handleDrawingComplete = () => {
    setPhase("check");
  };

  const handleJudge = (correct: boolean) => {
    if (!current) return;
    setJudged(correct);
    const newAnswered = answered + 1;
    const newCorrect = correctCount + (correct ? 1 : 0);
    setAnswered(newAnswered);
    setCorrectCount(newCorrect);
    addRecord({ type: "writing", kanji: current.kanji, correct });
    if (correct) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 2500);
    }
    setPhase("result");
  };

  const handleNext = () => {
    if (answered >= totalCount) {
      setPhase("finished");
    } else {
      loadQuestion();
    }
  };

  const pct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  // ---- セットアップ ----
  if (phase === "setup") {
    return (
      <main className="min-h-screen bg-gradient-to-b from-green-100 to-emerald-50 flex flex-col items-center px-4 py-6">
        <div className="w-full max-w-md flex items-center mb-8">
          <Link href="/" className="text-green-700 font-bold text-lg hover:underline">← もどる</Link>
        </div>
        <div className="text-5xl mb-3">✏️</div>
        <h2 className="text-2xl font-black text-green-800 mb-2">かき もんだい</h2>
        <p className="text-gray-500 font-bold mb-8">なんもん やる？</p>
        <div className="w-full max-w-md grid grid-cols-2 gap-4">
          {COUNT_OPTIONS.map((n) => (
            <button
              key={n}
              onClick={() => startQuiz(n)}
              className="bg-green-500 hover:bg-green-600 active:scale-95 text-white rounded-3xl py-8 shadow-lg transition-all flex flex-col items-center gap-1"
            >
              <span className="text-5xl font-black">{n}</span>
              <span className="text-lg font-bold">もん</span>
            </button>
          ))}
        </div>
      </main>
    );
  }

  // ---- 終了 ----
  if (phase === "finished") {
    const stars = pct >= 80 ? 3 : pct >= 50 ? 2 : 1;
    return (
      <main className="min-h-screen bg-gradient-to-b from-green-100 to-emerald-50 flex flex-col items-center justify-center px-4 py-6">
        <Confetti active={pct >= 80} />
        <div className="w-full max-w-md text-center">
          <div className="text-6xl mb-3">{"⭐".repeat(stars)}{"☆".repeat(3 - stars)}</div>
          <div className="text-3xl font-black text-green-800 mb-1">おわったよ！</div>
          <div className="text-2xl font-bold text-gray-600 mb-6">
            {totalCount}もんちゅう <span className="text-green-600 font-black text-3xl">{correctCount}</span>もん できた！
          </div>
          <div className="bg-white rounded-3xl p-6 shadow-lg mb-6">
            <div className="text-5xl font-black text-green-600 mb-2">{pct}%</div>
            <div className="w-full bg-gray-200 rounded-full h-5 overflow-hidden">
              <div
                className="h-5 rounded-full transition-all duration-1000"
                style={{ width: `${pct}%`, background: pct >= 80 ? "#22c55e" : pct >= 50 ? "#f59e0b" : "#ef4444" }}
              />
            </div>
            <div className="mt-3 text-base font-bold text-gray-500">
              {pct >= 80 ? "すごい！かんぺきだ！🌟" : pct >= 50 ? "いい感じ！もっとれんしゅうしよう💪" : "がんばれ！もう一回チャレンジ！😊"}
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <button onClick={() => setPhase("setup")} className="w-full bg-green-500 hover:bg-green-600 text-white font-black text-xl py-4 rounded-2xl shadow-lg transition-all active:scale-95">
              🔁 もう一度やる
            </button>
            <Link href="/" className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-black text-xl py-4 rounded-2xl shadow transition-all active:scale-95 text-center block">
              🏠 ホームにもどる
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!current) return null;

  return (
    <main className="min-h-screen bg-gradient-to-b from-green-100 to-emerald-50 flex flex-col items-center px-4 py-6">
      <Confetti active={showConfetti} />

      {/* ヘッダー */}
      <div className="w-full max-w-md flex items-center justify-between mb-4">
        <Link href="/" className="text-green-700 font-bold text-lg hover:underline">← もどる</Link>
        <div className="text-base font-bold text-gray-600">⭕{correctCount} / {answered}もん</div>
      </div>

      {/* 進捗バー */}
      <div className="w-full max-w-md mb-5">
        <div className="flex justify-between text-sm font-bold text-green-700 mb-1">
          <span>✏️ かき もんだい</span>
          <span>{answered} / {totalCount}もん</span>
        </div>
        <div className="w-full bg-green-100 rounded-full h-4 overflow-hidden">
          <div
            className="h-4 bg-green-500 rounded-full transition-all duration-500"
            style={{ width: `${(answered / totalCount) * 100}%` }}
          />
        </div>
      </div>

      {/* ---- 問題フェーズ ---- */}
      {phase === "question" && (
        <>
          {/* 問題カード：1文字のよみと意味を表示 */}
          <div className="w-full max-w-md bg-white rounded-3xl shadow-lg p-5 mb-5 text-center">
            <p className="text-gray-500 font-bold mb-2 text-sm">このよみかたの かんじを 1もじ かいてみよう！</p>

            {/* よみ（大きく） */}
            <div className="text-6xl font-black text-blue-700 my-3 tracking-widest">
              {current.reading}
            </div>

            {/* 意味・例文ヒント */}
            <div className="text-sm text-gray-400 mt-1">いみ：{current.meaning}</div>
            <div className="mt-2 bg-yellow-50 rounded-xl px-3 py-1 inline-block text-sm text-yellow-700 font-bold">
              れいぶん：「{current.wordReading}」
            </div>
          </div>

          <HandwritingCanvas onComplete={handleDrawingComplete} />

          <p className="mt-4 text-gray-500 text-sm font-medium text-center">
            かけたら「できた！」ボタンをおそう
          </p>
        </>
      )}

      {/* ---- 確認フェーズ ---- */}
      {phase === "check" && (
        <div className="w-full max-w-md text-center">
          <div className="bg-white rounded-3xl shadow-lg p-6 mb-5">
            <p className="text-gray-500 font-bold mb-2 text-sm">こたえはこの かんじ！</p>

            {/* 正解の漢字を大きく */}
            <div className="text-9xl font-black text-gray-800 my-4 leading-none">
              {current.kanji}
            </div>

            <div className="text-2xl font-bold text-blue-700 mt-2">{current.reading}</div>
            <div className="text-sm text-gray-400 mt-1">{current.meaning}</div>
            <div className="mt-2 text-sm text-gray-400">
              れいぶん：「{current.word}」（{current.wordReading}）
            </div>
          </div>

          <p className="text-lg font-black text-gray-700 mb-4">
            じぶんでかいた かんじと くらべてみよう！
          </p>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => handleJudge(true)}
              className="bg-green-500 hover:bg-green-600 text-white font-black text-xl py-6 rounded-2xl shadow-lg transition-all active:scale-95"
            >
              ⭕ できた！
            </button>
            <button
              onClick={() => handleJudge(false)}
              className="bg-orange-500 hover:bg-orange-600 text-white font-black text-xl py-6 rounded-2xl shadow-lg transition-all active:scale-95"
            >
              🔁 もう一度
            </button>
          </div>
        </div>
      )}

      {/* ---- 結果 + 書き順 ---- */}
      {phase === "result" && (
        <div className="w-full max-w-md">
          {/* 結果バナー */}
          <div
            className={`rounded-2xl p-4 mb-4 text-center ${
              judged ? "bg-green-100 border-4 border-green-400" : "bg-orange-100 border-4 border-orange-400"
            }`}
          >
            <div className="text-4xl mb-1">{judged ? "🎉" : "😊"}</div>
            <div className={`text-2xl font-black ${judged ? "text-green-700" : "text-orange-700"}`}>
              {judged ? "すごい！できたね！" : "つぎはかけるよ！"}
            </div>
          </div>

          {/* 書き順ビューア */}
          <div className="bg-white rounded-3xl shadow-lg p-4 mb-4">
            <h3 className="text-center text-lg font-black text-gray-700 mb-4">
              📝 「{current.kanji}」のかきじゅん
            </h3>
            <StrokeOrderViewer
              kanji={current.kanji}
              word={current.word}
              wordReading={current.wordReading}
            />
          </div>

          <button
            onClick={handleNext}
            className="w-full bg-green-500 hover:bg-green-600 text-white font-black text-xl py-4 rounded-2xl shadow-lg transition-all active:scale-95"
          >
            {answered >= totalCount ? "🏁 けっかをみる" : "つぎのもんだい ➡️"}
          </button>
        </div>
      )}
    </main>
  );
}
