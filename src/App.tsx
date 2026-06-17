import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import BookRecommend from "./pages /recommend/RecommendPage";
import Briefing from "./pages /briefing/BriefingPage";
import MyPage from "./pages /myPage/MyPage";
import Login from "./pages /Login";
import SignUp from "./pages /SignUp";
import PrivateRoute from "./components/PrivateRoute";

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#F9FAF6]">
        <Header />
        <main className="max-w-6xl px-6 py-8 mx-auto">
          <Routes>
            <Route path="/" element={
              <PrivateRoute>
                <BookRecommend />
              </PrivateRoute>
              } />
            <Route
              path="/mypage"
              element={
                <PrivateRoute>
                  <MyPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/briefing/:bookTitle"
              element={
                <PrivateRoute>
                  <Briefing />
                </PrivateRoute>
              }
            />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
