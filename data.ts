
import type { Student } from './types';

export const initialStudents: Student[] = [
  { 
    id: 1, 
    name: 'João Silva',
    phone: '(11) 98765-4321',
    age: 28, 
    weight: 80, 
    height: 1.78, 
    goal: 'Hipertrofia', 
    level: 'Intermediário', 
    workoutsCompleted: 12, 
    lastWorkout: 'Hoje', 
    avatar: '🏃‍♂️',
    pastWorkouts: [
        { date: '25/07', name: 'Treino A - Peito e Tríceps', duration: '48 min' },
        { date: '23/07', name: 'Treino C - Pernas', duration: '55 min' },
        { date: '22/07', name: 'Treino B - Costas e Bíceps', duration: '42 min' },
        { date: '20/07', name: 'Treino A - Peito e Tríceps', duration: '45 min' },
    ],
    chatHistory: [
        { sender: 'trainer', text: 'Olá João, tudo bem? Vi que completou seu treino de peito hoje, parabéns pelo progresso!', timestamp: new Date(Date.now() - 86400000).toISOString() },
        { sender: 'student', text: 'Opa, tudo certo! Valeu! O treino foi ótimo.', timestamp: new Date().toISOString() },
    ]
  },
  { id: 2, name: 'Maria Santos', phone: '(21) 91234-5678', age: 35, weight: 65, height: 1.65, goal: 'Emagrecimento', level: 'Iniciante', workoutsCompleted: 8, lastWorkout: 'Ontem', avatar: '🏃‍♀️', pastWorkouts: [], chatHistory: [] },
  { id: 3, name: 'Pedro Costa', phone: '(31) 95555-8888', age: 42, weight: 85, height: 1.82, goal: 'Força', level: 'Avançado', workoutsCompleted: 15, lastWorkout: 'Hoje', avatar: '🏋️‍♂️', pastWorkouts: [], chatHistory: [] },
];