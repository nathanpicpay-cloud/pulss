import { GoogleGenAI, Type } from "@google/genai";
import type { Student, Workout } from '../types';

// Use import.meta.env para acessar variáveis de ambiente expostas pelo Vite
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY as string;

if (!GEMINI_API_KEY) {
    throw new Error("A chave da API do Gemini (VITE_GEMINI_API_KEY) não está definida. Por favor, verifique seu arquivo .env.local.");
}

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

export const generateAIWorkout = async (student: Student, frequency: string): Promise<Workout> => {
    try {
        const model = 'gemini-2.5-flash';
        const prompt = `Crie um plano de treino para o seguinte aluno:
        - Nome: ${student.name}
        - Idade: ${student.age}
        - Objetivo Principal: ${student.goal}
        - Nível de Experiência: ${student.level}
        - Frequência Semanal: ${frequency}

        Gere um único dia de treino (Treino A) focado no objetivo do aluno.
        O resultado deve ser um JSON válido com a estrutura exata definida no schema. Não inclua markdown ou qualquer texto fora do JSON.`;

        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        name: { type: Type.STRING },
                        description: { type: Type.STRING },
                        exercises: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    name: { type: Type.STRING },
                                    sets: { type: Type.INTEGER },
                                    reps: { type: Type.STRING },
                                    rest: { type: Type.INTEGER },
                                },
                            },
                        },
                    },
                },
            },
        });
        
        const text = response.text.trim();
        return JSON.parse(text) as Workout;

    } catch (error) {
        console.error("Gemini Workout Generation Error:", error);
        // Fallback workout
        return {
            name: "Treino de Contingência",
            description: "Um treino de corpo inteiro para quando a IA não está disponível.",
            exercises: [
                { name: "Agachamento", sets: 3, reps: "15", rest: 60 },
                { name: "Flexão de Braço", sets: 3, reps: "Máximo", rest: 60 },
                { name: "Remada com Halter", sets: 3, reps: "12", rest: 60 },
                { name: "Prancha Abdominal", sets: 3, reps: "45s", rest: 45 },
            ],
        };
    }
};