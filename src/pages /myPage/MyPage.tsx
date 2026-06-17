import React, { useEffect, useState } from "react";
import { getBookshelf, updateBookStatus, writeReview, deleteBook } from "../../api";
import { Book } from "../../types";

type Tab = "want" | "reading" | "done";

const TAB_LABELS: Record<Tab, string> = {
  want: "읽고 싶어요",
  reading: "읽는 중",
  done: "다 읽었어요",
};

export default function MyPage() {
  const [books, setBooks] = useState<Record<Tab, Book[]>>({ want: [], reading: [], done: [] });
  const [activeTab, setActiveTab] = useState<Tab>("reading");
  const [loading, setLoading] = useState(true);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [reviewText, setReviewText] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

  const fetchBooks = async () => {
    try {
      const res = await getBookshelf();
      setBooks(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBooks(); }, []);

  const handleStatusChange = async (book: Book, status: Tab) => {
    try {
      await updateBookStatus(book.id, status);
      fetchBooks();
    } catch (err) { console.error(err); }
  };

  const handleDeleteConfirm = async () => {
    if (deleteTargetId === null) return;
    try {
      await deleteBook(deleteTargetId);
      setDeleteTargetId(null);
      fetchBooks();
    } catch (err) { console.error(err); }
  };

  const handleCardClick = (book: Book) => {
    if (book.status !== "done") return;
    setSelectedBook(book);
    setReviewText(book.review || "");
  };

  const handleReviewSubmit = async () => {
    if (!selectedBook) return;
    setReviewLoading(true);
    try {
      await writeReview(selectedBook.id, reviewText);
      setSelectedBook(null);
      fetchBooks();
    } catch (err) { console.error(err); }
    finally { setReviewLoading(false); }
  };

  if (loading) return <div className="mt-20 text-center">불러오는 중...</div>;

  const total = books.want.length + books.reading.length + books.done.length;

  return (
    <div className="flex flex-col max-w-4xl gap-10 mx-auto mt-10">

      {/* 헤더 */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">마이페이지</h1>
        <p className="mt-1 text-sm text-gray-500">평온한 서재에서의 기록들. 당신의 독서 여정과 그 속에 머물렀던 감정의 흔적을 확인하세요.</p>
      </div>

      {/* 통계 + 지금 읽는 책 */}
      <div className="flex gap-6">

        {/* 통계 카드 */}
        <div className="flex flex-col justify-between w-64 p-6 bg-white border border-gray-200 rounded-2xl shrink-0">
          <div>
            <p className="mb-4 text-sm font-medium text-gray-500">나의 독서 통계</p>
            <div className="flex flex-col gap-3">
              <div>
                <span className="text-3xl font-bold text-gray-900">{books.reading.length}</span>
                <span className="ml-2 text-sm text-gray-500">읽고 있는 책</span>
              </div>
              <div>
                <span className="text-3xl font-bold text-gray-900">{books.done.length}</span>
                <span className="ml-2 text-sm text-gray-500">완독한 책</span>
              </div>
              <div>
                <span className="text-3xl font-bold text-gray-900">{books.want.length}</span>
                <span className="ml-2 text-sm text-gray-500">읽고 싶은 책</span>
              </div>
            </div>
          </div>
          <button className="w-full py-2.5 mt-6 text-sm text-white bg-[#6A4D47] rounded-xl hover:bg-[#5a3d37] transition-colors">
            새로운 기록 추가
          </button>
        </div>

        {/* 지금 읽고 있는 책 */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">지금 읽고 있는 책</h2>
            <button
              onClick={() => setActiveTab("reading")}
              className="text-sm text-gray-400 hover:text-gray-700"
            >
              전체보기 →
            </button>
          </div>
          <div className="flex gap-4 pb-2 overflow-x-auto">
            {books.reading.length === 0 ? (
              <p className="text-sm text-gray-400">읽고 있는 책이 없어요.</p>
            ) : (
              books.reading.slice(0, 3).map((book) => (
                <div
                  key={book.id}
                  onClick={() => handleCardClick(book)}
                  className="flex flex-col w-40 gap-2 cursor-pointer shrink-0"
                >
                  <div className="flex items-center justify-center w-40 text-xs text-gray-400 bg-gray-200 h-52 rounded-xl">
                    표지
                  </div>
                  <span className="text-sm font-bold text-gray-900 line-clamp-1">{book.title}</span>
                  <span className="text-xs text-gray-500">{book.author} 저</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 독서 감정 기록 (소감) */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900">독서 감정 기록</h2>
            <p className="text-sm text-gray-400">문장 사이에서 느꼈던 찰나의 감정들을 모았습니다.</p>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          {books.done.filter(b => b.review).length === 0 ? (
            <p className="text-sm text-gray-400">소감을 작성한 책이 없어요.</p>
          ) : (
            books.done.filter(b => b.review).map((book) => (
              <div key={book.id} className="flex items-start gap-4 pb-6 border-b border-gray-100">
                <div className="w-24 text-right shrink-0">
                  <p className="text-sm font-bold text-gray-700">
                    {new Date(book.created_at).toLocaleDateString("ko-KR", { year: "numeric", month: "2-digit", day: "2-digit" })}
                  </p>
                  <p className="text-xs text-gray-400">
                    {new Date(book.created_at).toLocaleDateString("ko-KR", { weekday: "long" }).toUpperCase()}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-[#f5ede9] flex items-center justify-center text-lg shrink-0">
                  📖
                </div>
                <div className="flex-1">
                  <p className="mb-1 text-sm font-bold text-gray-900">{book.title}</p>
                  <p className="text-sm leading-relaxed text-gray-600">"{book.review}"</p>
                </div>
                <button
                  onClick={() => handleCardClick(book)}
                  className="px-3 py-1 text-xs text-gray-400 border border-gray-200 rounded-lg hover:bg-gray-50 shrink-0"
                >
                  수정
                </button>
              </div>
            ))
          )}
        </div>

        {books.done.filter(b => b.review).length > 0 && (
          <div className="flex justify-center mt-8">
            <button className="px-6 py-2.5 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">
              전체 기록 불러오기
            </button>
          </div>
        )}
      </div>

      {/* 탭 & 책 목록 */}
      <div>
        <div className="flex mb-4 border-b border-gray-200">
          {(["want", "reading", "done"] as Tab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-sm font-medium transition-colors ${
                activeTab === tab
                  ? "border-b-2 border-[#6A4D47] text-[#6A4D47]"
                  : "text-gray-400 hover:text-gray-700"
              }`}
            >
              {TAB_LABELS[tab]}
              <span className="ml-2 text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                {books[tab].length}
              </span>
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          {books[activeTab].length === 0 ? (
            <p className="py-16 text-sm text-center text-gray-400">책이 없어요.</p>
          ) : (
            books[activeTab].map((book) => (
              <div
                key={book.id}
                onClick={() => handleCardClick(book)}
                className="flex items-start justify-between p-5 transition-shadow bg-white border border-gray-200 cursor-pointer rounded-xl hover:shadow-md"
              >
                <div className="flex flex-col gap-1">
                  <span className="text-base font-bold text-gray-900">{book.title}</span>
                  <span className="text-sm text-gray-500">{book.author}</span>
                  {book.review && (
                    <p className="mt-1 text-xs text-gray-400 line-clamp-1">💬 {book.review}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 ml-4 shrink-0">
                  <select
                    value={book.status}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => handleStatusChange(book, e.target.value as Tab)}
                    className="px-2 py-1 text-xs text-gray-600 border border-gray-200 rounded-lg focus:outline-none"
                  >
                    <option value="want">읽고 싶어요</option>
                    <option value="reading">읽는 중</option>
                    <option value="done">다 읽었어요</option>
                  </select>
                  <button
                    onClick={(e) => { e.stopPropagation(); setDeleteTargetId(book.id); }}
                    className="px-2 py-1 text-xs text-red-400 transition-colors hover:text-red-600"
                  >
                    삭제
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* 삭제 확인 모달 */}
      {deleteTargetId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setDeleteTargetId(null)}>
          <div className="flex flex-col w-full max-w-sm gap-4 p-6 mx-4 bg-white rounded-2xl" onClick={(e) => e.stopPropagation()}>
            <p className="text-sm font-medium text-center text-gray-800">정말 삭제할까요?</p>
            <div className="flex justify-center gap-2">
              <button onClick={() => setDeleteTargetId(null)} className="px-4 py-2 text-sm text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50">취소</button>
              <button onClick={handleDeleteConfirm} className="px-4 py-2 text-sm text-white bg-red-500 rounded-lg hover:bg-red-600">삭제</button>
            </div>
          </div>
        </div>
      )}

      {/* 소감 모달 */}
      {selectedBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setSelectedBook(null)}>
          <div className="flex flex-col w-full max-w-md gap-4 p-6 mx-4 bg-white rounded-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-bold text-gray-900">{selectedBook.title}</h2>
              <span className="text-sm text-gray-500">{selectedBook.author}</span>
            </div>
            <textarea
              className="w-full h-36 border border-gray-200 rounded-xl p-3 text-sm text-gray-700 resize-none focus:outline-none focus:ring-2 focus:ring-[#6A4D47]"
              placeholder="이 책에 대한 소감을 적어보세요."
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setSelectedBook(null)} className="px-4 py-2 text-sm text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-50">취소</button>
              <button onClick={handleReviewSubmit} disabled={reviewLoading} className="px-4 py-2 text-sm text-white bg-[#6A4D47] rounded-lg hover:bg-[#5a3d37] disabled:opacity-50">
                {reviewLoading ? "저장 중..." : "저장"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}