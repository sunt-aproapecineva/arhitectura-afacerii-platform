export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'student' | 'admin';
  created_at: string;
}

export interface Module {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  order_index: number;
  etapa: string;
  saptamana: string;
  lessons: Lesson[];
  exercises: Exercise[];
  deliverable: string;
}

export interface Lesson {
  id: string;
  module_id: string;
  title: string;
  description: string;
  video_url: string;
  pdf_url?: string;
  duration_min: number;
  order_index: number;
  is_published: boolean;
}

export interface Exercise {
  id: string;
  module_id: string;
  title: string;
  description: string;
  order_index: number;
}

export interface Progress {
  user_id: string;
  lesson_id: string;
  completed_at: string;
}

export interface MockUser extends User {
  password_hash: string;
}
