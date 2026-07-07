export interface Book {
    id: number;
    title: string;
    author: string;
    status: 'want' | 'reading' | 'done';
    review: string;
    user_id: string;
    created_at: string;
  }
  
  export interface RecommendBook {
    title: string;
    author: string;
    reason: string;
    url: string;
  }
  
  export interface Briefing {
    title: string;
    summary: string;
    background: string;
    author_info: string;
    keywords: string[];
  }
  export interface User {
    id: string;
    email: string;
  }