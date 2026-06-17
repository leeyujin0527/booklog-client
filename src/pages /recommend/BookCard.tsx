import React from "react";
import { useNavigate } from "react-router-dom";
import { RecommendBook } from "../../types";

interface Props {
  book: RecommendBook;
}

export default function BookCard({ book }: Props) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/briefing/${encodeURIComponent(book.title)}`);
  };

  return (
    <div
      onClick={handleClick}
      className="flex flex-col w-full max-w-xl gap-2 p-5 transition-shadow bg-white border border-gray-200 cursor-pointer rounded-xl hover:shadow-md"
    >
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-base font-bold text-gray-900">
            {book.title}
          </span>

          <span className="text-sm text-gray-500">
            {book.author}
          </span>
        </div>

        <span className="text-xs text-[#6A4D47] bg-[#f5ede9] px-2 py-1 rounded font-semibold whitespace-nowrap ml-3">
          브리핑 보기 →
        </span>
      </div>

      <p className="text-sm leading-relaxed text-gray-600">
        {book.reason}
      </p>

      {book.url && (
        <a
          href={book.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="text-xs text-blue-500 underline w-fit"
        >
          도서 링크
        </a>
      )}
    </div>
  );
}