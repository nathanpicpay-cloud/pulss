
import React, { useState } from 'react';
import { UserType } from '../types';

interface LoginScreenProps {
  onLogin: (type: UserType) => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [userType, setUserType] = useState<UserType>(UserType.Student);
  const [phone, setPhone] = useState('');

  const handleLogin = () => {
    if (phone) {
      onLogin(userType);
    }
  };

  const RadioLabel: React.FC<{ value: UserType; children: React.ReactNode }> = ({ value, children }) => (
    <label
      className={`flex-1 flex items-center justify-center gap-2 cursor-pointer p-3 border-2 rounded-lg transition-all duration-300 ${
        userType === value
          ? 'border-cyan-400 bg-cyan-50 text-cyan-500'
          : 'border-gray-200 hover:border-cyan-300'
      }`}
    >
      <input
        type="radio"
        name="userType"
        value={value}
        checked={userType === value}
        onChange={() => setUserType(value)}
        className="hidden"
      />
      {children}
    </label>
  );

  return (
    <div className="flex justify-center items-center min-h-screen p-4 bg-transparent">
      <div className="bg-white/80 backdrop-blur-sm border border-gray-200 rounded-2xl p-8 shadow-2xl shadow-cyan-500/10 max-w-md w-full animate-fade-in">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold bg-gradient-to-r from-cyan-400 to-green-300 text-transparent bg-clip-text mb-2">
            ⚡ PulseAI Trainer
          </h1>
          <p className="text-gray-500">Treinos inteligentes. Resultados reais.</p>
        </div>
        
        <div className="space-y-6">
          <div className="relative">
            <input
              type="tel"
              id="phone-login"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="(99) 99999-9999"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-cyan-400 transition-colors duration-300 bg-gray-50"
            />
          </div>
          <div className="relative">
            <input
              type="password"
              id="password-login"
              placeholder="••••••••"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-cyan-400 transition-colors duration-300 bg-gray-50"
            />
          </div>
          
          <div>
            <label className="block mb-2 font-semibold text-gray-700">Tipo de usuário:</label>
            <div className="flex gap-4">
              <RadioLabel value={UserType.Student}>
                <span className="text-xl">🏃‍♂️</span>
                <span>Aluno</span>
              </RadioLabel>
              <RadioLabel value={UserType.Trainer}>
                <span className="text-xl">👨‍🏫</span>
                <span>Personal</span>
              </RadioLabel>
            </div>
          </div>
          
          <button
            onClick={handleLogin}
            className="w-full py-3 bg-gradient-to-r from-cyan-400 to-blue-500 text-white font-bold rounded-lg shadow-md hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
          >
            Entrar
          </button>
          
          <div className="text-center text-sm text-gray-500">
            <a href="#" className="text-cyan-500 hover:underline">Esqueci minha senha</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;