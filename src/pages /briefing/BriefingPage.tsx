import React, { useCallback, useEffect, useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { getBookBriefing, addBook } from "../../api";
import { Briefing } from "../../types";

const isUnauthorizedError = (err: unknown) =>
  (err as any)?.response?.status === 401;

export default function BriefingPage() {
  const { bookTitle } = useParams<{ bookTitle: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const decodedTitle = bookTitle ? decodeURIComponent(bookTitle) : "";
  const [briefing, setBriefing] = useState<Briefing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showDropdown, setShowDropdown] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const [addDone, setAddDone] = useState(false);

  const redirectToLogin = useCallback((message = "로그인이 필요합니다. 로그인 페이지로 이동합니다.") => {
    localStorage.removeItem("token");
    alert(message);
    navigate("/login", { replace: true, state: { from: location } });
  }, [location, navigate]);

  useEffect(() => {
    if (!decodedTitle) return;
    setLoading(true);
    setBriefing(null);
    setError(null);
    setAddDone(false);

    const fetchBriefing = async () => {
      try {
        const res = await getBookBriefing(decodedTitle);
        setBriefing(res.data);
      } catch (err: any) {
        if (isUnauthorizedError(err)) {
          redirectToLogin("로그인 세션이 만료되었습니다. 다시 로그인해주세요.");
          return;
        }
        setError(err?.response?.data?.message || err?.message || "알 수 없는 오류");
      } finally {
        setLoading(false);
      }
    };

    fetchBriefing();
  }, [decodedTitle, redirectToLogin]);

  const handleAddBook = async (status: "want" | "reading" | "done") => {
    if (!briefing) return;
    setAddLoading(true);
    setShowDropdown(false);
    try {
      await addBook(briefing.title, "", status);
      setAddDone(true);
    } catch (err) {
      console.error(err);
      if (isUnauthorizedError(err)) {
        redirectToLogin("로그인 세션이 만료되었습니다. 다시 로그인해주세요.");
        return;
      }
      alert("서재에 담는 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
    } finally {
      setAddLoading(false);
    }
  };

  if (loading) return <div className="mt-20 text-center">불러오는 중...</div>;
  if (error) return <div className="mt-20 text-center text-red-500">에러: {error}</div>;
  if (!briefing) return <div className="mt-20 text-center">데이터가 없어요.</div>;

  return (
    <div className="flex flex-col max-w-3xl gap-12 px-6 py-10 mx-auto">

      {/* 헤더 */}
      <div className="flex flex-col gap-3">
        <span className="text-xs font-semibold text-[#6A4D47] bg-[#f5ede9] px-2 py-1 rounded w-fit">
          MONTHLY PICK
        </span>
        <h1 className="text-4xl font-bold text-gray-900">{briefing.title}</h1>
        <p className="text-sm leading-relaxed text-gray-500">{briefing.background}</p>

        {/* 서재 담기 버튼 */}
        <div className="relative mt-2 w-fit">
          {addDone ? (
            <span className="flex items-center gap-2 px-4 py-2 text-sm text-gray-500 bg-gray-100 rounded-lg">
              ✅ 서재에 담겼어요
            </span>
          ) : (
            <button
              onClick={() => {
                if (!localStorage.getItem('token')) {
                  redirectToLogin();
                  return;
                }
                setShowDropdown((prev) => !prev);
              }}
              disabled={addLoading}
              className="flex items-center gap-2 bg-[#6A4D47] text-white text-sm px-4 py-2 rounded-lg hover:bg-[#5a3d37] transition-colors disabled:opacity-50"
            >
              🔖 {addLoading ? "담는 중..." : "나의 서재에 담기"}
            </button>
          )}

          {showDropdown && (
            <div className="absolute left-0 z-10 w-40 mt-1 overflow-hidden bg-white border border-gray-200 shadow-lg top-full rounded-xl">
              {[
                { value: "want", label: "📚 읽고 싶어요" },
                { value: "reading", label: "📖 읽는 중" },
                { value: "done", label: "✅ 다 읽었어요" },
              ].map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => handleAddBook(value as "want" | "reading" | "done")}
                  className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-[#f5ede9] hover:text-[#6A4D47] transition-colors"
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 작가 */}
      <div className="flex flex-col gap-2 p-6 bg-gray-50 rounded-xl">
        <span className="text-xs text-gray-400">✏️ 작가 (Author)</span>
        <h2 className="text-xl font-bold text-gray-900">{briefing.title} 저자</h2>
        <p className="text-sm leading-relaxed text-gray-600">{briefing.author_info}</p>
      </div>

      {/* 시대적 배경 */}
      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-bold text-gray-900">🏛 시대적 배경 (Historical Background)</h2>
        <div className="border-l-4 border-[#6A4D47] pl-4">
          <p className="text-sm leading-relaxed text-gray-700">{briefing.background}</p>
        </div>
      </div>

      {/* 핵심 키워드 */}
      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-bold text-gray-900">🔑 핵심 키워드 (Key Keywords)</h2>
        <div className="grid grid-cols-3 gap-4">
          {briefing.keywords.map((keyword, index) => (
            <div key={index} className="flex flex-col gap-2 p-4 bg-gray-50 rounded-xl">
              <span className="text-lg">📌</span>
              <span className="text-sm font-bold text-gray-900">{keyword}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
