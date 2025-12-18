import { GoogleGenAI } from "@google/genai";
import { UserPreferences, Lesson, Challenge, CodeValidationResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to clean JSON string from Markdown or extra text
const cleanAndParseJSON = <T>(text: string): T | null => {
  try {
    if (!text) return null;
    
    // 1. Remove markdown code blocks wraps like ```json ... ```
    let cleaned = text.replace(/```json/g, '').replace(/```/g, '');
    
    // 2. Find the first '{' and last '}' to ignore prologue/epilogue text
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    
    if (firstBrace !== -1 && lastBrace !== -1) {
      cleaned = cleaned.substring(firstBrace, lastBrace + 1);
    }

    // 3. Attempt parse
    return JSON.parse(cleaned) as T;
  } catch (e) {
    console.error("JSON Parse Error:", e);
    return null;
  }
};

export const generateLearningPlan = async (prefs: UserPreferences): Promise<string> => {
  try {
    const prompt = `
      Actúa como un mentor de programación experto para la aplicación 'codeGo'.
      El usuario quiere aprender las siguientes tecnologías: ${prefs.selectedLanguages.join(", ")}.
      Su nivel de compromiso diario es: ${prefs.timeCommitment}.

      Por favor, genera un plan de estudio introductorio corto y motivador para el "Día 1".
      
      Estructura la respuesta así:
      1. Un saludo breve y motivador.
      2. "Tu Misión de Hoy": Un concepto clave muy breve explicado sencillamente sobre una de las tecnologías seleccionadas.
      3. "Micro-Reto": Un ejercicio práctico que se pueda hacer mentalmente o en papel en el tiempo seleccionado.
      
      Mantén el tono amigable, usa emojis, y mantén la respuesta concisa (menos de 200 palabras) para que se ajuste a una pantalla de móvil. Formato Markdown.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return response.text || "No se pudo generar el plan. Intenta de nuevo.";
  } catch (error) {
    console.error("Error generating plan:", error);
    return "Lo siento, hubo un error conectando con el mentor virtual.";
  }
};

export const validateUserCode = async (language: string, userCode: string, taskContext: string): Promise<CodeValidationResult> => {
  const prompt = `
    Actúa como un INTÉRPRETE DE CÓDIGO REAL y SEGURO (Sandbox).
    
    LENGUAJE: ${language}
    CÓDIGO DEL USUARIO:
    \`\`\`
    ${userCode}
    \`\`\`
    
    CONTEXTO DE LA TAREA (JSON con descripción y testCases):
    ${taskContext}

    TUS INSTRUCCIONES:
    1. EJECUCIÓN: "Ejecuta" mentalmente el código del usuario.
       - Si hay errores de sintaxis, tu "output" DEBE ser el mensaje de error típico de ese lenguaje (ej: "SyntaxError: ...").
       - Si el código imprime algo (print/console.log), tu "output" debe ser EXACTAMENTE lo que se imprimiría.
       - Si el código define una función pero no la llama, y la tarea pide probarla, simula una llamada con los valores de los testCases.
    
    2. VALIDACIÓN DINÁMICA:
       - Compara el resultado de la ejecución con lo que se pide en el Contexto.
       - NO asumas que el código es correcto solo porque se parece.
       - Si el usuario imprime "10" pero el cálculo da "11", el output es "10" pero isCorrect es false.
    
    Devuelve un JSON puro con este formato:
    {
      "output": string, // La salida EXACTA de la consola (o error). NO expliques aquí, solo muestra el resultado.
      "isCorrect": boolean, // true si la lógica cumple con TODOS los testCases y requisitos.
      "feedback": string // Breve explicación (máx 15 palabras) de por qué está bien o mal.
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    
    const parsed = cleanAndParseJSON<CodeValidationResult>(response.text || "");
    return parsed || {
      isCorrect: false,
      output: "Error de análisis.",
      feedback: "No se pudo validar el código."
    };
  } catch (error) {
    return {
      isCorrect: false,
      output: "Error de ejecución.",
      feedback: "Error al conectar con el entorno de ejecución."
    };
  }
};

export const generateLesson = async (language: string, topic: string, lessonNumber: number = 1, totalLessons: number = 10, focusPoint: string = ""): Promise<Lesson | null> => {
  const prompt = `
    Genera una lección de "CodeGo" sobre "${language}".
    Módulo: "${topic}". Lección ${lessonNumber}.
    FOCUS: "${focusPoint}".
    
    Genera JSON válido con 5 ejercicios.
    
    Estructura JSON requerida:
    {
      "id": "l_${Date.now()}",
      "title": "${topic} ${lessonNumber}",
      "description": "Lección práctica",
      "exercises": [
        {
          "type": "QUIZ" | "CODE",
          "concept": "Texto MUY CORTO (máx 20 palabras) explicando el concepto.",
          "question": "Pregunta o instrucción corta.",
          "options": ["Opción A", "Opción B", "Opción C"], // Solo para QUIZ
          "correctOptionIndex": 0, // Solo para QUIZ
          "initialCode": "", // Solo para CODE
          "blocks": ["bloque1", "bloque2"], // Para CODE (drag & drop)
          "expectedOutputOrString": "resultado",
          "keyPatterns": ["patron"],
          "feedbackCorrect": "¡Bien!",
          "feedbackIncorrect": "Mal."
        }
      ]
    }
    
    REGLAS IMPORTANTES:
    1. Mantén la respuesta BREVE para evitar cortes.
    2. 'concept' debe ser minúsculo. 
    3. Asegura JSON válido.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const lesson = cleanAndParseJSON<Lesson>(response.text || "");
    
    if (lesson && Array.isArray(lesson.exercises) && lesson.exercises.length > 0) {
      return lesson;
    }
    throw new Error("Invalid lesson structure");

  } catch (error) {
    console.error("Error generating lesson, using fallback:", error);
    
    // Fallback más robusto y genérico para asegurar que siempre cargue algo
    return {
        id: `fallback_${Date.now()}`,
        title: `${topic} - Práctica Básica`,
        description: "Lección de refuerzo",
        exercises: [
            {
                type: "QUIZ",
                concept: `Repaso rápido de conceptos clave en ${language}.`,
                question: "¿Cuál es el propósito principal de aprender esto?",
                options: ["Resolver problemas", "Ver videos", "Nada"],
                correctOptionIndex: 0,
                feedbackCorrect: "¡Exacto!",
                feedbackIncorrect: "Intenta de nuevo."
            },
            {
                type: "CODE",
                concept: `Practiquemos la sintaxis de salida en ${language}.`,
                question: `Escribe un comando para imprimir 'CodeGo'`,
                initialCode: "",
                blocks: language.includes('Python') ? ["print(", "'CodeGo'", ")"] : ["console.log(", "'CodeGo'", ")"],
                expectedOutputOrString: "CodeGo",
                keyPatterns: ["CodeGo"],
                feedbackCorrect: "¡Bien hecho!",
                feedbackIncorrect: "Revisa la sintaxis."
            },
            {
                type: "CODE",
                concept: "Operaciones con números.",
                question: "Imprime el número 100",
                initialCode: "",
                blocks: language.includes('Python') ? ["print(", "100", ")"] : ["console.log(", "100", ")"],
                expectedOutputOrString: "100",
                keyPatterns: ["100"],
                feedbackCorrect: "¡Excelente!",
                feedbackIncorrect: "Imprime el número."
            },
            {
                type: "QUIZ",
                concept: "Lógica de programación.",
                question: "True y False son tipos de datos...",
                options: ["Booleanos", "Enteros", "Strings"],
                correctOptionIndex: 0,
                feedbackCorrect: "Correcto.",
                feedbackIncorrect: "Son Booleanos."
            },
            {
                type: "CODE",
                concept: "Finalicemos con un saludo.",
                question: "Imprime 'Fin'",
                initialCode: "",
                blocks: language.includes('Python') ? ["print(", "'Fin'", ")"] : ["console.log(", "'Fin'", ")"],
                expectedOutputOrString: "Fin",
                keyPatterns: ["Fin"],
                feedbackCorrect: "¡Completado!",
                feedbackIncorrect: "Imprime 'Fin'."
            }
        ]
    };
  }
};

export const generateDailyChallenge = async (language: string, difficulty: 'Fácil' | 'Medio' | 'Difícil'): Promise<Challenge> => {
  const prompt = `
    Genera desafío de código "${language}". Dificultad: ${difficulty}.
    JSON con campos: id, title, description, difficulty, initialCode, expectedOutputOrString, keyPatterns, testCases, xpReward.
    Breve y conciso.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    
    const parsed = cleanAndParseJSON<Challenge>(response.text || "");
    if (!parsed) throw new Error("Challenge parsing failed");
    return parsed;
  } catch (e) {
    return {
      id: "mock_challenge",
      title: `Desafío ${difficulty}`,
      description: "Imprime 'Hola CodeGo'",
      difficulty: difficulty,
      initialCode: "print('Hola CodeGo')",
      expectedOutputOrString: "Hola CodeGo",
      keyPatterns: ["Hola CodeGo"],
      xpReward: 50
    };
  }
}