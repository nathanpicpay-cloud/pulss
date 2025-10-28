
export interface Student {
  id: number;
  name: string;
  phone: string;
  age: number;
  weight: number;
  height: number;
  goal: 'Hipertrofia' | 'Emagrecimento' | 'Resistência' | 'Força' | 'Condicionamento' | 'Reabilitação';
  level: 'Iniciante' | 'Intermediário' | 'Avançado';
  workoutsCompleted: number;
  lastWorkout: string;
  avatar: string;
  pastWorkouts?: PastWorkout[];
  chatHistory?: ChatMessage[];
}

export interface Exercise {
  name: string;
  sets: number;
  reps: string;
  weight?: string;
  rest: number;
}

export interface Workout {
  name: string;
  description: string;
  exercises: Exercise[];
}

export interface PastWorkout {
  date: string;
  name: string;
  duration: string;
}

export interface ChatMessage {
    sender: 'student' | 'trainer';
    text: string;
    timestamp: string;
}

export interface Notification {
  id: number;
  message: string;
  type: 'success' | 'primary' | 'error';
}

export enum UserType {
  Student = 'student',
  Trainer = 'trainer',
}

export enum TrainerView {
  Dashboard = 'dashboard',
  AddStudent = 'addStudent',
  Reports = 'reports',
  Messages = 'messages',
  Sync = 'sync',
  Export = 'export',
}