
import React, { useState, useCallback, useEffect, useRef } from 'react';
import LoginScreen from './components/LoginScreen';
import StudentDashboard from './components/StudentDashboard';
import TrainerDashboard from './components/TrainerDashboard';
import ActiveWorkoutScreen from './components/ActiveWorkoutScreen';
import type { Notification, Student, UserType, ChatMessage } from './types';
import { initializeData, updateStudents } from './services/jsonbinService';
import { initialStudents } from './data';

export const ChatModal: React.FC<{ 
    student: Student;
    currentUser: 'student' | 'trainer';
    onClose: () => void;
    onSendMessage: (messageText: string) => void;
}> = ({ student, currentUser, onClose, onSendMessage }) => {
    const [input, setInput] = useState('');
    const chatContainerRef = useRef<HTMLDivElement>(null);

    const messages = student.chatHistory || [];

    useEffect(() => {
        if(chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSendMessage = () => {
        if (!input.trim()) return;
        onSendMessage(input);
        setInput('');
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fade-in">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg flex flex-col max-h-[90vh]">
                <div className="p-4 border-b flex justify-between items-center">
                    <h3 className="text-lg font-bold">Chat com {currentUser === 'student' ? 'Personal' : student.name.split(' ')[0]}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-2xl">&times;</button>
                </div>
                <div ref={chatContainerRef} className="p-4 space-y-4 overflow-y-auto flex-1">
                    {messages.map((msg, index) => (
                        <div key={index} className={`flex ${msg.sender === currentUser ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-xs md:max-w-md px-4 py-2 rounded-2xl ${msg.sender === currentUser ? 'bg-cyan-500 text-white rounded-br-none' : 'bg-gray-100 text-gray-800 rounded-bl-none'}`}>
                                {msg.text}
                            </div>
                        </div>
                    ))}
                </div>
                <div className="p-4 border-t flex gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder="Digite sua mensagem..."
                        className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-full focus:outline-none focus:border-cyan-400"
                    />
                    <button onClick={handleSendMessage} className="px-6 py-2 bg-cyan-500 text-white font-semibold rounded-full hover:bg-cyan-600 disabled:bg-gray-300 transition-colors">
                        Enviar
                    </button>
                </div>
            </div>
        </div>
    );
};

const NotificationComponent: React.FC<{ notification: Notification; onDismiss: (id: number) => void }> = ({ notification, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(notification.id);
    }, 3000);
    return () => clearTimeout(timer);
  }, [notification, onDismiss]);

  const baseStyle = 'fixed top-5 right-5 p-4 rounded-lg shadow-lg text-white font-bold transition-all duration-300 transform';
  const typeStyles = {
    success: 'bg-gradient-to-r from-green-400 to-cyan-500',
    primary: 'bg-gradient-to-r from-cyan-500 to-blue-800',
    error: 'bg-gradient-to-r from-red-500 to-orange-500',
  };

  return (
    <div className={`${baseStyle} ${typeStyles[notification.type]}`} onClick={() => onDismiss(notification.id)}>
      {notification.message}
    </div>
  );
};

export default function App() {
  const [view, setView] = useState<'login' | 'student' | 'trainer' | 'workout'>('login');
  const [userType, setUserType] = useState<UserType | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  const showNotification = useCallback((message: string, type: Notification['type'] = 'success') => {
    const newNotification = { id: Date.now(), message, type };
    setNotifications(prev => [...prev, newNotification]);
  }, []);

  const dismissNotification = (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  useEffect(() => {
    const loadData = async () => {
        setIsLoadingData(true);
        try {
            const data = await initializeData(initialStudents);
            setStudents(data);
            showNotification("Dados sincronizados com sucesso!", "success");
        } catch (error) {
            console.error("Failed to initialize data:", error);
            setStudents(initialStudents);
            showNotification("Falha ao sincronizar. Usando dados de exemplo.", "error");
        } finally {
            setIsLoadingData(false);
        }
    };
    loadData();
  }, [showNotification]);
  
  const handleLogin = (type: UserType) => {
    setUserType(type);
    setView(type === 'student' ? 'student' : 'trainer');
    showNotification(`Bem-vindo! Login como ${type === 'student' ? 'Aluno' : 'Personal Trainer'} realizado.`, 'success');
  };

  const handleLogout = () => {
    setUserType(null);
    setView('login');
    showNotification('Logout realizado com sucesso.', 'primary');
  };

  const handleStartWorkout = () => setView('workout');
  const handleEndWorkout = () => setView('student');
  
  const handleUpdateStudent = async (updatedStudent: Student) => {
    const originalStudents = students;
    const updatedStudents = students.map(s => s.id === updatedStudent.id ? updatedStudent : s);
    setStudents(updatedStudents); // Optimistic update
    try {
        await updateStudents(updatedStudents);
    } catch (error) {
        console.error("Failed to update student:", error);
        showNotification("Erro ao salvar atualização do aluno.", "error");
        setStudents(originalStudents); // Revert on failure
    }
  };

  const handleAddStudent = async (newStudent: Omit<Student, 'id' | 'workoutsCompleted' | 'lastWorkout' | 'avatar' | 'pastWorkouts' | 'chatHistory'>) => {
    const studentWithDefaults: Student = {
        ...newStudent,
        id: students.length > 0 ? Math.max(...students.map(s => s.id)) + 1 : 1,
        workoutsCompleted: 0,
        lastWorkout: 'Nunca',
        avatar: newStudent.goal === 'Emagrecimento' ? '🔥' : '💪',
        pastWorkouts: [],
        chatHistory: [],
    };
    
    const updatedStudents = [...students, studentWithDefaults];
    
    // Optimistic UI update
    setStudents(updatedStudents);
    showNotification(`${newStudent.name} cadastrado com sucesso!`, 'success');

    try {
        await updateStudents(updatedStudents);
    } catch (error) {
        console.error("Failed to save new student", error);
        showNotification("Erro ao salvar o novo aluno na nuvem.", "error");
        // Revert state on failure
        setStudents(students);
    }
  };

  const renderView = () => {
    switch (view) {
      case 'student':
        return <StudentDashboard onLogout={handleLogout} onStartWorkout={handleStartWorkout} showNotification={showNotification} student={students[0]} onUpdateStudent={handleUpdateStudent} />;
      case 'trainer':
        return <TrainerDashboard students={students} onLogout={handleLogout} showNotification={showNotification} onAddStudent={handleAddStudent} onUpdateStudent={handleUpdateStudent} />;
      case 'workout':
        return <ActiveWorkoutScreen onEndWorkout={handleEndWorkout} showNotification={showNotification} />;
      case 'login':
      default:
        return <LoginScreen onLogin={handleLogin} />;
    }
  };

  if (isLoadingData) {
    return (
      <div className="flex flex-col gap-4 justify-center items-center min-h-screen text-white/80 font-semibold text-lg bg-gradient-to-br from-[#0A1128] to-[#1E1E1E]">
        <div className="flex items-center gap-3">
            <svg className="animate-spin h-6 w-6 text-cyan-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Sincronizando com o banco de dados...
        </div>
        <p className="text-sm text-white/50">⚡ PulseAI Trainer</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-gray-800 font-sans antialiased relative">
      <div className="absolute inset-0 -z-10 h-full w-full bg-white bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] bg-[size:6rem_4rem]"><div className="absolute bottom-0 left-0 right-0 top-0 bg-[radial-gradient(circle_800px_at_100%_200px,#d5c5ff,transparent)]"></div></div>
      <main className="container mx-auto p-4 md:p-6 lg:p-8">
        {renderView()}
      </main>
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-3">
        {notifications.map(n => (
          <NotificationComponent key={n.id} notification={n} onDismiss={dismissNotification} />
        ))}
      </div>
    </div>
  );
}