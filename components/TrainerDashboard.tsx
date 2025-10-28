
import React, { useState } from 'react';
import type { Student, Workout, Notification, PastWorkout, ChatMessage } from '../types';
import { TrainerView } from '../types';
import { generateAIWorkout } from '../services/geminiService';
import { RobotIcon, UserPlusIcon, ChartIcon, MessageIcon, SyncIcon, ExportIcon, DumbbellIcon, UsersIcon, CalendarIcon } from './Icons';
import { ChatModal } from '../App';

// Sub-component for Student Profile View
const StudentProfileView: React.FC<{ student: Student; onBack: () => void; showNotification: (message: string, type?: Notification['type']) => void; onUpdateStudent: (student: Student) => void; }> = ({ student, onBack, showNotification, onUpdateStudent }) => {
    const [isChatOpen, setIsChatOpen] = useState(false);

    const handleSendMessage = (text: string) => {
        const newMessage: ChatMessage = { sender: 'trainer', text, timestamp: new Date().toISOString() };
        const updatedStudent: Student = {
            ...student,
            chatHistory: [...(student.chatHistory || []), newMessage],
        };
        onUpdateStudent(updatedStudent);
    };

    const InfoCard: React.FC<{ label: string; value: string | number; icon: string }> = ({ label, value, icon }) => (
        <div className="bg-gray-50 p-4 rounded-xl text-center">
            <div className="text-3xl mb-1">{icon}</div>
            <div className="font-bold text-lg text-gray-800">{value}</div>
            <div className="text-sm text-gray-500">{label}</div>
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
            <div className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl border border-gray-200 h-full">
                <h3 className="font-bold text-lg mb-4">Atividade Recente</h3>
                {workouts && workouts.length > 0 ? (
                    <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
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
                    <p className="text-sm text-gray-500 text-center pt-8">Nenhum treino registrado ainda.</p>
                )}
            </div>
        );
    };

    return (
        <div className="animate-fade-in">
            <div className="flex items-center gap-4 mb-6">
                 <button onClick={onBack} className="bg-white/80 backdrop-blur-sm p-3 rounded-full text-gray-600 hover:bg-gray-200 transition-all duration-300 shadow-md">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                </button>
                <div className="text-5xl">{student.avatar}</div>
                <h2 className="text-3xl font-bold text-gray-800">{student.name}</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                        <InfoCard label="Objetivo" value={student.goal} icon="🎯" />
                        <InfoCard label="Nível" value={student.level} icon="⭐" />
                        <InfoCard label="Idade" value={`${student.age} anos`} icon="🎂" />
                        <InfoCard label="Peso" value={`${student.weight} kg`} icon="⚖️" />
                        <InfoCard label="Altura" value={`${student.height} m`} icon="📏" />
                        <InfoCard label="Treinos" value={student.workoutsCompleted} icon="💪" />
                    </div>
                     <div className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl border border-gray-200">
                        <h3 className="text-xl font-bold mb-4">Ações</h3>
                        <div className="flex flex-col sm:flex-row gap-4">
                             <button onClick={() => showNotification(`Gerador de treino para ${student.name} em breve!`, 'primary')} className="flex-1 flex items-center justify-center gap-2 py-3 bg-cyan-500 text-white font-bold rounded-lg hover:bg-cyan-600 transition-colors">
                                <RobotIcon className="w-5 h-5" />
                                Gerar Treino IA
                            </button>
                             <button onClick={() => setIsChatOpen(true)} className="flex-1 flex items-center justify-center gap-2 py-3 border-2 border-cyan-400 text-cyan-500 font-bold rounded-lg hover:bg-cyan-50 transition-colors">
                                <MessageIcon className="w-5 h-5" />
                                Enviar Mensagem
                            </button>
                        </div>
                    </div>
                </div>
                <PastWorkoutsCard workouts={student.pastWorkouts} />
            </div>
            {isChatOpen && <ChatModal student={student} currentUser="trainer" onClose={() => setIsChatOpen(false)} onSendMessage={handleSendMessage} />}
        </div>
    );
};


// Sub-components for Trainer Dashboard
const DashboardHeader: React.FC<{ onLogout: () => void }> = ({ onLogout }) => (
    <header className="flex flex-col md:flex-row justify-between items-center bg-white/50 backdrop-blur-sm p-6 rounded-2xl mb-6 border border-gray-200 shadow-lg shadow-cyan-500/5">
        <div className="flex items-center gap-4">
            <div className="text-5xl">👨‍🏫</div>
            <div>
                <h2 className="text-2xl font-bold text-gray-800">Personal Dashboard</h2>
                <p className="text-gray-500">Gerencie seus alunos com eficiência</p>
            </div>
        </div>
        <button onClick={onLogout} className="mt-4 md:mt-0 bg-gray-200 text-gray-600 font-semibold px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors duration-300">
            Sair
        </button>
    </header>
);

const StatCard: React.FC<{ icon: React.ReactNode; value: string; label: string }> = ({ icon, value, label }) => (
    <div className="bg-white/70 backdrop-blur-sm p-4 rounded-2xl text-center border border-gray-200 transition-transform duration-300 hover:-translate-y-1">
        <div className="text-4xl text-cyan-500 mb-2 mx-auto w-12 h-12">{icon}</div>
        <div className="text-3xl font-extrabold text-gray-800">{value}</div>
        <div className="text-sm text-gray-500 font-semibold">{label}</div>
    </div>
);

const ActionButton: React.FC<{ icon: React.ReactNode; text: string; onClick: () => void }> = ({ icon, text, onClick }) => (
    <button onClick={onClick} className="bg-white/70 backdrop-blur-sm p-4 rounded-2xl text-center border border-gray-200 group hover:bg-cyan-400 hover:border-cyan-500 transition-all duration-300 hover:-translate-y-1">
        <div className="text-4xl text-cyan-500 mb-2 mx-auto w-12 h-12 group-hover:text-white transition-colors duration-300">{icon}</div>
        <div className="text-sm text-gray-700 font-semibold group-hover:text-white transition-colors duration-300">{text}</div>
    </button>
);

const StudentListItem: React.FC<{ student: Student; onView: (student: Student) => void }> = ({ student, onView }) => (
    <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
        <div className="text-3xl">{student.avatar}</div>
        <div className="flex-1">
            <div className="font-bold text-gray-800">{student.name}</div>
            <div className="text-sm text-gray-500">Último treino: {student.lastWorkout}</div>
        </div>
        <button onClick={() => onView(student)} className="bg-cyan-100 text-cyan-600 font-semibold px-4 py-2 rounded-lg hover:bg-cyan-200 transition-colors">
            Ver Perfil
        </button>
    </div>
);

const AIGeneratorModal: React.FC<{ students: Student[]; onClose: () => void; showNotification: (message: string, type?: Notification['type']) => void }> = ({ students, onClose, showNotification }) => {
    const [selectedStudentId, setSelectedStudentId] = useState<string>(students[0]?.id.toString() || '');
    const [frequency, setFrequency] = useState('3x por semana');
    const [isLoading, setIsLoading] = useState(false);
    const [generatedWorkout, setGeneratedWorkout] = useState<Workout | null>(null);

    const handleGenerate = async () => {
        const student = students.find(s => s.id.toString() === selectedStudentId);
        if (!student) {
            showNotification('Selecione um aluno válido.', 'error');
            return;
        }
        setIsLoading(true);
        setGeneratedWorkout(null);
        showNotification('🤖 Gerando treino com IA...', 'primary');
        const workout = await generateAIWorkout(student, frequency);
        setGeneratedWorkout(workout);
        setIsLoading(false);
        showNotification('Treino gerado com sucesso!', 'success');
    };
    
    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col max-h-[90vh]">
                <div className="p-4 border-b flex justify-between items-center">
                    <h3 className="text-lg font-bold">🤖 Gerador de Treino IA</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-2xl">&times;</button>
                </div>
                <div className="p-6 space-y-4 overflow-y-auto">
                    {!generatedWorkout ? (
                        <>
                            <div className="space-y-2">
                                <label htmlFor="student-select" className="font-semibold">Selecionar Aluno</label>
                                <select id="student-select" value={selectedStudentId} onChange={e => setSelectedStudentId(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md">
                                    {students.map(s => <option key={s.id} value={s.id}>{s.name} - {s.goal}</option>)}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="frequency" className="font-semibold">Frequência Semanal</label>
                                <select id="frequency" value={frequency} onChange={e => setFrequency(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md">
                                    <option>3x por semana</option>
                                    <option>4x por semana</option>
                                    <option>5x por semana</option>
                                </select>
                            </div>
                            <button onClick={handleGenerate} disabled={isLoading} className="w-full py-3 bg-gradient-to-r from-cyan-400 to-blue-500 text-white font-bold rounded-lg shadow-md hover:shadow-lg hover:-translate-y-1 transition-all duration-300 disabled:opacity-50">
                                {isLoading ? 'Gerando...' : '🎯 Gerar Treino Personalizado'}
                            </button>
                        </>
                    ) : (
                         <div className="bg-gray-50 p-4 rounded-lg">
                             <h4 className="font-bold text-xl mb-2">{generatedWorkout.name}</h4>
                             <p className="text-gray-600 mb-4">{generatedWorkout.description}</p>
                             <div className="space-y-2">
                                {generatedWorkout.exercises.map((ex, i) => (
                                    <div key={i} className="p-3 bg-white rounded-md border flex justify-between">
                                        <span className="font-semibold">{ex.name}</span>
                                        <span className="text-gray-500">{ex.sets}x {ex.reps} reps</span>
                                    </div>
                                ))}
                             </div>
                             <div className="flex gap-4 mt-4">
                                <button onClick={() => setGeneratedWorkout(null)} className="flex-1 py-2 border-2 border-gray-300 text-gray-700 font-bold rounded-lg hover:bg-gray-100 transition-colors">
                                    Gerar Novo
                                </button>
                                 <button onClick={() => { showNotification('Treino enviado para o aluno!', 'success'); onClose(); }} className="flex-1 py-2 bg-cyan-500 text-white font-bold rounded-lg hover:bg-cyan-600 transition-colors">
                                     Enviar para Aluno
                                 </button>
                             </div>
                         </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const AddStudentScreen: React.FC<{ onBack: () => void; onAddStudent: (student: Omit<Student, 'id' | 'workoutsCompleted' | 'lastWorkout' | 'avatar' | 'pastWorkouts' | 'chatHistory'>) => void; }> = ({ onBack, onAddStudent }) => {
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const newStudent = {
            name: formData.get('name') as string,
            phone: formData.get('phone') as string,
            age: parseInt(formData.get('age') as string),
            weight: parseFloat(formData.get('weight') as string),
            height: parseFloat(formData.get('height') as string),
            goal: formData.get('goal') as Student['goal'],
            level: formData.get('level') as Student['level'],
        };
        onAddStudent(newStudent);
        onBack();
    };

    return (
        <div className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl border border-gray-200">
             <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">Cadastrar Novo Aluno</h3>
                <button onClick={onBack} className="text-gray-500 hover:text-gray-800">&larr; Voltar</button>
             </div>
             <form onSubmit={handleSubmit} className="space-y-4">
                <input name="name" placeholder="Nome Completo" required className="w-full p-2 border border-gray-300 rounded-md"/>
                <input name="phone" type="tel" placeholder="Telefone (e.g., (99) 99999-9999)" required className="w-full p-2 border border-gray-300 rounded-md"/>
                <div className="grid grid-cols-3 gap-4">
                    <input name="age" type="number" placeholder="Idade" required className="w-full p-2 border border-gray-300 rounded-md"/>
                    <input name="weight" type="number" step="0.1" placeholder="Peso (kg)" required className="w-full p-2 border border-gray-300 rounded-md"/>
                    <input name="height" type="number" step="0.01" placeholder="Altura (m)" required className="w-full p-2 border border-gray-300 rounded-md"/>
                </div>
                <select name="goal" required className="w-full p-2 border border-gray-300 rounded-md">
                    <option value="Hipertrofia">Hipertrofia</option>
                    <option value="Emagrecimento">Emagrecimento</option>
                    <option value="Força">Força</option>
                </select>
                <select name="level" required className="w-full p-2 border border-gray-300 rounded-md">
                     <option value="Iniciante">Iniciante</option>
                     <option value="Intermediário">Intermediário</option>
                     <option value="Avançado">Avançado</option>
                </select>
                <button type="submit" className="w-full py-2 bg-cyan-500 text-white font-bold rounded-lg hover:bg-cyan-600">Cadastrar Aluno</button>
             </form>
        </div>
    );
};


interface TrainerDashboardProps {
  students: Student[];
  onLogout: () => void;
  showNotification: (message: string, type?: Notification['type']) => void;
  onAddStudent: (student: Omit<Student, 'id' | 'workoutsCompleted' | 'lastWorkout' | 'avatar' | 'pastWorkouts' | 'chatHistory'>) => void;
  onUpdateStudent: (student: Student) => void;
}

const TrainerDashboard: React.FC<TrainerDashboardProps> = ({ students, onLogout, showNotification, onAddStudent, onUpdateStudent }) => {
    const [view, setView] = useState<TrainerView>(TrainerView.Dashboard);
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleViewStudent = (student: Student) => {
        setSelectedStudent(student);
    };

    const handleBackToDashboard = () => {
        setSelectedStudent(null);
        setView(TrainerView.Dashboard);
    };

    const renderContent = () => {
        if (selectedStudent) {
            return <StudentProfileView student={selectedStudent} onBack={handleBackToDashboard} showNotification={showNotification} onUpdateStudent={onUpdateStudent} />;
        }

        if (view === TrainerView.AddStudent) {
            return <AddStudentScreen onBack={() => setView(TrainerView.Dashboard)} onAddStudent={onAddStudent} />;
        }

        // Main Dashboard View
        return (
            <>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
                    <StatCard icon={<UsersIcon />} value={students.length.toString()} label="Alunos Ativos" />
                    <StatCard icon={<DumbbellIcon />} value="156" label="Treinos Criados" />
                    <StatCard icon={<ChartIcon />} value="89%" label="Taxa de Adesão" />
                    <StatCard icon={<span className="font-sans">💰</span>} value="R$12.5k" label="Receita Mensal" />
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 bg-white/70 backdrop-blur-sm p-6 rounded-2xl border border-gray-200">
                        <h3 className="text-xl font-bold mb-4">Ações Rápidas</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            <ActionButton icon={<RobotIcon />} text="Criar Treino com IA" onClick={() => setIsModalOpen(true)} />
                            <ActionButton icon={<UserPlusIcon />} text="Adicionar Aluno" onClick={() => setView(TrainerView.AddStudent)} />
                            <ActionButton icon={<ChartIcon />} text="Ver Relatórios" onClick={() => showNotification('Relatórios em breve!', 'primary')} />
                            <ActionButton icon={<MessageIcon />} text="Mensagens (3)" onClick={() => showNotification('Mensagens em breve!', 'primary')} />
                            <ActionButton icon={<SyncIcon />} text="Sincronizar Dados" onClick={() => showNotification('Sincronizando...', 'primary')} />
                            <ActionButton icon={<ExportIcon />} text="Exportar Dados" onClick={() => showNotification('Exportando...', 'primary')} />
                        </div>
                    </div>
                    <div className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl border border-gray-200">
                        <h3 className="text-xl font-bold mb-4">Alunos Recentes</h3>
                        <div className="space-y-3">
                            {students.slice(0, 3).map(student => (
                                <StudentListItem key={student.id} student={student} onView={handleViewStudent} />
                            ))}
                        </div>
                    </div>
                </div>
            </>
        );
    };

    return (
        <div className="animate-fade-in">
            {!selectedStudent && <DashboardHeader onLogout={onLogout} />}
            {renderContent()}
            {isModalOpen && <AIGeneratorModal students={students} onClose={() => setIsModalOpen(false)} showNotification={showNotification} />}
        </div>
    );
};

export default TrainerDashboard;