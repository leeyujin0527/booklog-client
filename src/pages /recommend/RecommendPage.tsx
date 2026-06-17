import React, { useState } from "react";
import { recommendBooks } from "../../api";
import { RecommendBook } from "../../types";
import BookCard from "./BookCard";

export default function BookRecommend() {
  const [message, setMessage] = useState("");
  const [books, setBooks] = useState<RecommendBook[]>([]);
  const [loading, setLoading] = useState(false);

  const handleRecommend = async () => {
    if (!message.trim()) return;
    setLoading(true);
    try {
      const res = await recommendBooks(message);
      setBooks(res.data.books);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 mt-14">
      <div className="flex flex-col gap-2 text-center">
        <span className="text-3xl font-bold text-gray-900">AI 도서 추천</span>
        <p className="text-sm leading-relaxed text-gray-500">
          지금 당신의 상황에 대해 자유롭게 적어주세요.
          <br />
          AI가 당신의 상황에 맞는 책을 추천해 줍니다.
        </p>
      </div>

      <div className="flex flex-col items-center gap-3">
        <textarea
          className="w-full max-w-xl h-40 border border-gray-300 rounded-lg p-4 text-sm text-gray-700 resize-none focus:outline-none focus:ring-2 focus:ring-[#6A4D47] focus:border-transparent"
          placeholder="예시) 난 요즘 진로에 대해 고민인 10대야. 관련 소설책을 읽고 싶어"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <button
          className="w-full max-w-xl py-2.5 text-sm text-white bg-gray-900 rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50"
          onClick={handleRecommend}
          disabled={loading}
        >
          {loading ? "추천 중..." : "추천받기"}
        </button>
      </div>

      {books.length > 0 && (
        <div className="flex flex-col items-center gap-4 mt-4">
          {books.map((book, index) => (
            <BookCard key={index} book={book} />
          ))}
        </div>
      )}
    </div>
  );
}