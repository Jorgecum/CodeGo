import React, { useState, useEffect } from 'react';
import { UserPreferences, AppStep, TimeOption, TechItem, Lesson, Challenge } from './types';
import { generateLesson, generateDailyChallenge, validateUserCode } from './services/geminiService';
import { Button } from './components/Button';
import { TechIcon } from './components/TechIcon';
import { 
  Loader2, Mail, Lock, ArrowLeft, 
  Flame, Heart,  
  BookOpen, User, List, X,
  ArrowRightLeft, Settings, CreditCard, Zap, Trophy,
  Check, Shield, Brain, Terminal, CheckCircle, XCircle, ChevronRight,
  Clock, Target, Timer, BarChart2, Circle, Keyboard, Puzzle
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';

// --- Data Constants ---
const BACKEND_TECHS: TechItem[] = [
  { 
    id: 'cpp', 
    name: 'C++', 
    color: '#00599C', 
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/cplusplus/cplusplus-original.svg' 
  },
  { 
    id: 'java', 
    name: 'Java', 
    color: '#f89820', 
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/java/java-original.svg' 
  },
  { 
    id: 'php', 
    name: 'PHP', 
    color: '#777BB4', 
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/php/php-original.svg' 
  },
  { 
    id: 'python', 
    name: 'Python', 
    color: '#FFD43B', 
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg' 
  },
  { 
    id: 'node', 
    name: 'Node', 
    color: '#339933', 
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-plain.svg' 
  },
  { 
    id: 'go', 
    name: 'Go', 
    color: '#00ADD8', 
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/go/go-original-wordmark.svg' 
  },
];

const FRONTEND_TECHS: TechItem[] = [
  { 
    id: 'html', 
    name: 'HTML', 
    color: '#E34F26', 
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg' 
  },
  { 
    id: 'js', 
    name: 'JS', 
    color: '#F7DF1E', 
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg' 
  },
  { 
    id: 'css', 
    name: 'CSS', 
    color: '#1572B6', 
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg' 
  },
  { 
    id: 'react', 
    name: 'React', 
    color: '#61DAFB', 
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg' 
  },
  { 
    id: 'ts', 
    name: 'TS', 
    color: '#3178C6', 
    logoUrl: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg' 
  },
];

const ALL_TECHS = [...BACKEND_TECHS, ...FRONTEND_TECHS];

const TIME_OPTIONS = [
  { id: 'casual', label: 'Casual', sub: '5 minutos', value: TimeOption.CASUAL },
  { id: 'constant', label: 'Constante', sub: '10 minutos', value: TimeOption.CONSTANT },
  { id: 'dedicated', label: 'Dedicado', sub: '15 minutos', value: TimeOption.DEDICATED },
];

// Initial state for certificates (tracking progress)
const INITIAL_CERTIFICATES_PROGRESS: Record<string, number> = {};
ALL_TECHS.forEach(tech => {
  INITIAL_CERTIFICATES_PROGRESS[tech.name] = 0;
});

const MOCK_LEADERBOARD = [
  { name: "Sarah Connor", xp: 450, avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=Sarah" },
  { name: "John Doe", xp: 320, avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=John" },
  { name: "Jane Smith", xp: 150, avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=Jane" },
];

// --- CURRICULUM DEFINITION ---
const MODULE_1_TOPICS = [
  { title: "Conceptos básicos", desc: "Sintaxis y Primeros Pasos" },
  { title: "Variables", desc: "Almacenamiento de datos" },
  { title: "Tipos de datos", desc: "Strings, Integers, Floats" },
  { title: "Operadores", desc: "Matemáticos y Lógicos" },
  { title: "Inputs", desc: "Interacción con usuario" },
  { title: "Condicionales", desc: "Toma de decisiones (If/Else)" },
  { title: "Bucles", desc: "Repetición con For y While" },
  { title: "Funciones intro", desc: "Bloques de código reutilizables" },
];

const MODULE_2_TOPICS = [
  { title: "Listas", desc: "Colecciones ordenadas" },
  { title: "Tuplas", desc: "Colecciones inmutables" },
  { title: "Diccionarios", desc: "Pares clave-valor" },
  { title: "Bucles anidados", desc: "Loops dentro de loops" },
  { title: "Funciones y parámetros", desc: "Argumentos y retorno" },
  { title: "Manejo de errores", desc: "Try / Catch / Except" },
  { title: "Módulos", desc: "Organización de código" },
  { title: "Archivos", desc: "Lectura y escritura" },
];

const SUB_LESSONS_PER_TOPIC = 10; 

// Mock Lesson for "First Mission"
const FIRST_LESSON_MOCK = (lang: string): Lesson => ({
  id: "first_mission_hello",
  title: "Tu primera misión",
  description: "Muestra tu primer mensaje en pantalla",
  exercises: [
    {
      type: "QUIZ",
      concept: `¡Bienvenido a **${lang}**! Tu viaje comienza aprendiendo a comunicarte con la computadora. La forma más básica es imprimiendo mensajes.`,
      question: `¿Qué función usamos en ${lang} para mostrar mensajes?`,
      options: [
        lang === 'Python' ? 'print()' : 'console.log()',
        'show()',
        'screen()'
      ],
      correctOptionIndex: 0,
      feedbackCorrect: "¡Correcto! Esa es la función estándar de salida.",
      feedbackIncorrect: lang === 'Python' ? "En Python usamos print()." : "En JS usamos console.log()."
    },
    {
      type: "CODE",
      concept: "Los números son un tipo de dato básico. A diferencia del texto, no necesitan ir entre comillas.",
      question: `Intenta imprimir el número 100`,
      initialCode: '',
      blocks: lang === 'Python' ? ["print(", "100", ")"] : ["console.log(", "100", ")"],
      expectedOutputOrString: "100",
      keyPatterns: ["100"],
      feedbackCorrect: "¡Muy bien! Has construido tu primera instrucción.",
      feedbackIncorrect: "Asegúrate de usar print( 100 )."
    },
    {
      type: "QUIZ",
      concept: "El texto (llamado String) siempre debe estar delimitado por comillas simples (' ') o dobles (\" \").",
      question: `¿Cuál es la sintaxis correcta para texto?`,
      options: [
        lang === 'Python' ? 'print("Texto")' : 'console.log("Texto")',
        lang === 'Python' ? 'print(Texto)' : 'console.log(Texto")',
        lang === 'Python' ? 'print "Texto"' : 'log "Texto"'
      ],
      correctOptionIndex: 0,
      feedbackCorrect: "¡Exacto! El texto siempre va entre comillas.",
      feedbackIncorrect: "El texto (string) necesita comillas para ser válido."
    },
    {
      type: "CODE",
      concept: "¡Hora de practicar con texto! Vamos a construir el código pieza por pieza.",
      question: `Imprime el texto: Hola`,
      initialCode: '',
      blocks: lang === 'Python' ? ["print(", "'", "Hola", "'", ")"] : ["console.log(", "'", "Hola", "'", ")"],
      expectedOutputOrString: "Hola",
      keyPatterns: ["Hola"],
      feedbackCorrect: "¡Lo tienes! Has unido la función, las comillas y el texto.",
      feedbackIncorrect: "Necesitas la función print, abrir comillas, el texto y cerrar comillas."
    },
    {
      type: "CODE",
      concept: "Misión Final: Combina lo aprendido para enviar tu primer mensaje oficial.",
      question: `Imprime el mensaje 'Hola CodeGo'`,
      initialCode: '',
      blocks: lang === 'Python' ? ["print(", "'Hola CodeGo'", ")"] : ["console.log(", "'Hola CodeGo'", ")"],
      expectedOutputOrString: "Hola CodeGo",
      keyPatterns: ["Hola CodeGo"],
      feedbackCorrect: "¡Excelente! Has completado tu primera misión de 5 pasos.",
      feedbackIncorrect: "Revisa mayúsculas y espacios: 'Hola CodeGo'."
    }
  ]
});

const MAX_LIVES = 5;
const RECHARGE_TIME_MS = 3 * 60 * 1000; 

interface BottomNavProps {
  active: 'home' | 'challenges' | 'profile';
  onNavigate: (step: AppStep) => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ active, onNavigate }) => {
  return (
    <div className="absolute bottom-0 w-full bg-[#0B0F14] border-t border-gray-800 flex justify-around py-4 z-40 pb-safe">
      <button 
        onClick={() => onNavigate(AppStep.PATH)}
        className={`flex flex-col items-center gap-1 ${active === 'home' ? 'text-primary' : 'text-gray-500 hover:text-gray-300'}`}
      >
        <BookOpen className="w-6 h-6" />
        <span className="text-xs font-bold">Aprender</span>
      </button>
      <button 
        onClick={() => onNavigate(AppStep.CHALLENGES)}
        className={`flex flex-col items-center gap-1 ${active === 'challenges' ? 'text-primary' : 'text-gray-500 hover:text-gray-300'}`}
      >
        <Trophy className="w-6 h-6" />
        <span className="text-xs font-bold">Desafíos</span>
      </button>
      <button 
        onClick={() => onNavigate(AppStep.PROFILE)}
        className={`flex flex-col items-center gap-1 ${active === 'profile' ? 'text-primary' : 'text-gray-500 hover:text-gray-300'}`}
      >
        <User className="w-6 h-6" />
        <span className="text-xs font-bold">Perfil</span>
      </button>
    </div>
  );
};

const App: React.FC = () => {
  // State
  const [step, setStep] = useState<AppStep>(AppStep.LOGIN);
  const [user, setUser] = useState<UserPreferences>({
    email: '',
    selectedLanguages: [],
    timeCommitment: null,
  });
  
  // Stats
  const [streak, setStreak] = useState(0); 
  const [lastLessonDate, setLastLessonDate] = useState<string | null>(null);
  const [xp, setXp] = useState(0); 
  
  // Progress tracking
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);
  const [startedLanguages, setStartedLanguages] = useState<string[]>([]);
  const [certificatesProgress, setCertificatesProgress] = useState(INITIAL_CERTIFICATES_PROGRESS);
  
  // Navigation State
  const [selectedTopic, setSelectedTopic] = useState<string>(MODULE_1_TOPICS[0].title);

  // Lives System
  const [lives, setLives] = useState(MAX_LIVES);
  const [nextRechargeTime, setNextRechargeTime] = useState<number | null>(null);

  // UI State
  const [isLoading, setIsLoading] = useState(false);
  const [showModules, setShowModules] = useState(false);
  const [showLangSwitcher, setShowLangSwitcher] = useState(false);
  const [showSubscription, setShowSubscription] = useState(false);

  // Lesson Engine State
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [currentLessonInfo, setCurrentLessonInfo] = useState<{topic: string, index: number} | null>(null);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  
  // IDE State
  const [inputMode, setInputMode] = useState<'MANUAL' | 'BLOCKS'>('BLOCKS');
  const [availableBlocks, setAvailableBlocks] = useState<string[]>([]);
  const [placedBlocks, setPlacedBlocks] = useState<string[]>([]);

  // Challenge State
  const [activeChallenge, setActiveChallenge] = useState<Challenge | null>(null);
  const [challengeTimer, setChallengeTimer] = useState<number>(0);
  
  // Interaction State
  const [selectedOption, setSelectedOption] = useState<number | null>(null); 
  const [ideCode, setIdeCode] = useState(''); 
  const [consoleOutput, setConsoleOutput] = useState(''); 
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  // --- LIFE RECHARGE TIMER ---
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      if (lives < MAX_LIVES && nextRechargeTime) {
        if (now >= nextRechargeTime) {
          setLives(prev => {
            const newLives = prev + 1;
            if (newLives < MAX_LIVES) {
              setNextRechargeTime(Date.now() + RECHARGE_TIME_MS);
            } else {
              setNextRechargeTime(null);
            }
            return newLives;
          });
        }
      } 
      else if (lives < MAX_LIVES && !nextRechargeTime) {
        setNextRechargeTime(Date.now() + RECHARGE_TIME_MS);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [lives, nextRechargeTime]);

  // Challenge Timer
  useEffect(() => {
    let timer: any;
    if (step === AppStep.CHALLENGE_RUNNER && challengeTimer > 0) {
      timer = setInterval(() => {
        setChallengeTimer(prev => Math.max(0, prev - 1));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [step, challengeTimer]);

  useEffect(() => {
    if (inputMode === 'BLOCKS') {
        setIdeCode(placedBlocks.join(' '));
    }
  }, [placedBlocks, inputMode]);

  const handleLoseLife = () => {
    setLives(prev => {
      const newLives = Math.max(0, prev - 1);
      if (prev === MAX_LIVES) {
        setNextRechargeTime(Date.now() + RECHARGE_TIME_MS);
      }
      return newLives;
    });
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (user.email) setStep(AppStep.LANGUAGES);
  };

  const toggleLang = (name: string) => {
    setUser(prev => {
      const exists = prev.selectedLanguages.includes(name);
      if (exists) return { ...prev, selectedLanguages: [] };
      return { ...prev, selectedLanguages: [name] };
    });
  };

  const switchLanguage = (name: string) => {
    setUser(prev => ({ ...prev, selectedLanguages: [name] }));
    setStartedLanguages(prev => prev.includes(name) ? prev : [...prev, name]);
    setShowLangSwitcher(false);
    setShowModules(false);
    setSelectedTopic(MODULE_1_TOPICS[0].title);
    setStep(AppStep.PATH);
  };

  const selectTime = (option: TimeOption) => {
    const newUser = { ...user, timeCommitment: option };
    setUser(newUser);
    setStartedLanguages(prev => {
      const newLangs = [...prev];
      user.selectedLanguages.forEach(lang => {
        if (!newLangs.includes(lang)) newLangs.push(lang);
      });
      return newLangs;
    });
    setStep(AppStep.PATH);
  };

  const startChallenge = async (difficulty: 'Fácil' | 'Medio' | 'Difícil') => {
    setIsLoading(true);
    const lang = user.selectedLanguages[0] || 'Python';
    const challenge = await generateDailyChallenge(lang, difficulty);
    setActiveChallenge(challenge);
    setIdeCode(challenge.initialCode);
    setFeedback(null);
    setConsoleOutput('');
    setStep(AppStep.CHALLENGE_RUNNER);
    if (difficulty === 'Difícil') {
      setChallengeTimer(60); 
    } else {
      setChallengeTimer(0);
    }
    setIsLoading(false);
  };

  const checkChallenge = async () => {
    if (!activeChallenge) return;
    setIsChecking(true);
    
    // Preparar el contexto completo para que la IA sepa qué evaluar
    const taskContext = JSON.stringify({
        description: activeChallenge.description,
        expectedOutput: activeChallenge.expectedOutputOrString,
        testCases: activeChallenge.testCases || []
    });

    const validation = await validateUserCode(
      user.selectedLanguages[0] || 'Python', 
      ideCode, 
      taskContext
    );

    setConsoleOutput(validation.output);

    if (validation.isCorrect) {
        setFeedback({ type: 'success', message: validation.feedback || '¡Código correcto!' });
        setXp(prev => prev + activeChallenge.xpReward);
        setTimeout(() => {
            setStep(AppStep.CHALLENGES);
            setFeedback(null);
        }, 2500);
    } else {
        setFeedback({ type: 'error', message: validation.feedback || 'Revisa la salida en consola.' });
    }

    setIsChecking(false);
  };

  // --- SYLLABUS LOGIC: Progressive Learning ---
  const getLessonFocus = (topic: string, index: number): string => {
      if (topic === "Conceptos básicos") {
          const syllabus = [
             "Introducción y Hola Mundo (print/console.log)", // L1
             "Comentarios y estructura básica", // L2
             "Imprimiendo Números vs Texto (Diferencia visual)", // L3
             "Operaciones matemáticas básicas (+ y -)", // L4
             "Operaciones matemáticas avanzadas (* y /)", // L5
             "Concatenación básica (unir texto)", // L6
             "Errores de sintaxis comunes (debugging)", // L7
             "Variables introducción rápida (cajas)", // L8
             "Práctica combinada (Texto + Números)", // L9
             "Proyecto Final: Tarjeta de presentación" // L10
          ];
          return syllabus[index - 1] || "Repaso general";
      }
      
      // Generic progression for other topics
      if (index <= 3) return "Fundamentos teóricos y sintaxis básica";
      if (index <= 6) return "Casos de uso comunes y ejemplos prácticos";
      if (index <= 9) return "Casos avanzados y combinaciones";
      return "Maestría y proyecto final del módulo";
  };

  const initExerciseState = (lesson: Lesson, index: number) => {
    const exercise = lesson.exercises[index];
    setFeedback(null);
    setConsoleOutput('');
    setSelectedOption(null);
    setIdeCode('');
    
    if (exercise.type === 'CODE') {
        if (exercise.blocks && exercise.blocks.length > 0) {
            setInputMode('BLOCKS');
            setAvailableBlocks([...exercise.blocks].sort(() => Math.random() - 0.5));
            setPlacedBlocks([]);
        } else {
            setInputMode('MANUAL');
            setIdeCode(exercise.initialCode || '');
        }
    }
  };

  const startLesson = async (topic: string, lessonIndex: number) => {
    if (lives === 0) return;

    setIsLoading(true);
    setStep(AppStep.LESSON);
    
    setCurrentExerciseIndex(0);
    setCurrentLessonInfo({ topic, index: lessonIndex });
    
    const lang = user.selectedLanguages[0] || 'Python';
    
    let lesson: Lesson | null = null;

    if (topic === "Conceptos básicos" && lessonIndex === 1) {
       lesson = FIRST_LESSON_MOCK(lang);
    } else {
       // Pass the specific learning focus
       const focus = getLessonFocus(topic, lessonIndex);
       lesson = await generateLesson(lang, topic, lessonIndex, SUB_LESSONS_PER_TOPIC, focus);
    }

    if (lesson) {
      setCurrentLesson(lesson);
      initExerciseState(lesson, 0);
    } else {
      setStep(AppStep.PATH);
      alert("Error iniciando lección. Por favor intenta de nuevo.");
    }
    setIsLoading(false);
  };

 const checkAnswer = async () => {
    if (!currentLesson) return;
    setIsChecking(true);

    const exercise = currentLesson.exercises[currentExerciseIndex];
    let isCorrect = false;

    if (exercise.type === 'QUIZ') {
        isCorrect = selectedOption === exercise.correctOptionIndex;
        if (isCorrect) {
            setFeedback({ type: 'success', message: exercise.feedbackCorrect });
        } else {
            handleLoseLife();
            setFeedback({ type: 'error', message: exercise.feedbackIncorrect });
        }
        setIsChecking(false);
    } else if (exercise.type === 'CODE') {
        // Para bloques o lecciones muy simples, validamos normal
        if (exercise.blocks && exercise.blocks.length > 0) {
             const normalize = (str: string) => str.replace(/['"`]/g, '"').replace(/\s+/g, '').toLowerCase();
             const normalizedInput = normalize(ideCode);
             const normalizedExpected = normalize(exercise.expectedOutputOrString || "");
             isCorrect = normalizedInput.includes(normalizedExpected);
             
             if (isCorrect) {
                 setFeedback({ type: 'success', message: exercise.feedbackCorrect });
                 setConsoleOutput(exercise.expectedOutputOrString || 'OK');
             } else {
                 handleLoseLife();
                 setFeedback({ type: 'error', message: exercise.feedbackIncorrect });
             }
             setIsChecking(false);
        } else {
             // Validación por IA para código manual (INTÉRPRETE)
             const taskContext = JSON.stringify({
                description: exercise.question,
                expectedOutput: exercise.expectedOutputOrString || "",
                testCases: exercise.testCases || []
             });

             const validation = await validateUserCode(
               user.selectedLanguages[0] || 'Python',
               ideCode,
               taskContext
             );
             
             setConsoleOutput(validation.output);
             
             if (validation.isCorrect) {
                 setFeedback({ type: 'success', message: exercise.feedbackCorrect });
             } else {
                 handleLoseLife();
                 setFeedback({ type: 'error', message: validation.feedback || exercise.feedbackIncorrect });
             }
             setIsChecking(false);
        }
    }
};

  const nextExercise = () => {
    if (currentLesson && currentExerciseIndex < currentLesson.exercises.length - 1) {
      const nextIndex = currentExerciseIndex + 1;
      setCurrentExerciseIndex(nextIndex);
      initExerciseState(currentLesson, nextIndex);
    } else {
      completeLesson();
    }
  };

  const handleContinue = () => {
    if (feedback?.type === 'error') {
      setFeedback(null);
    } else {
      nextExercise();
    }
  };

  const toggleInputMode = () => {
      if (inputMode === 'MANUAL' && currentLesson?.exercises[currentExerciseIndex].blocks) {
          setInputMode('BLOCKS');
          setIdeCode(placedBlocks.join(' '));
      } else {
          setInputMode('MANUAL');
      }
  };

  const addBlock = (block: string, index: number) => {
      setPlacedBlocks([...placedBlocks, block]);
      const newAvailable = [...availableBlocks];
      newAvailable.splice(index, 1);
      setAvailableBlocks(newAvailable);
  };

  const removeBlock = (block: string, index: number) => {
      const newPlaced = [...placedBlocks];
      newPlaced.splice(index, 1);
      setPlacedBlocks(newPlaced);
      setAvailableBlocks([...availableBlocks, block]);
  };

  const completeLesson = () => {
    setXp(prev => prev + 20);
    
    if (currentLessonInfo) {
        const lessonId = `${currentLessonInfo.topic}_${currentLessonInfo.index}`;
        if (!completedLessonIds.includes(lessonId)) {
            setCompletedLessonIds(prev => [...prev, lessonId]);
        }
    }

    const today = new Date().toDateString();
    if (lastLessonDate !== today) {
      setStreak(prev => prev + 1);
      setLastLessonDate(today);
    }
    
    const lang = user.selectedLanguages[0];
    setCertificatesProgress(prev => ({
      ...prev,
      [lang]: Math.min(100, (prev[lang] || 0) + 1)
    }));

    setStep(AppStep.LESSON_COMPLETE);
  };

  const isLessonCompleted = (topic: string, index: number) => {
    return completedLessonIds.includes(`${topic}_${index}`);
  };

  const isLessonUnlocked = (topic: string, index: number) => {
    if (index === 1) return true;
    return isLessonCompleted(topic, index - 1);
  };

  const countCompletedLessonsInTopic = (topic: string) => {
    let count = 0;
    for(let i=1; i<=SUB_LESSONS_PER_TOPIC; i++) {
        if (completedLessonIds.includes(`${topic}_${i}`)) count++;
    }
    return count;
  };

  const isTopicCompleted = (topic: string) => {
    return countCompletedLessonsInTopic(topic) === SUB_LESSONS_PER_TOPIC;
  };

  const getModuleNumber = (title: string) => {
      if (MODULE_1_TOPICS.some(t => t.title === title)) return 1;
      if (MODULE_2_TOPICS.some(t => t.title === title)) return 2;
      return 1;
  };

  const renderChallengeRunner = () => {
     if (isLoading || !activeChallenge) return <div className="p-10 text-center">Cargando desafío...</div>;

     return (
        <div className="flex flex-col h-full bg-[#0B0F14] animate-fade-in relative">
            <div className="p-4 border-b border-gray-800 flex items-center justify-between">
               <button onClick={() => setStep(AppStep.CHALLENGES)}><X className="w-6 h-6 text-gray-500" /></button>
               <h2 className="font-bold text-white">{activeChallenge.title}</h2>
               <div className="flex items-center gap-1 bg-[#1E1E1E] px-3 py-1 rounded-full border border-gray-700">
                  {challengeTimer > 0 ? (
                     <>
                        <Timer className="w-4 h-4 text-red-500" />
                        <span className="text-red-500 font-mono font-bold">{challengeTimer}s</span>
                     </>
                  ) : (
                     <span className="text-primary font-bold">{activeChallenge.xpReward} XP</span>
                  )}
               </div>
            </div>

            <div className="flex-1 p-6 flex flex-col">
               <div className="bg-[#151515] p-4 rounded-xl border border-gray-800 mb-4">
                  <p className="text-gray-300">{activeChallenge.description}</p>
               </div>

               <div className="flex-1 border border-gray-700 rounded-xl overflow-hidden bg-[#1E1E1E] flex flex-col">
                  <div className="bg-[#181818] px-3 py-2 border-b border-gray-700 flex justify-between">
                     <span className="text-xs text-gray-500 font-mono">challenge.{user.selectedLanguages[0].toLowerCase()}</span>
                  </div>
                  <textarea 
                     value={ideCode}
                     onChange={(e) => setIdeCode(e.target.value)}
                     className="flex-1 bg-[#0d0d0d] text-gray-200 font-mono text-sm p-4 outline-none resize-none"
                     spellCheck={false}
                  />
                  
                  <div className="bg-[#111] border-t border-gray-800 h-24 p-2 shrink-0 overflow-y-auto">
                     <div className="flex items-center gap-2 mb-1">
                        <Terminal className="w-3 h-3 text-gray-500" />
                        <span className="text-[10px] uppercase text-gray-500 font-bold tracking-wider">Consola</span>
                     </div>
                     <div className="font-mono text-xs px-1">
                        {isChecking ? (
                            <span className="text-yellow-500 animate-pulse">_ Analizando código...</span>
                        ) : feedback ? (
                           <div className={feedback.type === 'success' ? 'text-green-400' : 'text-red-400'}>
                              <span className="opacity-50 mr-2 text-gray-500">$ run</span><br/>
                              {consoleOutput}
                           </div>
                        ) : (
                           <span className="text-gray-600 animate-pulse">_ Esperando ejecución...</span>
                        )}
                     </div>
                  </div>
               </div>
            </div>

            <div className={`p-4 border-t border-gray-800 ${feedback?.type === 'success' ? 'bg-green-900/20' : feedback?.type === 'error' ? 'bg-red-900/20' : ''}`}>
               {feedback && (
                  <div className={`flex items-center gap-2 mb-4 font-bold ${feedback.type === 'success' ? 'text-green-500' : 'text-red-500'}`}>
                     {feedback.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                     {feedback.message}
                  </div>
               )}
               <Button onClick={checkChallenge} disabled={isChecking} className={feedback?.type === 'success' ? '!bg-green-600' : ''}>
                  {isChecking ? <Loader2 className="animate-spin w-4 h-4" /> : (feedback?.type === 'success' ? 'Continuar' : 'Ejecutar')}
               </Button>
            </div>
        </div>
     );
  };

  const renderLessonWrapper = () => {
    // If loading or lesson is not ready, show loader
    if (isLoading || !currentLesson) {
      return (
        <div className="flex flex-col h-full items-center justify-center bg-[#0B0F14]">
          <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
          <p className="text-gray-400">Preparando tu lección...</p>
        </div>
      );
    }

    if (lives === 0) {
      return (
        <div className="flex flex-col h-full items-center justify-center bg-[#0B0F14] p-6 text-center animate-fade-in z-50">
          <div className="w-24 h-24 rounded-full bg-red-500/10 flex items-center justify-center mb-6">
            <Heart className="w-12 h-12 text-red-500" fill="#EF4444" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Te quedaste sin vidas en esta lección</h2>
          <p className="text-gray-400 mb-8">Espera a que se recarguen o usa un impulso Premium para continuar.</p>
          <div className="bg-[#1E1E1E] border border-gray-800 rounded-xl p-4 flex items-center gap-3 mb-8 w-full max-w-sm">
             <Clock className="text-primary w-5 h-5" />
             <span className="text-sm text-gray-300">Una vida se recargará en 3 minutos.</span>
          </div>
          <Button onClick={() => setStep(AppStep.PATH)} variant="outline">
            Volver al inicio
          </Button>
        </div>
      );
    }

    // Safety check to ensure exercises exist
    const exercise = currentLesson.exercises[currentExerciseIndex];
    if (!exercise) return <div className="p-6">Error: Ejercicio no encontrado</div>;

    const progress = ((currentExerciseIndex + 1) / currentLesson.exercises.length) * 100;

    return (
      <div className="flex flex-col h-full bg-[#0B0F14] animate-fade-in relative overflow-hidden">
        {/* Top Bar */}
        <div className="px-4 py-3 flex items-center gap-4 border-b border-gray-800 bg-[#0B0F14] shrink-0 pt-safe">
           <button onClick={() => setStep(AppStep.PATH)} className="text-gray-500 hover:text-white">
             <X className="w-6 h-6" />
           </button>
           <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
             <div 
               className="h-full bg-primary transition-all duration-500"
               style={{ width: `${progress}%` }}
             />
           </div>
           <div className="flex items-center gap-1">
             <Heart className="w-5 h-5 text-red-500" fill="#EF4444" />
             <span className="font-bold text-red-500 text-sm">{lives}</span>
           </div>
        </div>

        {/* CONCEPT (Theory Top) - LIMITED HEIGHT */}
        <div className="px-6 py-4 shrink-0 bg-[#0B0F14] animate-fade-in-up">
           <div className="bg-[#1a1a1a] rounded-xl p-4 border border-gray-800 shadow-md flex flex-col max-h-[120px]">
              <div className="flex items-center gap-2 mb-2 text-primary shrink-0">
                 <Brain className="w-4 h-4" />
                 <span className="text-xs font-bold uppercase tracking-wider">Concepto</span>
              </div>
              <div className="text-gray-300 text-sm leading-relaxed prose prose-invert max-w-none overflow-y-auto scrollbar-hide">
                 <ReactMarkdown>{exercise.concept || "Lee atentamente la pregunta."}</ReactMarkdown>
              </div>
           </div>
        </div>

        {/* TASK & IDE (Middle) */}
        <div className="flex-1 overflow-y-auto px-6 pb-6 scrollbar-hide flex flex-col">
           <h2 className="text-lg font-bold text-gray-100 my-4 leading-tight">
             {exercise.question || "Completa el ejercicio."}
           </h2>
           
           {exercise.type === 'QUIZ' && exercise.options && (
             <div className="space-y-3 mt-2">
               {exercise.options.map((opt, idx) => (
                 <button
                   key={idx}
                   onClick={() => !feedback && setSelectedOption(idx)}
                   disabled={!!feedback}
                   className={`
                     w-full p-4 rounded-xl border-2 text-left font-medium transition-all
                     ${selectedOption === idx 
                       ? 'border-primary bg-primary/10 text-primary' 
                       : 'border-gray-700 bg-[#1E1E1E] hover:bg-[#252525]'}
                     ${feedback && exercise.correctOptionIndex === idx ? 'border-green-500 bg-green-500/10' : ''}
                     ${feedback && selectedOption === idx && feedback.type === 'error' ? 'border-red-500 bg-red-500/10' : ''}
                   `}
                 >
                   {opt}
                 </button>
               ))}
             </div>
           )}

           {exercise.type === 'CODE' && (
             <div className="flex flex-col flex-1 min-h-[250px] border border-gray-700 rounded-xl overflow-hidden mt-2 shadow-lg bg-[#1E1E1E]">
                <div className="bg-[#181818] px-3 py-2 flex items-center justify-between border-b border-gray-700 shrink-0">
                   <div className="flex items-center gap-2">
                       <div className="flex gap-1.5">
                          <div className="w-2.5 h-2.5 rounded-full bg-red-500 opacity-60"></div>
                          <div className="w-2.5 h-2.5 rounded-full bg-yellow-500 opacity-60"></div>
                          <div className="w-2.5 h-2.5 rounded-full bg-green-500 opacity-60"></div>
                       </div>
                       <span className="text-xs font-mono text-gray-500 ml-2">main.{user.selectedLanguages[0]?.toLowerCase() || 'js'}</span>
                   </div>
                   {exercise.blocks && (
                       <button 
                           onClick={toggleInputMode}
                           className="flex items-center gap-1 text-xs text-gray-400 hover:text-white bg-[#252525] px-2 py-1 rounded transition-colors"
                       >
                           {inputMode === 'BLOCKS' ? <Keyboard className="w-3 h-3" /> : <Puzzle className="w-3 h-3" />}
                           <span>{inputMode === 'BLOCKS' ? 'Teclado' : 'Bloques'}</span>
                       </button>
                   )}
                </div>
                
                <div className="flex-1 bg-[#0d0d0d] relative flex flex-col overflow-hidden">
                   <div className="flex-1 flex overflow-hidden">
                       <div className="w-8 bg-[#151515] border-r border-[#222] pt-4 text-right pr-2 text-gray-600 font-mono text-xs select-none">
                          {Array.from({length: 8}).map((_, i) => (
                            <div key={i} className="h-6 leading-6">{i + 1}</div>
                          ))}
                       </div>

                       {inputMode === 'MANUAL' ? (
                           <textarea 
                             value={ideCode}
                             onChange={(e) => setIdeCode(e.target.value)}
                             disabled={!!feedback && isChecking}
                             className="flex-1 h-full bg-transparent text-gray-200 font-mono text-sm leading-6 outline-none resize-none p-4 pl-2"
                             placeholder={exercise.initialCode || "// Escribe tu código aquí"}
                             spellCheck={false}
                           />
                       ) : (
                           <div className="flex-1 h-full p-4 pl-2 flex flex-wrap content-start gap-2">
                               {placedBlocks.length === 0 && (
                                   <span className="text-gray-700 text-sm font-mono select-none">// Toca los bloques abajo para construir tu código</span>
                               )}
                               {placedBlocks.map((block, i) => (
                                   <button 
                                       key={i} 
                                       onClick={() => !feedback && removeBlock(block, i)}
                                       className="bg-[#252525] border border-gray-600 rounded px-2 py-1 text-sm font-mono text-green-400 hover:bg-red-900/30 hover:border-red-500 transition-colors"
                                   >
                                       {block}
                                   </button>
                               ))}
                           </div>
                       )}
                   </div>

                   {inputMode === 'BLOCKS' && (
                       <div className="bg-[#151515] p-3 border-t border-gray-800 min-h-[80px]">
                           <div className="flex flex-wrap gap-2">
                               {availableBlocks.map((block, i) => (
                                   <button 
                                       key={i}
                                       onClick={() => !feedback && addBlock(block, i)}
                                       className="bg-[#2a2a2a] border border-gray-600 rounded px-3 py-2 text-sm font-mono text-gray-200 shadow-sm hover:bg-gray-700 active:scale-95 transition-all"
                                   >
                                       {block}
                                   </button>
                               ))}
                           </div>
                       </div>
                   )}
                </div>

                <div className="bg-[#111] border-t border-gray-800 h-24 p-2 shrink-0 overflow-y-auto">
                   <div className="flex items-center gap-2 mb-1">
                      <Terminal className="w-3 h-3 text-gray-500" />
                      <span className="text-[10px] uppercase text-gray-500 font-bold tracking-wider">Consola</span>
                   </div>
                   <div className="font-mono text-xs px-1">
                       {isChecking ? (
                            <span className="text-yellow-500 animate-pulse">_ Analizando código...</span>
                        ) : feedback ? (
                           <div className={feedback.type === 'success' ? 'text-green-400' : 'text-red-400'}>
                               <>
                                   <span className="opacity-50 mr-2 text-gray-500">$ run</span><br/>
                                   {consoleOutput}
                               </>
                           </div>
                        ) : (
                           <span className="text-gray-600 animate-pulse">_ Esperando ejecución...</span>
                        )}
                   </div>
                </div>
             </div>
           )}
        </div>

        <div className={`
           w-full p-4 border-t transition-colors duration-300 shrink-0 z-30 pb-safe
           ${feedback?.type === 'success' ? 'bg-[#1e2a1e] border-green-500/30' : ''}
           ${feedback?.type === 'error' ? 'bg-[#2a1111] border-red-500/30' : 'bg-[#0B0F14] border-gray-800'}
        `}>
           {feedback ? (
             <div className="mb-4 animate-fade-in-up">
               <div className="flex items-center gap-2 mb-2">
                 {feedback.type === 'success' 
                   ? <CheckCircle className="w-5 h-5 text-green-500" /> 
                   : <XCircle className="w-5 h-5 text-red-500" />}
                 <span className={`font-bold ${feedback.type === 'success' ? 'text-green-500' : 'text-red-500'}`}>
                   {feedback.type === 'success' ? '¡Correcto!' : 'Incorrecto'}
                 </span>
               </div>
               <p className="text-gray-300 text-sm line-clamp-2">{feedback.message}</p>
             </div>
           ) : null}

           <Button 
             onClick={feedback ? handleContinue : checkAnswer}
             className={feedback?.type === 'error' ? '!bg-red-600 hover:!bg-red-700 text-white shadow-red-500/20 shadow-lg' : ''}
             disabled={isChecking || (!feedback && (selectedOption === null && (exercise.type === 'QUIZ' || ideCode.trim() === '')))}
           >
             {isChecking ? <Loader2 className="animate-spin w-4 h-4" /> : (feedback 
               ? (feedback.type === 'error' ? 'Reintentar' : (currentExerciseIndex === currentLesson.exercises.length - 1 ? 'Finalizar' : 'Continuar')) 
               : 'Comprobar')}
           </Button>
        </div>
      </div>
    );
  };
  
  const renderPath = () => {
    return (
      <div className="flex flex-col h-full bg-[#0B0F14] relative">
        <div className="px-6 pt-6 pb-2 bg-[#0B0F14] z-20 sticky top-0 flex flex-col gap-4 shadow-lg border-b border-[#1a1a1a] pt-safe">
          <div className="flex items-center justify-between">
            <div 
              className="flex items-center gap-3 px-4 py-2 bg-[#151515] border border-[#252525] rounded-2xl cursor-pointer hover:bg-[#1E1E1E] transition-colors"
              onClick={() => setShowSubscription(true)}
            >
               <Flame className={`w-5 h-5 ${streak > 0 ? 'text-orange-500 fill-orange-500' : 'text-[#333]'}`} />
               <span className="font-bold text-orange-500 text-lg">{streak}</span>
            </div>

            <div className="flex items-center gap-3 px-4 py-2 bg-[#151515] border border-[#252525] rounded-2xl relative">
               <Heart className="w-5 h-5 text-red-500 fill-red-500" />
               <span className="font-bold text-white text-lg">{lives}</span>
               {lives < MAX_LIVES && (
                  <div className="absolute -bottom-5 right-0 text-[10px] text-gray-500">
                    {nextRechargeTime ? Math.ceil((nextRechargeTime - Date.now()) / 60000) + 'm' : ''}
                  </div>
               )}
            </div>
          </div>

          <button 
             onClick={() => setShowModules(true)}
             className="w-full flex items-center gap-3 px-4 py-3 bg-[#151515] border border-[#252525] rounded-2xl hover:bg-[#1E1E1E] transition-all group active:scale-98"
          >
             <List className="w-5 h-5 text-white" />
             <span className="font-bold text-lg text-white">Ruta de {user.selectedLanguages[0]}</span>
          </button>
        </div>

        <div className="px-6 pt-6 pb-4 bg-[#0B0F14]">
             <div className="bg-[#151515] border border-[#252525] rounded-2xl p-5 flex items-center justify-between">
                 <div className="max-w-[70%]">
                    <h2 className="text-white font-bold text-lg leading-tight">{selectedTopic}</h2>
                    <p className="text-gray-500 text-xs mt-1 font-bold uppercase tracking-wider">Módulo {getModuleNumber(selectedTopic)}</p>
                 </div>
                 <div className="relative w-12 h-12 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                      <path className="text-[#252525]" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                      <path className="text-primary transition-all duration-1000" strokeDasharray={`${(countCompletedLessonsInTopic(selectedTopic) / SUB_LESSONS_PER_TOPIC) * 100}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                    </svg>
                    <div className="absolute text-[10px] font-bold text-gray-400">
                        {Math.round((countCompletedLessonsInTopic(selectedTopic) / SUB_LESSONS_PER_TOPIC) * 100)}%
                    </div>
                 </div>
             </div>
        </div>
        
        <div className="flex-1 overflow-y-auto pb-24 bg-[#0B0F14] relative scrollbar-hide flex flex-col items-center">
            
            <div className="absolute top-0 bottom-0 w-1 bg-repeat-y opacity-20 pointer-events-none" 
                 style={{
                    backgroundImage: 'radial-gradient(circle, #fff 2px, transparent 2.5px)',
                    backgroundSize: '10px 20px',
                    left: '50%',
                    transform: 'translateX(-50%)'
                 }}>
            </div>

            <div className="space-y-8 w-full max-w-[200px] flex flex-col items-center relative z-10 pb-12 pt-4">
               {Array.from({length: SUB_LESSONS_PER_TOPIC}).map((_, i) => {
                  const lessonNum = i + 1;
                  const isDone = isLessonCompleted(selectedTopic, lessonNum);
                  const isUnlocked = isLessonUnlocked(selectedTopic, lessonNum);
                  const isCurrent = isUnlocked && !isDone;

                  return (
                     <div key={i} className="flex flex-col items-center">
                        <button
                           disabled={!isUnlocked}
                           onClick={() => startLesson(selectedTopic, lessonNum)}
                           className={`
                              w-20 h-20 rounded-[2rem] flex flex-col items-center justify-center border-b-8 transition-all relative
                              ${isCurrent 
                                 ? 'bg-primary text-black border-green-600 shadow-[0_0_30px_rgba(0,230,118,0.4)] scale-110 z-20' 
                                 : (isDone ? 'bg-primary text-black border-green-600 opacity-50' : 'bg-[#1a1a1a] border-[#252525] text-gray-600')
                              }
                           `}
                        >
                           {isDone ? (
                              <Check className="w-8 h-8" />
                           ) : (
                              isUnlocked ? (
                                 <>
                                    <span className="text-2xl font-bold">{lessonNum}</span>
                                    <div className="flex gap-1 mt-1">
                                       <div className="w-1 h-1 bg-black rounded-full"></div>
                                       <div className="w-1 h-1 bg-black rounded-full"></div>
                                       <div className="w-1 h-1 bg-black rounded-full"></div>
                                    </div>
                                 </>
                              ) : (
                                 <Lock className="w-6 h-6 opacity-50" />
                              )
                           )}
                        </button>
                     </div>
                  );
               })}

               {isTopicCompleted(selectedTopic) && (
                  <div className="pt-4 animate-fade-in-up w-full">
                     <Button 
                       className="!rounded-full !py-4"
                       onClick={() => {
                          const currentIndex = MODULE_1_TOPICS.findIndex(t => t.title === selectedTopic);
                          if (currentIndex !== -1 && currentIndex < MODULE_1_TOPICS.length - 1) {
                             setSelectedTopic(MODULE_1_TOPICS[currentIndex + 1].title);
                          }
                       }}
                     >
                        Continuar a: {MODULE_1_TOPICS[MODULE_1_TOPICS.findIndex(t => t.title === selectedTopic) + 1]?.title || "Siguiente"} <ChevronRight />
                     </Button>
                  </div>
               )}
            </div>
        </div>

        {showModules && (
          <div className="absolute inset-0 z-40 bg-black/95 backdrop-blur-sm flex justify-end flex-col animate-fade-in">
             <div className="bg-[#151515] h-full flex flex-col pt-safe">
                <div className="p-4 border-b border-gray-800 flex items-center justify-between shrink-0 bg-[#151515]">
                   <button 
                     onClick={() => setShowModules(false)} 
                     className="p-2 text-gray-400 hover:text-white"
                   >
                     <X className="w-6 h-6" />
                   </button>
                   
                   <h3 className="text-lg font-bold">Ruta de {user.selectedLanguages[0]}</h3>
                   
                   <button 
                     onClick={() => {
                        setShowModules(false);
                        setShowLangSwitcher(true);
                     }} 
                     className="p-2 text-gray-400 hover:text-white"
                   >
                     <ArrowRightLeft className="w-6 h-6" />
                   </button>
                </div>
                
                <div className="overflow-y-auto p-4 space-y-4 flex-1 pb-safe">
                   {MODULE_1_TOPICS.map((topic, idx) => {
                      const completed = countCompletedLessonsInTopic(topic.title);
                      const percent = (completed / SUB_LESSONS_PER_TOPIC) * 100;
                      const isLocked = idx > 0 && !isTopicCompleted(MODULE_1_TOPICS[idx-1].title);

                      return (
                         <div 
                           key={idx}
                           onClick={() => {
                              if (!isLocked) {
                                 setSelectedTopic(topic.title);
                                 setShowModules(false);
                              }
                           }}
                           className={`
                              border rounded-2xl p-4 transition-all
                              ${selectedTopic === topic.title ? 'border-primary bg-primary/5' : 'border-gray-800 bg-[#1E1E1E]'}
                              ${isLocked ? 'opacity-50 grayscale' : 'cursor-pointer hover:border-gray-600'}
                           `}
                         >
                            <div className="flex justify-between items-start mb-3">
                               <h4 className="font-bold text-lg">{topic.title}</h4>
                               {isLocked ? <Lock className="w-5 h-5 text-gray-500" /> : <span className="text-xs font-mono text-primary font-bold">{completed}/{SUB_LESSONS_PER_TOPIC}</span>}
                            </div>
                            
                            <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                               <div className="h-full bg-primary transition-all duration-500" style={{width: `${percent}%`}}></div>
                            </div>
                         </div>
                      );
                   })}
                   
                   <div className="py-4 border-t border-gray-800 mt-4">
                      <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-4 px-2">Próximamente</p>
                      {MODULE_2_TOPICS.map((topic, idx) => (
                         <div key={idx} className="border border-gray-800 bg-[#0B0F14] rounded-2xl p-4 mb-3 opacity-40">
                            <div className="flex justify-between items-center">
                               <h4 className="font-bold">{topic.title}</h4>
                               <Lock className="w-4 h-4" />
                            </div>
                         </div>
                      ))}
                   </div>
                </div>
             </div>
          </div>
        )}

        {showLangSwitcher && (
          <div className="absolute inset-0 z-50 bg-[#0B0F14] flex flex-col animate-fade-in pt-safe">
             <div className="p-6 flex justify-end">
                <button onClick={() => setShowLangSwitcher(false)} className="text-gray-400 hover:text-white">
                  <X className="w-8 h-8" />
                </button>
             </div>

             <div className="flex-1 overflow-y-auto px-6 pb-6 scrollbar-hide">
                <div className="text-center mb-8">
                   <h2 className="text-xl font-bold mb-2">¿Que tipo de lenguaje te gustaria aprender?</h2>
                </div>

                <div className="space-y-8">
                   <div>
                      <h3 className="text-center font-bold mb-1">Backend</h3>
                      <p className="text-center text-gray-400 text-xs mb-6 px-4">
                        Si te gusta saber como funciona la logica de los sistemas
                      </p>
                      <div className="grid grid-cols-3 gap-6 justify-items-center">
                         {BACKEND_TECHS.map((tech) => (
                            <TechIcon 
                               key={tech.id} 
                               name={tech.name}
                               color={tech.color}
                               logoUrl={tech.logoUrl}
                               selected={user.selectedLanguages.includes(tech.name)}
                               onClick={() => switchLanguage(tech.name)}
                            />
                         ))}
                      </div>
                   </div>
                   
                   <div>
                      <h3 className="text-center font-bold mb-1">Frontend</h3>
                      <p className="text-center text-gray-400 text-xs mb-6 px-4">
                        Si te apasiona el diseño de interfaces y la experiencia del usuario
                      </p>
                      <div className="grid grid-cols-3 gap-6 justify-items-center">
                         {FRONTEND_TECHS.map((tech) => (
                            <TechIcon 
                               key={tech.id} 
                               name={tech.name}
                               color={tech.color}
                               logoUrl={tech.logoUrl}
                               selected={user.selectedLanguages.includes(tech.name)}
                               onClick={() => switchLanguage(tech.name)}
                            />
                         ))}
                      </div>
                   </div>
                </div>
             </div>
          </div>
        )}

        <BottomNav active="home" onNavigate={setStep} />
      </div>
    );
  };
  
  const renderLogin = () => (
    <div className="flex flex-col h-full justify-between p-6 animate-fade-in pt-safe">
      <div className="flex-1 flex flex-col justify-center">
        <h1 className="text-3xl font-bold text-center mb-12">
          Bienvenido/a a <span className="text-primary">codeGo !</span>
        </h1>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-gray-400 text-sm ml-1">¿Cual es tu email?</label>
            <div className="relative">
              <input 
                type="email" 
                required
                value={user.email}
                onChange={(e) => setUser({...user, email: e.target.value})}
                placeholder="Direccion de Email"
                className="w-full bg-transparent border border-gray-600 rounded-xl p-4 text-white placeholder-gray-500 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
              />
              <Mail className="absolute right-4 top-4 text-gray-500 w-5 h-5" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-gray-400 text-sm ml-1">Introduce tu contraseña</label>
            <div className="relative">
              <input 
                type="password" 
                placeholder="Contraseña"
                className="w-full bg-transparent border border-gray-600 rounded-xl p-4 text-white placeholder-gray-500 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
              />
              <Lock className="absolute right-4 top-4 text-gray-500 w-5 h-5" />
            </div>
          </div>

          <Button type="submit" className="mt-8">Iniciar Sesion</Button>
        </form>

        <div className="mt-8 text-center space-y-6">
          <p className="text-gray-500 text-sm">O continua con:</p>
          <div className="flex justify-center">
             <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors">
                <svg viewBox="0 0 24 24" className="w-6 h-6">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
             </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderLanguages = () => (
    <div className="flex flex-col h-full p-6 pt-10 animate-fade-in pt-safe">
      <div className="text-center mb-8">
        <h2 className="text-xl font-bold mb-2">¿Que tipo de lenguaje te gustaria aprender?</h2>
      </div>

      <div className="flex-1 overflow-y-auto pb-24 space-y-8 scrollbar-hide">
        <div>
          <h3 className="text-center font-bold mb-1">Backend</h3>
          <p className="text-center text-gray-400 text-xs mb-6 px-4">
            Si te gusta saber como funciona la logica de los sistemas
          </p>
          <div className="grid grid-cols-3 gap-6 justify-items-center">
            {BACKEND_TECHS.map((tech) => (
              <TechIcon 
                key={tech.id} 
                name={tech.name}
                color={tech.color}
                logoUrl={tech.logoUrl}
                selected={user.selectedLanguages.includes(tech.name)}
                onClick={() => toggleLang(tech.name)}
              />
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-center font-bold mb-1">Frontend</h3>
          <p className="text-center text-gray-400 text-xs mb-6 px-4">
            Si te apasiona el diseño de interfaces y la experiencia del usuario
          </p>
          <div className="grid grid-cols-3 gap-6 justify-items-center">
             {FRONTEND_TECHS.map((tech) => (
              <TechIcon 
                key={tech.id} 
                name={tech.name}
                color={tech.color}
                logoUrl={tech.logoUrl}
                selected={user.selectedLanguages.includes(tech.name)}
                onClick={() => toggleLang(tech.name)}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="fixed bottom-6 left-0 w-full px-6 flex justify-end pointer-events-none pb-safe">
        {user.selectedLanguages.length > 0 && (
          <div className="pointer-events-auto w-full max-w-md mx-auto">
             <Button onClick={() => setStep(AppStep.TIME)}>Continuar</Button>
          </div>
        )}
      </div>
    </div>
  );

  const renderTime = () => (
    <div className="flex flex-col h-full p-6 pt-12 animate-fade-in relative pt-safe">
      <div className="flex-1 flex flex-col items-center">
        <h2 className="text-xl font-bold text-center mb-2">¿Cuanto tiempo quieres pasar aprendiendo?</h2>
        <p className="text-gray-400 text-xs text-center mb-12">Siempre puedes cambiar este objetivo despues</p>

        <div className="w-full space-y-4">
          {TIME_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              onClick={() => selectTime(opt.value)}
              className={`w-full p-5 rounded-xl border flex items-center justify-between group transition-all
                ${user.timeCommitment === opt.value ? 'border-primary bg-primary/10' : 'border-gray-700 hover:border-gray-500'}
              `}
            >
              <div className="flex items-center gap-4">
                 <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center
                    ${user.timeCommitment === opt.value ? 'border-primary' : 'border-gray-600'}
                 `}>
                    {user.timeCommitment === opt.value && <div className="w-2.5 h-2.5 bg-primary rounded-full"></div>}
                 </div>
                 <span className="font-bold">{opt.label}</span>
              </div>
              <span className="text-gray-400 text-sm">{opt.sub}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const renderProfile = () => {
    // Logic for league badge
    const leagueName = xp > 0 ? "Bronce" : "--";
    
    return (
      <div className="flex flex-col h-full bg-[#0B0F14] relative">
         <div className="px-6 pt-6 pb-2 flex justify-between items-center pt-safe">
             <div className="w-8"></div> {/* Spacer */}
             <Settings className="w-6 h-6 text-gray-400" />
         </div>
         
         <div className="flex-1 overflow-y-auto px-6 pb-32 scrollbar-hide">
             <div className="flex flex-col items-center mb-8">
                 <div className="w-24 h-24 rounded-full bg-yellow-500/20 mb-3 overflow-hidden border-2 border-[#1E1E1E]">
                    <img 
                      src={`https://api.dicebear.com/9.x/avataaars/svg?seed=${user.email || 'User'}`} 
                      alt="Avatar" 
                      className="w-full h-full object-cover"
                    />
                 </div>
                 <h2 className="text-xl font-bold">{user.email.split('@')[0] || 'Fabricio'}</h2>
                 
                 <Button 
                   className="mt-4 !py-2 !px-8 !bg-[#00E676] !text-black !rounded-xl font-bold flex items-center gap-2"
                   onClick={() => setShowSubscription(true)}
                   fullWidth={false}
                 >
                    <CreditCard className="w-4 h-4" />
                    <span>Cambiar plan</span>
                 </Button>
             </div>

             {/* Stats Row */}
             <div className="grid grid-cols-3 gap-3 mb-8">
                <div className="bg-[#00C2FF] rounded-xl p-3 flex flex-col items-center justify-center h-20 text-black">
                   <Flame className="w-6 h-6 mb-1 fill-black" />
                   <span className="font-bold text-sm">{streak} dias</span>
                </div>
                <div className="bg-[#00C2FF] rounded-xl p-3 flex flex-col items-center justify-center h-20 text-black">
                   <Zap className="w-6 h-6 mb-1 fill-black" />
                   <span className="font-bold text-sm">{xp} XP</span>
                </div>
                <div className="bg-[#00C2FF] rounded-xl p-3 flex flex-col items-center justify-center h-20 text-black">
                   <Shield className="w-6 h-6 mb-1 fill-black" />
                   <span className="font-bold text-sm">{leagueName}</span>
                </div>
             </div>

             {/* Certificates */}
             <div className="mb-8">
                <h3 className="font-bold mb-3 text-lg">Certificados</h3>
                <div className="border border-[#00C2FF] rounded-xl overflow-hidden bg-[#0B0F14]">
                   {ALL_TECHS.map((tech, idx) => {
                      const isStarted = startedLanguages.includes(tech.name);
                      const progress = certificatesProgress[tech.name] || 0;
                      
                      return (
                         <div 
                           key={tech.id} 
                           className={`p-4 flex items-center justify-between ${idx !== ALL_TECHS.length -1 ? 'border-b border-gray-800' : ''}`}
                         >
                            <span className={`font-medium ${isStarted ? 'text-white' : 'text-gray-500'}`}>
                               {tech.name}
                            </span>
                            
                            {isStarted ? (
                               <div className="w-10 h-10 rounded-full border-2 border-[#1E1E1E] flex items-center justify-center text-xs font-bold text-gray-400">
                                  {progress}%
                               </div>
                            ) : (
                               <Lock className="w-5 h-5 text-gray-700" />
                            )}
                         </div>
                      );
                   })}
                </div>
             </div>

             {/* Trophies */}
             <div>
                <h3 className="font-bold mb-3 text-lg">Trofeos de Clasificacion</h3>
                <div className="border border-[#00C2FF] rounded-xl bg-[#0B0F14] p-8 flex flex-col items-center text-center">
                   <Trophy className="w-12 h-12 text-gray-400 mb-4" />
                   <h4 className="font-bold text-gray-400 mb-1">Sin trofeos todavia</h4>
                   <p className="text-gray-600 text-xs max-w-[200px]">
                      Llega a las primeras posiciones de tu liga para ganar un trofeo
                   </p>
                </div>
             </div>
         </div>

         <BottomNav active="profile" onNavigate={setStep} />
      </div>
    );
  };

  const renderChallenges = () => (
    <div className="flex flex-col h-full bg-[#0B0F14] relative">
       <div className="px-6 pt-8 pb-4 pt-safe">
          <div className="flex justify-between items-start mb-2">
             <div>
                <h1 className="text-2xl font-bold text-white">Desafios diarios</h1>
                <p className="text-gray-400 text-sm">Pon a prueba tus habilidades</p>
             </div>
             <button onClick={() => setStep(AppStep.LEAGUE)}>
                <Trophy className="w-6 h-6 text-white" />
             </button>
          </div>
       </div>

       <div className="flex-1 overflow-y-auto px-6 space-y-4 pb-24">
          {/* Easy Card */}
          <div className="border border-[#00C2FF] rounded-2xl p-5 bg-[#0B0F14] relative overflow-hidden">
             <div className="flex justify-between items-start mb-4">
                <h3 className="font-bold text-white w-2/3">Ejercicio del dia: Desafío de {user.selectedLanguages[0]}</h3>
                <div className="bg-[#00C2FF] text-black text-xs font-bold px-3 py-1 rounded-full">XP 50</div>
             </div>
             <div className="flex items-end justify-between">
                <div className="flex items-center gap-4">
                   <div className="flex items-center gap-1 text-gray-400 text-xs">
                      <Zap className="w-4 h-4" />
                      <span>Disponible hoy</span>
                   </div>
                   <div className="flex items-center gap-1 text-gray-400 text-xs">
                      <Circle className="w-4 h-4" />
                      <span>Facil</span>
                   </div>
                </div>
                <button 
                  onClick={() => startChallenge('Fácil')}
                  className="bg-[#00E676] text-black font-bold px-6 py-2 rounded-full text-sm hover:bg-green-400 transition-colors"
                >
                   Empezar
                </button>
             </div>
          </div>

          {/* Medium Card */}
          <div className="border border-[#00C2FF] rounded-2xl p-5 bg-[#0B0F14] relative overflow-hidden">
             <div className="flex justify-between items-start mb-4">
                <h3 className="font-bold text-white w-2/3">Ejercicio del dia: Desafío de {user.selectedLanguages[0]}</h3>
                <div className="bg-[#00C2FF] text-black text-xs font-bold px-3 py-1 rounded-full">XP 80</div>
             </div>
             <div className="flex items-end justify-between">
                <div className="flex items-center gap-4">
                   <div className="flex items-center gap-1 text-gray-400 text-xs">
                      <Brain className="w-4 h-4" />
                      <span>Estimado 5 min</span>
                   </div>
                   <div className="flex items-center gap-1 text-gray-400 text-xs">
                      <Target className="w-4 h-4" />
                      <span>Medio</span>
                   </div>
                </div>
                <button 
                  onClick={() => startChallenge('Medio')}
                  className="bg-[#00E676] text-black font-bold px-6 py-2 rounded-full text-sm hover:bg-green-400 transition-colors"
                >
                   Empezar
                </button>
             </div>
          </div>

          {/* Hard Card */}
          <div className="border border-[#00C2FF] rounded-2xl p-5 bg-[#0B0F14] relative overflow-hidden">
             <div className="flex justify-between items-start mb-4">
                <h3 className="font-bold text-white w-2/3">Ejercicio del dia: Desafío de {user.selectedLanguages[0]}</h3>
                <div className="bg-[#00C2FF] text-black text-xs font-bold px-3 py-1 rounded-full">XP 120</div>
             </div>
             <div className="flex items-end justify-between">
                <div className="flex items-center gap-4">
                   <div className="flex items-center gap-1 text-gray-400 text-xs">
                      <Timer className="w-4 h-4" />
                      <span>Contrareloj</span>
                   </div>
                   <div className="flex items-center gap-1 text-gray-400 text-xs">
                      <BarChart2 className="w-4 h-4" />
                      <span>Dificil</span>
                   </div>
                </div>
                <button 
                  onClick={() => startChallenge('Difícil')}
                  className="bg-[#00E676] text-black font-bold px-6 py-2 rounded-full text-sm hover:bg-green-400 transition-colors"
                >
                   Empezar
                </button>
             </div>
          </div>
       </div>

       {isLoading && (
          <div className="absolute inset-0 bg-black/80 z-50 flex items-center justify-center backdrop-blur-sm animate-fade-in">
             <div className="text-center">
                <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
                <p className="text-white font-bold">Generando desafío...</p>
             </div>
          </div>
       )}

       <BottomNav active="challenges" onNavigate={setStep} />
    </div>
  );

  const renderLeague = () => (
    <div className="flex flex-col h-full bg-[#0B0F14] animate-fade-in pt-safe">
       <div className="p-4 border-b border-gray-800 flex items-center gap-4">
          <button onClick={() => setStep(AppStep.CHALLENGES)}>
             <ArrowLeft className="w-6 h-6 text-gray-400" />
          </button>
          <h2 className="font-bold text-lg">Clasificación</h2>
       </div>

       {xp === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
             <Shield className="w-24 h-24 text-gray-700 mb-6" />
             <h3 className="text-2xl font-bold mb-2">Sin Clasificar</h3>
             <p className="text-gray-400 mb-8">
                Completa lecciones o desafíos para ganar XP y entrar en la liga.
             </p>
             <Button onClick={() => setStep(AppStep.PATH)}>Ir a Aprender</Button>
          </div>
       ) : (
          <div className="flex-1 overflow-y-auto">
             <div className="bg-[#151515] p-6 border-b border-gray-800">
                <div className="flex justify-between items-center mb-2">
                   <span className="text-sm font-bold text-gray-400">Liga Bronce</span>
                   <span className="text-xs text-primary font-bold">Posición #4</span>
                </div>
                <div className="text-xs text-gray-500 mb-3">50 XP para Liga Plata</div>
                <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                   <div className="h-full bg-[#00C2FF] w-[70%]"></div>
                </div>
             </div>

             <div className="p-4 space-y-2">
                {MOCK_LEADERBOARD.map((u, i) => (
                   <div key={i} className="flex items-center p-3 rounded-xl bg-[#1E1E1E] border border-gray-800">
                      <span className="font-bold w-8 text-gray-500">{i + 1}</span>
                      <img src={u.avatar} className="w-10 h-10 rounded-full mr-4 bg-gray-700" alt={u.name} />
                      <div className="flex-1">
                         <h4 className="font-bold text-sm">{u.name}</h4>
                         <span className="text-xs text-gray-400">{u.xp} XP</span>
                      </div>
                   </div>
                ))}
                {/* User Row */}
                <div className="flex items-center p-3 rounded-xl bg-primary/10 border border-primary">
                   <span className="font-bold w-8 text-primary">4</span>
                   <div className="w-10 h-10 rounded-full mr-4 bg-yellow-500/20 border border-yellow-500 overflow-hidden">
                      <img src={`https://api.dicebear.com/9.x/avataaars/svg?seed=${user.email}`} alt="Me" />
                   </div>
                   <div className="flex-1">
                      <h4 className="font-bold text-sm text-primary">Tú</h4>
                      <span className="text-xs text-gray-300">{xp} XP</span>
                   </div>
                </div>
             </div>
          </div>
       )}
    </div>
  );

  const renderLessonComplete = () => (
    <div className="flex flex-col h-full bg-[#0B0F14] items-center justify-center p-8 animate-fade-in text-center">
       <div className="w-32 h-32 bg-primary/20 rounded-full flex items-center justify-center mb-8 animate-bounce">
          <Check className="w-16 h-16 text-primary" />
       </div>
       
       <h2 className="text-3xl font-bold text-white mb-2">¡Lección Completada!</h2>
       <p className="text-gray-400 mb-8">Has dado un paso más en tu camino.</p>
       
       <div className="flex gap-4 mb-12">
          <div className="bg-[#1E1E1E] px-6 py-3 rounded-xl border border-gray-800 flex flex-col items-center">
             <span className="text-xs text-gray-500 uppercase font-bold">Total XP</span>
             <span className="text-xl font-bold text-yellow-500 flex items-center gap-1">
                <Zap className="w-4 h-4" /> +20
             </span>
          </div>
          <div className="bg-[#1E1E1E] px-6 py-3 rounded-xl border border-gray-800 flex flex-col items-center">
             <span className="text-xs text-gray-500 uppercase font-bold">Racha</span>
             <span className="text-xl font-bold text-orange-500 flex items-center gap-1">
                <Flame className="w-4 h-4" /> {streak}
             </span>
          </div>
       </div>
       
       <Button onClick={() => setStep(AppStep.PATH)}>Continuar</Button>
    </div>
  );

  const renderSubscription = () => (
    <div className="fixed inset-0 z-[60] bg-[#0B0F14] overflow-y-auto">
       <div className="min-h-full flex flex-col p-6 py-24 pt-safe pb-safe">
          <button 
             onClick={() => setShowSubscription(false)}
             className="fixed top-6 right-6 p-2 bg-[#1E1E1E] rounded-full text-white hover:bg-gray-700 transition-colors z-50 mt-safe"
          >
             <X className="w-6 h-6" />
          </button>

          <div className="mb-8">
             <h2 className="text-3xl font-bold text-white mb-2">Elige tu plan</h2>
             <p className="text-gray-400">Desbloquea mas con beneficios premium</p>
          </div>

          <div className="space-y-6 max-w-md mx-auto w-full">
             {/* Premium Card */}
             <div className="border-2 border-[#00E676] rounded-3xl p-6 bg-black relative">
                <div className="flex items-center gap-3 mb-6">
                   <div className="w-8 h-8">
                      <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                         <path d="M6 3h12l4 6-10 13L2 9z" />
                         <path d="M11 3 8 9l4 13 4-13-3-6" />
                         <path d="M2 9h20" />
                      </svg>
                   </div>
                   <h3 className="text-xl font-bold text-white">CodeGo premium</h3>
                </div>

                <ul className="space-y-4 mb-8">
                   {[
                      "Modo offline para aprender sin conexión.",
                      "Certificados oficiales por cada curso.",
                      "Vida infinitas",
                      "Acceso a todos los proyectos guiados."
                   ].map((item, i) => (
                      <li key={i} className="flex items-start gap-3">
                         <Check className="w-5 h-5 text-[#3B82F6] shrink-0" />
                         <span className="text-gray-300 text-sm">{item}</span>
                      </li>
                   ))}
                </ul>

                <div className="flex items-center justify-between mb-6">
                   <span className="text-white font-bold">S/ 12.00 al mes</span>
                   <span className="bg-[#00C2FF] text-black text-xs font-bold px-3 py-1 rounded-full">
                      7 dias de prueba
                   </span>
                </div>

                <button className="w-full py-3 bg-[#00E676] rounded-xl font-bold text-black hover:bg-green-400 transition-colors">
                   Actualizar plan
                </button>
             </div>

             {/* Free Card */}
             <div className="border border-gray-800 rounded-3xl p-6 bg-[#0B0F14]">
                <h3 className="text-xl font-bold text-white mb-6">Plan gratuito</h3>

                <ul className="space-y-4 mb-8">
                   {[
                      "Micro-lecciones ilimitadas",
                      "Acceso a proyectos basicos",
                      "limite de 5 vidas diarias"
                   ].map((item, i) => (
                      <li key={i} className="flex items-start gap-3">
                         <Check className="w-5 h-5 text-[#3B82F6] shrink-0" />
                         <span className="text-gray-300 text-sm">{item}</span>
                      </li>
                   ))}
                </ul>

                <button className="w-full py-3 bg-[#1E1E1E] rounded-xl font-bold text-gray-500 cursor-default">
                   Tu plan actual
                </button>
             </div>
          </div>
       </div>
    </div>
  );

  return (
    <div className="h-screen w-full bg-[#0B0F14] text-white font-sans overflow-hidden mx-auto max-w-md shadow-2xl relative">
      {step === AppStep.LOGIN && renderLogin()}
      {step === AppStep.LANGUAGES && renderLanguages()}
      {step === AppStep.TIME && renderTime()}
      {step === AppStep.PATH && renderPath()}
      {step === AppStep.PROFILE && renderProfile()}
      {step === AppStep.CHALLENGES && renderChallenges()}
      {step === AppStep.CHALLENGE_RUNNER && renderChallengeRunner()}
      {step === AppStep.LEAGUE && renderLeague()}
      {step === AppStep.LESSON && renderLessonWrapper()}
      {step === AppStep.LESSON_COMPLETE && renderLessonComplete()}
      
      {showSubscription && renderSubscription()}
    </div>
  );
};

export default App;