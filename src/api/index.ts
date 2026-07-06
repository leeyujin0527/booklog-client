import axios from 'axios';
import { RecommendBook } from '../types';
const api = axios.create({
  baseURL: 'https://booklog-server.onrender.com',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 책 추천
export const recommendBooks = (message: string) =>
  api.post<{ books: RecommendBook[] }>('/api/recommend', { message });

// 책 브리핑
export const getBookBriefing = (bookTitle: string) =>
  api.get(`/api/briefing/${bookTitle}`);

// 책장 조회
export const getBookshelf = () =>
  api.get('/api/bookshelf');

// 책장에 책 추가
export const addBook = (title: string, author: string, status: string) =>
  api.post('/api/bookshelf', { title, author, status });

// 책 상태 변경
export const updateBookStatus = (id: number, status: string) =>
  api.patch(`/api/bookshelf/${id}`, { status });

// 소감 작성
export const writeReview = (id: number, review: string) =>
  api.patch(`/api/bookshelf/${id}/review`, { review });

// 책 삭제
export const deleteBook = (id: number) =>
  api.delete(`/api/bookshelf/${id}`);

// 회원가입
export const signUp = (email: string, password: string) =>
  api.post('/api/auth/signup', { email, password });

// 로그인
export const signIn = (email: string, password: string) =>
  api.post('/api/auth/login', { email, password });

// 로그아웃
export const signOut = () =>
  api.post('/api/auth/logout');

export default api;