
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import type { Exercise, Notification } from '../types';

const workoutPlan: Exercise[] = [
    { name: 'Supino Reto', sets: 4, reps: '10', weight: '35kg', rest: 90 },
    { name: 'Supino Inclinado', sets: 3, reps: '12', weight: '40kg', rest: 90 },
    { name: 'Crucifixo', sets: 3, reps: '15', weight: '15kg', rest: 60 },
    { name: 'Tríceps Testa', sets: 3, reps: '12', weight: '20kg', rest: 90 },
    { name: 'Tríceps Corda', sets: 3, reps: '15', weight: '25kg', rest: 60 }
];

const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
};

const TimerDisplay: React.FC<{ label: string; time: string }> = ({ label, time }) => (
    <div className="bg-white/70 backdrop-blur-sm p-4 rounded-2xl text-center border border-gray-200">
        <div className="text-sm text-gray-500 font-semibold mb-1">{label}</div>
        <div className="text-3xl font-mono font-extrabold text-gray-800">{time}</div>
    </div>
);

const RestModal: React.FC<{ restTime: number; onSkip: () => void; onAdd: () => void; nextExerciseName: string; nextSet: number; }> = ({ restTime, onSkip, onAdd, nextExerciseName, nextSet }) => (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-lg flex justify-center items-center z-50 p-4 animate-fade-in">
        <div className="bg-white p-8 rounded-3xl text-center shadow-2xl max-w-sm w-full">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Tempo de Descanso</h2>
            <p className="text-gray-500 mb-6">Próximo: {nextExerciseName} - Série {nextSet}</p>
            <div className="text-7xl font-mono font-bold text-cyan-500 mb-8">{formatTime(restTime)}</div>
            <div className="flex gap-4">
                <button onClick={onSkip} className="flex-1 py-3 border-2 border-gray-300 text-gray-700 font-bold rounded-xl hover:bg-gray-100 transition-colors">Pular</button>
                <button onClick={onAdd} className="flex-1 py-3 bg-cyan-500 text-white font-bold rounded-xl hover:bg-cyan-600 transition-colors">➕ 15s</button>
            </div>
        </div>
    </div>
);

const WorkoutProgressChart: React.FC<{ completed: number; total: number }> = ({ completed, total }) => {
    const radius = 50;
    const strokeWidth = 12;
    const normalizedRadius = radius - strokeWidth / 2;
    const circumference = normalizedRadius * 2 * Math.PI;
    const progress = total > 0 ? completed / total : 0;
    const strokeDashoffset = circumference - progress * circumference;

    return (
        <div className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl border border-gray-200">
            <h3 className="font-bold text-lg mb-4 text-center">Progresso do Treino</h3>
            <div className="relative w-40 h-40 mx-auto">
                <svg className="w-full h-full" viewBox="0 0 120 120">
                    <defs>
                        <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#22d3ee" />
                            <stop offset="100%" stopColor="#6ee7b7" />
                        </linearGradient>
                    </defs>
                    <circle
                        className="text-gray-200"
                        strokeWidth={strokeWidth}
                        stroke="currentColor"
                        fill="transparent"
                        r={normalizedRadius}
                        cx="60"
                        cy="60"
                    />
                    <circle
                        stroke="url(#progressGradient)"
                        strokeWidth={strokeWidth}
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        fill="transparent"
                        r={normalizedRadius}
                        cx="60"
                        cy="60"
                        transform="rotate(-90 60 60)"
                        style={{ transition: 'stroke-dashoffset 0.35s ease-in-out' }}
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold text-gray-800">{completed}/{total}</span>
                    <span className="text-sm font-medium text-gray-500">séries</span>
                </div>
            </div>
        </div>
    );
};

interface ActiveWorkoutScreenProps {
  onEndWorkout: () => void;
  showNotification: (message: string, type?: Notification['type']) => void;
}

const ActiveWorkoutScreen: React.FC<ActiveWorkoutScreenProps> = ({ onEndWorkout, showNotification }) => {
    const [totalTime, setTotalTime] = useState(0);
    const [restTime, setRestTime] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [isResting, setIsResting] = useState(false);
    const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
    const [currentSet, setCurrentSet] = useState(1);

    const currentExercise = workoutPlan[currentExerciseIndex];

    const totalSets = useMemo(() => 
        workoutPlan.reduce((acc, exercise) => acc + exercise.sets, 0), 
    []);

    const completedSets = useMemo(() => {
        return workoutPlan.slice(0, currentExerciseIndex).reduce((acc, ex) => acc + ex.sets, 0) + (currentSet - 1);
    }, [currentExerciseIndex, currentSet]);

    useEffect(() => {
        if (isPaused) return;
        const timer = setInterval(() => {
            if (isResting) {
                setRestTime(prev => {
                    if (prev <= 1) {
                        setIsResting(false);
                        showNotification('Descanso finalizado!', 'primary');
                        return 0;
                    }
                    return prev - 1;
                });
            } else {
                setTotalTime(prev => prev + 1);
            }
        }, 1000);

        return () => clearInterval(timer);
    }, [isPaused, isResting, showNotification]);

    const handleCompleteSet = useCallback(() => {
        if (currentSet < currentExercise.sets) {
            setCurrentSet(prev => prev + 1);
            setRestTime(currentExercise.rest);
            setIsResting(true);
            showNotification(`Série ${currentSet} completa! Hora de descansar.`, 'success');
        } else {
            if (currentExerciseIndex < workoutPlan.length - 1) {
                setCurrentExerciseIndex(prev => prev + 1);
                setCurrentSet(1);
                setRestTime(currentExercise.rest);
                setIsResting(true);
                showNotification(`Exercício finalizado! Próximo: ${workoutPlan[currentExerciseIndex + 1].name}`, 'success');
            } else {
                showNotification('🎉 Treino Concluído! Parabéns!', 'success');
                onEndWorkout();
            }
        }
    }, [currentSet, currentExercise, currentExerciseIndex, onEndWorkout, showNotification]);
    
    const handleSkipRest = () => {
        setRestTime(0);
        setIsResting(false);
        showNotification('Descanso pulado!', 'primary');
    };
    
    const handleAddRest = () => setRestTime(prev => prev + 15);

    return (
        <div className="animate-fade-in-up">
            {isResting && (
                <RestModal
                    restTime={restTime}
                    onSkip={handleSkipRest}
                    onAdd={handleAddRest}
                    nextExerciseName={currentSet < currentExercise.sets ? currentExercise.name : workoutPlan[currentExerciseIndex+1]?.name || 'Final'}
                    nextSet={currentSet < currentExercise.sets ? currentSet + 1 : 1}
                />
            )}
            <header className="flex justify-between items-center bg-white/50 backdrop-blur-sm p-4 rounded-2xl mb-6 border border-gray-200">
                <div>
                    <h2 className="text-xl font-bold">Treino A - Peito e Tríceps</h2>
                    <p className="text-sm text-gray-500">Exercício {currentExerciseIndex + 1} de {workoutPlan.length}</p>
                </div>
                <button onClick={() => setIsPaused(!isPaused)} className="bg-gray-200 text-gray-600 font-semibold px-4 py-2 rounded-lg">{isPaused ? '▶️ Continuar' : '⏸️ Pausar'}</button>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Column */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                        <TimerDisplay label="Tempo Total" time={formatTime(totalTime)} />
                        <TimerDisplay label="Descanso" time={isResting ? formatTime(restTime) : '--:--'} />
                    </div>
                    <div className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl border border-gray-200 text-center">
                        <div className="flex justify-between items-center mb-4">
                            <span className="bg-cyan-100 text-cyan-600 font-bold px-3 py-1 rounded-full">{currentExerciseIndex + 1}/{workoutPlan.length}</span>
                            <span className="bg-green-100 text-green-600 font-bold px-3 py-1 rounded-full animate-pulse">Em Andamento</span>
                        </div>
                        <h3 className="text-3xl font-extrabold text-gray-800 mb-4">{currentExercise.name}</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                            <div className="bg-gray-100 p-3 rounded-lg"><span className="text-xs text-gray-500 block">Série</span><span className="font-bold">{currentSet} de {currentExercise.sets}</span></div>
                            <div className="bg-gray-100 p-3 rounded-lg"><span className="text-xs text-gray-500 block">Repetições</span><span className="font-bold">{currentExercise.reps}</span></div>
                            <div className="bg-gray-100 p-3 rounded-lg"><span className="text-xs text-gray-500 block">Peso</span><span className="font-bold">{currentExercise.weight}</span></div>
                            <div className="bg-gray-100 p-3 rounded-lg"><span className="text-xs text-gray-500 block">Descanso</span><span className="font-bold">{currentExercise.rest}s</span></div>
                        </div>
                        <button onClick={handleCompleteSet} className="w-full max-w-xs mx-auto py-3 bg-gradient-to-r from-cyan-400 to-blue-500 text-white font-bold rounded-lg shadow-md hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                           ✅ Série Completa
                        </button>
                    </div>
                </div>
                {/* Side Column */}
                <div className="space-y-6">
                     <WorkoutProgressChart completed={completedSets} total={totalSets} />
                     <div className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl border border-gray-200">
                         <h3 className="text-lg font-bold mb-4">Lista de Exercícios</h3>
                         <div className="space-y-3">
                            {workoutPlan.map((ex, index) => {
                                const isCompleted = index < currentExerciseIndex;
                                const isActive = index === currentExerciseIndex;
                                const isPending = index > currentExerciseIndex;
                                return (
                                    <div key={ex.name} className={`flex items-center gap-3 p-3 rounded-lg transition-all ${isActive ? 'bg-cyan-50 border-l-4 border-cyan-400' : isCompleted ? 'bg-green-50 opacity-60' : 'bg-gray-50'}`}>
                                        <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-sm ${isActive ? 'bg-cyan-400 text-white' : isCompleted ? 'bg-green-400 text-white' : 'bg-gray-300 text-gray-600'}`}>
                                            {isCompleted ? '✓' : index + 1}
                                        </div>
                                        <div>
                                            <div className={`font-semibold ${isActive ? 'text-cyan-700' : isCompleted ? 'text-green-700 line-through' : 'text-gray-700'}`}>{ex.name}</div>
                                            <div className="text-xs text-gray-500">{ex.sets}x {ex.reps} reps</div>
                                        </div>
                                    </div>
                                );
                            })}
                         </div>
                    </div>
                </div>
            </div>
             <div className="mt-6 flex justify-center">
                 <button onClick={onEndWorkout} className="bg-red-100 text-red-600 font-semibold px-6 py-3 rounded-lg hover:bg-red-200 transition-colors">
                     🏁 Finalizar Treino
                 </button>
             </div>
        </div>
    );
};

export default ActiveWorkoutScreen;
