
import React, { useState, useCallback } from 'react';
import type { Student, Notification, PastWorkout, ChatMessage } from '../types';
import { CalendarIcon, MessageIcon } from './Icons';
import { ChatModal } from '../App';

const DashboardHeader: React.FC<{ student: Student; onLogout: () => void }> = ({ student, onLogout }) => (
  <header className="flex flex-col md:flex-row justify-between items-center bg-white/50 backdrop-blur-sm p-6 rounded-2xl mb-6 border border-gray-200 shadow-lg shadow-cyan-500/5">
    <div className="flex items-center gap-4">
      <div className="text-5xl">{student.avatar}</div>
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Olá, {student.name.split(' ')[0]}!</h2>
        <p className="text-gray-500">Pronto para treinar hoje?</p>
      </div>
    </div>
    <button onClick={onLogout} className="mt-4 md:mt-0 bg-gray-200 text-gray-600 font-semibold px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors duration-300">
      Sair
    </button>
  </header>
);

const TodayWorkoutCard: React.FC<{ onStartWorkout: () => void }> = ({ onStartWorkout }) => (
  <div className="bg-gradient-to-br from-cyan-400 to-green-300 p-6 rounded-2xl text-slate-800 shadow-xl">
    <h3 className="text-2xl font-bold mb-2">Treino de Hoje</h3>
    <p className="opacity-80 mb-1">Treino A - Peito e Tríceps</p>
    <p className="opacity-80 mb-4 font-medium">⏱️ 45 minutos • 🔥 350 kcal</p>
    <button onClick={onStartWorkout} className="w-full py-3 bg-white/40 backdrop-blur-sm text-slate-900 font-bold rounded-lg hover:bg-white/60 transition-transform duration-300 hover:-translate-y-1">
      Iniciar Treino
    </button>
  </div>
);

const StatCard: React.FC<{ icon: string; value: string; label: string }> = ({ icon, value, label }) => (
  <div className="bg-white/70 backdrop-blur-sm p-4 rounded-2xl text-center border border-gray-200 transition-transform duration-300 hover:-translate-y-1">
    <div className="text-4xl mb-2">{icon}</div>
    <div className="text-3xl font-extrabold text-gray-800">{value}</div>
    <div className="text-sm text-gray-500 font-semibold">{label}</div>
  </div>
);

const PastWorkoutsCard: React.FC<{ workouts?: PastWorkout[] }> = ({ workouts }) => {
    const getDayOfWeek = (dateString: string): string => {
        try {
            const [day, month] = dateString.split('/');
            const currentYear = new Date().getFullYear();
            const date = new Date(currentYear, parseInt(month) - 1, parseInt(day));
            const dayOfWeek = date.toLocaleDateString('pt-BR', { weekday: 'long' });
            return dayOfWeek.charAt(0).toUpperCase() + dayOfWeek.slice(1);
        } catch (e) {
            console.error("Error parsing date:", e);
            return '';
        }
    };

    return (
        <div className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl border border-gray-200">
            <h3 className="font-bold text-lg mb-4">Histórico de Treinos</h3>
            {workouts && workouts.length > 0 ? (
                <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
                    {workouts.map((workout, index) => (
                        <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                            <div>
                                <p className="font-semibold text-gray-800">{workout.name}</p>
                                <p className="text-sm text-gray-500 flex items-center gap-2">
                                    <span className="flex items-center gap-1" title={getDayOfWeek(workout.date)}>
                                        <CalendarIcon className="w-4 h-4" />
                                        {workout.date}
                                    </span>
                                    <span>•</span>
                                    <span>⏱️ {workout.duration}</span>
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-sm text-gray-500 text-center">Nenhum treino registrado ainda.</p>
            )}
        </div>
    );
};

interface StudentDashboardProps {
  onLogout: () => void;
  onStartWorkout: () => void;
  showNotification: (message: string, type?: Notification['type']) => void;
  student: Student;
  onUpdateStudent: (student: Student) => void;
}

const StudentDashboard: React.FC<StudentDashboardProps> = ({ onLogout, onStartWorkout, showNotification, student, onUpdateStudent }) => {
  const [isChatOpen, setIsChatOpen] = useState(false);

  const handleSendMessage = (text: string) => {
    const newMessage: ChatMessage = { sender: 'student', text, timestamp: new Date().toISOString() };
    const updatedStudent: Student = {
        ...student,
        chatHistory: [...(student.chatHistory || []), newMessage],
    };
    onUpdateStudent(updatedStudent);
  };

  return (
    <>
      <DashboardHeader student={student} onLogout={onLogout} />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in-up">
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-6">
          <TodayWorkoutCard onStartWorkout={onStartWorkout} />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <StatCard icon="💪" value="12" label="Treinos este mês" />
            <StatCard icon="🔥" value="2.8k" label="Calorias queimadas" />
            <StatCard icon="⏱️" value="8h" label="Tempo total" />
            <StatCard icon="📈" value="+5kg" label="Progresso" />
          </div>
        </div>

        {/* Side Column */}
        <div className="space-y-6">
          <div className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl border border-gray-200">
            <h3 className="font-bold text-lg mb-2">Progresso Semanal</h3>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div className="bg-gradient-to-r from-cyan-400 to-green-300 h-2.5 rounded-full" style={{ width: '60%' }}></div>
            </div>
            <p className="text-center text-sm text-gray-500 mt-2">3 de 5 treinos completos</p>
          </div>
          <div className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl border border-gray-200">
            <h3 className="font-bold text-lg mb-4">Próximos Treinos</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="font-semibold text-cyan-600">Amanhã</span>
                <span className="text-gray-700">Treino B - Costas e Bíceps</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="font-semibold text-cyan-600">Sexta-feira</span>
                <span className="text-gray-700">Treino C - Pernas</span>
              </div>
            </div>
          </div>
          <PastWorkoutsCard workouts={student.pastWorkouts} />
          <div className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl border border-gray-200">
            <h3 className="font-bold text-lg mb-2 flex items-center gap-2"><MessageIcon className="w-5 h-5" /> Chat com Personal</h3>
            <p className="text-sm text-gray-500 mb-4">Converse com seu personal para tirar dúvidas e receber orientações.</p>
            <button onClick={() => setIsChatOpen(true)} className="w-full py-2 bg-cyan-500 text-white font-bold rounded-lg hover:bg-cyan-600 transition-colors">
              Abrir Chat
            </button>
          </div>
        </div>
      </div>
      {isChatOpen && <ChatModal student={student} currentUser="student" onClose={() => setIsChatOpen(false)} onSendMessage={handleSendMessage} />}
    </>
  );
};

export default StudentDashboard;