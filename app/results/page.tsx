"use client";

import { useState } from "react";
import Link from "next/link";
import { useScore } from "@/hooks/useScore";
import { kanjiList } from "@/data/kanji8";

export default function ResultsPage() {
  const { getStats, clearRecords, records } = useScore();
  const stats = getStats();
  const [confirmClear, setConfirmClear] = useState(false);

  const pct = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;

  const weakEntries = Object.entries(stats.weakKanji)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10);

  const typeLabel: Record<string, string> = {
    reading: "よみ",
    writing: "かき",
    quiz: "クイズ",
  };

  const stars = pct >= 80 ? 3 : pct >= 50 ? 2 : 1;

  return (
    <main className="min-h-screen bg-gradient-to-b from-pink-100 to-rose-50 flex flex-col items-center px-4 py-6">
      <div className="w-full max-w-md flex items-center justify-between mb-6">
        <Link href="/" className="text-pink-700 font-bold text-lg hover:underline">
          ← もどる
        </Link>
      </div>

      <h2 className="text-2xl font-black text-pink-800 mb-6">🏆 せいせき</h2>

      {stats.total === 0 ? (
        <div className="text-center mt-10">
          <div className="text-6xl mb-4">📊</div>
          <p className="text-lg font-bold text-gray-600">まだもんだいをといていないよ！</p>
          <p className="text-sm text-gray-400 mt-2">れんしゅうしてからみてみよう</p>
          <Link href="/" className="inline-block mt-6 bg-pink-500 text-white font-black py-3 px-8 rounded-2xl text-lg">
            ホームにもどる
          </Link>
        </div>
      ) : (
        <>
          {/* Overall score card */}
          <div className="w-full max-w-md bg-white rounded-3xl shadow-lg p-6 mb-5 text-center">
            <div className="text-4xl mb-2">{"⭐".repeat(stars)}{"☆".repeat(3 - stars)}</div>
            <div className="text-5xl font-black text-pink-600 mb-1">{pct}%</div>
            <div className="text-gray-500 font-bold text-sm mb-3">
              {stats.total}もんちゅう {stats.correct}もんせいかい
            </div>

            {/* Progress bar */}
            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
              <div
                className="h-4 rounded-full transition-all duration-700"
                style={{
                  width: `${pct}%`,
                  background: pct >= 80 ? "#22c55e" : pct >= 50 ? "#f59e0b" : "#ef4444",
                }}
              />
            </div>
            <div className="text-xs text-gray-400 mt-1">
              {pct >= 80 ? "すごい！かんぺきだ！🌟" : pct >= 50 ? "いい感じ！もっとれんしゅうしよう💪" : "がんばれ！れんしゅうあるのみ！😊"}
            </div>
          </div>

          {/* By type */}
          <div className="w-full max-w-md bg-white rounded-2xl shadow p-4 mb-4">
            <h3 className="font-black text-gray-700 mb-3">もんだいべつ</h3>
            {(["reading", "writing", "quiz"] as const).map((type) => {
              const list = stats.byType[type];
              const c = list.filter((r) => r.correct).length;
              const t = list.length;
              const p = t > 0 ? Math.round((c / t) * 100) : 0;
              return (
                <div key={type} className="flex items-center gap-3 mb-2">
                  <span className="w-16 text-sm font-bold text-gray-500">{typeLabel[type]}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
                    <div
                      className="h-3 rounded-full bg-blue-500"
                      style={{ width: `${p}%` }}
                    />
                  </div>
                  <span className="text-sm font-black text-gray-700 w-16 text-right">
                    {c}/{t} ({p}%)
                  </span>
                </div>
              );
            })}
          </div>

          {/* Weak kanji */}
          {weakEntries.length > 0 && (
            <div className="w-full max-w-md bg-white rounded-2xl shadow p-4 mb-4">
              <h3 className="font-black text-gray-700 mb-3">⚠️ まちがえやすいかんじ</h3>
              <div className="flex flex-wrap gap-2">
                {weakEntries.map(([kanji, count]) => {
                  const kd = kanjiList.find((k) => k.kanji === kanji);
                  return (
                    <div
                      key={kanji}
                      className="bg-red-50 border-2 border-red-200 rounded-xl px-3 py-2 text-center"
                    >
                      <div className="text-2xl font-black text-red-600">{kanji}</div>
                      <div className="text-xs text-gray-500">{kd?.wordReading}</div>
                      <div className="text-xs text-red-400">{count}かいミス</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Recent history */}
          <div className="w-full max-w-md bg-white rounded-2xl shadow p-4 mb-4">
            <h3 className="font-black text-gray-700 mb-3">📋 さいきんのきろく</h3>
            <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
              {records.slice(-15).reverse().map((r, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <span className={r.correct ? "text-green-500" : "text-red-500"}>
                    {r.correct ? "⭕" : "❌"}
                  </span>
                  <span className="font-bold">{r.kanji}</span>
                  <span className="text-gray-400">{typeLabel[r.type]}</span>
                  <span className="text-gray-300 text-xs ml-auto">
                    {new Date(r.date).toLocaleString("ja-JP", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Clear button */}
          {!confirmClear ? (
            <button
              onClick={() => setConfirmClear(true)}
              className="text-gray-400 text-sm underline mt-2"
            >
              きろくをけす
            </button>
          ) : (
            <div className="flex gap-3 mt-2">
              <button
                onClick={() => { clearRecords(); setConfirmClear(false); }}
                className="bg-red-500 text-white font-bold px-4 py-2 rounded-xl"
              >
                けす
              </button>
              <button
                onClick={() => setConfirmClear(false)}
                className="bg-gray-200 text-gray-700 font-bold px-4 py-2 rounded-xl"
              >
                やめる
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}
