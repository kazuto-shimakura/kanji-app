"use client";

import { useState, useEffect } from "react";

export interface ScoreRecord {
  type: "reading" | "writing" | "quiz";
  kanji: string;
  correct: boolean;
  date: string;
}

export function useScore() {
  const [records, setRecords] = useState<ScoreRecord[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("kanji8-scores");
    if (saved) {
      try {
        setRecords(JSON.parse(saved));
      } catch {
        setRecords([]);
      }
    }
  }, []);

  const addRecord = (record: Omit<ScoreRecord, "date">) => {
    const newRecord: ScoreRecord = { ...record, date: new Date().toISOString() };
    const updated = [...records, newRecord].slice(-200);
    setRecords(updated);
    localStorage.setItem("kanji8-scores", JSON.stringify(updated));
  };

  const clearRecords = () => {
    setRecords([]);
    localStorage.removeItem("kanji8-scores");
  };

  const getStats = () => {
    const total = records.length;
    const correct = records.filter((r) => r.correct).length;
    const byType = {
      reading: records.filter((r) => r.type === "reading"),
      writing: records.filter((r) => r.type === "writing"),
      quiz: records.filter((r) => r.type === "quiz"),
    };
    const weakKanji = records
      .filter((r) => !r.correct)
      .reduce<Record<string, number>>((acc, r) => {
        acc[r.kanji] = (acc[r.kanji] || 0) + 1;
        return acc;
      }, {});

    return { total, correct, byType, weakKanji };
  };

  return { records, addRecord, clearRecords, getStats };
}
