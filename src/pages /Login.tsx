import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { signIn } from '../api';

type LoginLocationState = {
  from?: {
    pathname?: string;
    search?: string;
    hash?: string;
  };
};

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const getRedirectPath = () => {
    const from = (location.state as LoginLocationState | null)?.from;
    const pathname = from?.pathname || '/';
    const search = from?.search || '';
    const hash = from?.hash || '';

    return pathname === '/login' ? '/' : `${pathname}${search}${hash}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await signIn(form.email, form.password);
      localStorage.setItem('token', res.data.session.access_token);
      navigate(getRedirectPath(), { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.message || '로그인에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[70vh]">
      <div className="w-full max-w-sm p-8 bg-white border border-gray-200 rounded-2xl">
        <h1 className="mb-6 text-xl font-semibold text-gray-900">로그인</h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-600">이메일</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="example@email.com"
              className="px-4 py-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:border-[#6A4D47] transition-colors"
              required
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm text-gray-600">비밀번호</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="비밀번호를 입력하세요"
              className="px-4 py-2.5 text-sm border border-gray-300 rounded-lg outline-none focus:border-[#6A4D47] transition-colors"
              required
            />
          </div>

          {error && (
            <p className="text-sm text-red-500">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 py-2.5 text-sm text-white bg-gray-900 rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? '로그인 중...' : '로그인'}
          </button>
        </form>

        <p className="mt-4 text-sm text-center text-gray-500">
          계정이 없으신가요?{' '}
          <Link to="/signup" className="text-[#6A4D47] hover:underline">
            회원가입
          </Link>
        </p>
      </div>
    </div>
  );
}
