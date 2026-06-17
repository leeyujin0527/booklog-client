import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { signOut } from '../api';

function Header() {
  const navigate = useNavigate();
  const isLoggedIn = !!localStorage.getItem('token');

  const handleLogout = async () => {
    try {
      await signOut();
    } finally {
      localStorage.removeItem('token');
      navigate('/login');
    }
  };

  return (
    <header className="bg-[#FAFAF5] border-b border-gray-200">
      <div className="relative flex items-center h-16 max-w-6xl mx-auto">

        <div className="flex-1" />

        <nav className="flex items-center gap-1">
          {[
            { label: '책추천', to: '/' },
            { label: '마이페이지', to: '/mypage' },
          ].map(({ label, to }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `px-4 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                isActive ? 'text-[#6A4D47] font-medium' : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center justify-end flex-1 gap-2">
          {isLoggedIn ? (
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm text-gray-600 transition-colors border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-100"
            >
              로그아웃
            </button>
          ) : (
            <>
              <button
                onClick={() => navigate('/login')}
                className="px-4 py-2 text-sm text-gray-600 transition-colors border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-100"
              >
                로그인
              </button>
              <button
                onClick={() => navigate('/signup')}
                className="px-4 py-2 text-sm text-white transition-colors bg-gray-900 rounded-lg cursor-pointer hover:bg-gray-700"
              >
                회원가입
              </button>
            </>
          )}
        </div>

      </div>
    </header>
  );
}

export default Header;