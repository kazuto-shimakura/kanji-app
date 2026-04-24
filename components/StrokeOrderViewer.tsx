"use client";

import { useEffect, useState, useRef } from "react";

interface StrokeOrderViewerProps {
  kanji: string;
  word?: string;
  wordReading?: string;
}

const STROKE_COLORS = [
  "#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4",
  "#3b82f6", "#8b5cf6", "#ec4899", "#14b8a6", "#f43f5e",
  "#84cc16", "#a855f7", "#0ea5e9", "#fb923c",
];

export default function StrokeOrderViewer({ kanji, word, wordReading }: StrokeOrderViewerProps) {
  const [strokes, setStrokes] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  // step: 0 = 全部表示, 1〜N = N画目まで表示
  const [step, setStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(false);
    setStep(0);
    setStrokes([]);
    if (intervalRef.current) clearInterval(intervalRef.current);

    const cp = kanji.codePointAt(0);
    if (!cp) { setError(true); setLoading(false); return; }
    const hex = cp.toString(16).padStart(5, "0");
    const url = `https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/${hex}.svg`;

    fetch(url)
      .then((r) => { if (!r.ok) throw new Error("not found"); return r.text(); })
      .then((svg) => {
        const parser = new DOMParser();
        const doc = parser.parseFromString(svg, "image/svg+xml");
        const paths = Array.from(doc.querySelectorAll("path")).filter((p) =>
          /-s\d+$/.test(p.getAttribute("id") ?? "")
        );
        paths.sort((a, b) => {
          const na = parseInt(a.getAttribute("id")?.match(/-s(\d+)$/)?.[1] ?? "0");
          const nb = parseInt(b.getAttribute("id")?.match(/-s(\d+)$/)?.[1] ?? "0");
          return na - nb;
        });
        const ds = paths.map((p) => p.getAttribute("d") ?? "").filter(Boolean);
        setStrokes(ds);
        setStep(0); // 最初は非表示（ボタンで操作する）
        setLoading(false);
      })
      .catch(() => { setError(true); setLoading(false); });

    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [kanji]);

  // アニメーション
  const startAnimation = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setStep(0);
    setIsAnimating(true);
    let i = 0;
    intervalRef.current = setInterval(() => {
      i++;
      setStep(i);
      if (i >= strokes.length) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setIsAnimating(false);
      }
    }, 700);
  };

  const stopAnimation = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsAnimating(false);
  };

  const getStartPoint = (d: string) => {
    const m = d.match(/M\s*([\d.]+)[,\s]([\d.]+)/);
    if (!m) return null;
    return { x: parseFloat(m[1]), y: parseFloat(m[2]) };
  };

  // ---- ローディング ----
  if (loading) {
    return (
      <div className="flex flex-col items-center gap-3 py-8">
        <div className="text-5xl animate-bounce">⏳</div>
        <p className="text-gray-400 font-bold">かきじゅんをよみこんでいます…</p>
      </div>
    );
  }

  // ---- エラー ----
  if (error || strokes.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-4 text-center">
        <div className="text-8xl font-black text-gray-800">{kanji}</div>
        {word && <div className="text-lg text-gray-500">「{word}」({wordReading})</div>}
        <p className="text-sm text-orange-500 font-bold mt-2">
          ⚠️ インターネットにつながっていないため<br />かきじゅんをひょうじできませんでした
        </p>
      </div>
    );
  }

  const visible = step; // 何画まで表示するか
  const total = strokes.length;

  return (
    <div className="flex flex-col items-center gap-4 w-full">

      {/* 漢字 + 情報 */}
      <div className="text-center">
        <div className="text-7xl font-black text-gray-800 leading-none">{kanji}</div>
        {word && (
          <div className="text-base text-gray-500 mt-1">
            れいぶん：「{word}」（{wordReading}）
          </div>
        )}
      </div>

      {/* 現在の画数インジケーター */}
      <div className="flex items-center gap-2">
        <span className="text-base font-bold text-gray-500">
          {visible === 0 ? "さいしょ" : `${visible}かくめ`}
          <span className="text-gray-400"> / {total}かく</span>
        </span>
      </div>

      {/* SVGキャンバス（大きく） */}
      <div className="relative w-full max-w-xs mx-auto">
        <div className="bg-amber-50 rounded-3xl border-4 border-yellow-300 shadow-lg overflow-hidden p-2">
          <svg
            viewBox="0 0 109 109"
            className="w-full aspect-square rounded-2xl bg-white block"
          >
            {/* 補助線 */}
            <line x1="54.5" y1="0" x2="54.5" y2="109" stroke="#fecaca" strokeWidth="0.8" strokeDasharray="4,4" />
            <line x1="0" y1="54.5" x2="109" y2="54.5" stroke="#fecaca" strokeWidth="0.8" strokeDasharray="4,4" />

            {/* 全画を薄く表示（ガイド） */}
            {strokes.map((d, i) => (
              <path
                key={`ghost-${i}`}
                d={d}
                stroke="#e5e7eb"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            ))}

            {/* 表示済みの画（カラー・完了した画） */}
            {strokes.slice(0, Math.max(0, visible - 1)).map((d, i) => (
              <path
                key={`done-${i}`}
                d={d}
                stroke={STROKE_COLORS[i % STROKE_COLORS.length]}
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                opacity="0.55"
              />
            ))}

            {/* 現在の画（太く・鮮明に強調） */}
            {visible > 0 && (() => {
              const d = strokes[visible - 1];
              const color = STROKE_COLORS[(visible - 1) % STROKE_COLORS.length];
              const pt = getStartPoint(d);
              return (
                <g>
                  {/* 太い白縁 */}
                  <path d={d} stroke="white" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  {/* 本体 */}
                  <path d={d} stroke={color} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                  {/* 開始点バッジ */}
                  {pt && (
                    <>
                      <circle cx={pt.x} cy={pt.y} r="7" fill={color} stroke="white" strokeWidth="1.5" />
                      <text
                        x={pt.x} y={pt.y + 0.5}
                        textAnchor="middle" dominantBaseline="middle"
                        fontSize="6.5" fill="white" fontWeight="bold"
                      >
                        {visible}
                      </text>
                    </>
                  )}
                </g>
              );
            })()}

            {/* 全部表示モード: 番号はSVG内に描かず下のドットで対応 */}
          </svg>
        </div>
      </div>

      {/* 画数ドット（タップするとその画にジャンプ・番号バッジ表示） */}
      <div className="w-full max-w-xs">
        <p className="text-center text-xs text-gray-400 font-bold mb-1">
          ▼ ばんごうをタップするとその画がみられるよ
        </p>
        <div className="flex flex-wrap gap-1.5 justify-center">
          {strokes.map((_, i) => {
            const isCurrent = i === visible - 1;
            const isShown = i < visible;
            return (
              <button
                key={i}
                onClick={() => { stopAnimation(); setStep(i + 1); }}
                className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-black transition-all active:scale-90 border-2"
                style={{
                  backgroundColor: isShown ? STROKE_COLORS[i % STROKE_COLORS.length] : "#f3f4f6",
                  color: isShown ? "white" : "#9ca3af",
                  borderColor: isCurrent ? "white" : "transparent",
                  transform: isCurrent ? "scale(1.3)" : "scale(1)",
                  boxShadow: isCurrent
                    ? `0 0 0 3px ${STROKE_COLORS[i % STROKE_COLORS.length]}`
                    : "none",
                }}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* 前後ボタン */}
      <div className="flex items-center gap-3 w-full max-w-xs">
        <button
          onClick={() => { stopAnimation(); setStep((s) => Math.max(0, s - 1)); }}
          disabled={visible === 0 || isAnimating}
          className="flex-1 py-3 bg-gray-200 hover:bg-gray-300 disabled:opacity-40 text-gray-700 font-black text-xl rounded-2xl transition-all active:scale-95"
        >
          ◀ まえ
        </button>

        <button
          onClick={() => { stopAnimation(); setStep(0); }}
          disabled={isAnimating}
          className="px-3 py-3 bg-gray-100 hover:bg-gray-200 text-gray-500 font-bold text-sm rounded-2xl transition-all active:scale-95"
        >
          最初
        </button>

        <button
          onClick={() => { stopAnimation(); setStep((s) => Math.min(total, s + 1)); }}
          disabled={visible >= total || isAnimating}
          className="flex-1 py-3 bg-gray-200 hover:bg-gray-300 disabled:opacity-40 text-gray-700 font-black text-xl rounded-2xl transition-all active:scale-95"
        >
          つぎ ▶
        </button>
      </div>

      {/* アニメーション・全部みるボタン */}
      <div className="flex gap-3 w-full max-w-xs">
        <button
          onClick={isAnimating ? stopAnimation : startAnimation}
          className={`flex-1 py-3 font-black text-base rounded-2xl shadow transition-all active:scale-95 text-white ${
            isAnimating ? "bg-red-500 hover:bg-red-600" : "bg-orange-500 hover:bg-orange-600"
          }`}
        >
          {isAnimating ? "⏹ ストップ" : "▶️ じゅんばんにみる"}
        </button>
        <button
          onClick={() => { stopAnimation(); setStep(total); }}
          className="flex-1 py-3 bg-blue-500 hover:bg-blue-600 text-white font-black text-base rounded-2xl shadow transition-all active:scale-95"
        >
          📋 全部みる
        </button>
      </div>
    </div>
  );
}
