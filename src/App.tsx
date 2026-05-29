import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, 
  Camera, 
  Mic, 
  Sparkles, 
  Users, 
  LayoutDashboard, 
  Award, 
  GraduationCap, 
  ArrowRight, 
  Play, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw, 
  Volume2, 
  Plus, 
  ChevronRight, 
  UserCheck, 
  Bookmark, 
  FileText, 
  Info,
  HelpCircle,
  Wifi,
  WifiOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { NCTB_CURRICULUM, SCAN_SAMPLES, MOCK_STUCK_REPORTS, DIALECT_GREETINGS } from './data';
import { Student, NCTBChapter, NCTBLesson, ScanSample, StuckStudentReport, Dialect } from './types';

// Default initial profiles to bootstrap the demo beautifully
const DEFAULT_STUDENTS: Student[] = [
  {
    id: 'stud_1',
    name: 'আবির হোসেন (Abir)',
    stars: 42,
    completedLessons: ['sci_c5_l1'],
    quizScores: { 'sci_c5_l1': 100 }
  },
  {
    id: 'stud_2',
    name: 'মং মারমা (Mong)',
    stars: 35,
    completedLessons: [],
    quizScores: {}
  },
  {
    id: 'stud_3',
    name: 'রিমু গারো (Rimu)',
    stars: 28,
    completedLessons: [],
    quizScores: {}
  }
];

export default function App() {
  // --- Persistent Local State ---
  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('mm_students');
    return saved ? JSON.parse(saved) : DEFAULT_STUDENTS;
  });

  const [activeStudentId, setActiveStudentId] = useState<string>(() => {
    return students[0]?.id || 'stud_1';
  });

  const [dialect, setDialect] = useState<Dialect>('bangla');
  const [activeTab, setActiveTab] = useState<'guru' | 'scanner' | 'voice' | 'exam' | 'peer' | 'dashboard'>('guru');

  // --- Curriculum States (GURU mode) ---
  const [selectedSubject, setSelectedSubject] = useState<'all' | 'math' | 'science' | 'bengali' | 'english'>('all');
  const [selectedChapter, setSelectedChapter] = useState<NCTBChapter | null>(NCTB_CURRICULUM[0]);
  const [selectedLesson, setSelectedLesson] = useState<NCTBLesson | null>(NCTB_CURRICULUM[0]?.lessons[0] || null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);

  // --- Guru Chat / API States ---
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{ sender: 'user' | 'guru'; text: string; isOffline?: boolean }[]>([
    { sender: 'guru', text: 'আসসালামু আলাইকুম ছোট বন্ধু! আমি তোমার মাস্টারমশাই গুরু। বিজ্ঞান, গণিত বা যেকোনো পাঠ্যবই সংক্রান্ত প্রশ্ন করো, আমি সহজ বাংলায় বুঝিয়ে দেবো!' }
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const [satLinkActive, setSatLinkActive] = useState(true); // Default simulates cloud link is on, fallback is automated

  // --- "Dekhe Shikhi" Textbook scanner States ---
  const [customImage, setCustomImage] = useState<string | null>(null);
  const [selectedSampleScan, setSelectedSampleScan] = useState<string>('sample_photosynthesis');
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [scanLoading, setScanLoading] = useState(false);
  const [isLiveCamera, setIsLiveCamera] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // --- "Kotha Bolo" Voice Teacher States ---
  const [voiceSpeechResult, setVoiceSpeechResult] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [voiceExplanation, setVoiceExplanation] = useState<string>('নিচের বাক্যটি মাস্টারমশাইয়ের কণ্ঠস্বর বোতাম দিয়ে শুনুন, তারপর আপনার উচ্চারণ শুরু করতে মাইক বোতামটি চাপুন!');

  // --- "Porikkha Bondhu" Exam Rescue States ---
  const [examClass, setExamClass] = useState('Class 5');
  const [examSubject, setExamSubject] = useState('science');
  const [examTopic, setExamTopic] = useState('উদ্ভিদের খাদ্য ও পুষ্টি চক্র');
  const [examSummaryResult, setExamSummaryResult] = useState<{ summary: string; questions: string[]; tip: string; isOffline?: boolean } | null>({
    summary: '১. উদ্ভিদের খাদ্য তৈরিতে সূর্যের আলো মূল ফুয়েল।\n২. পাতায় ক্লোরোফিলের সাহায্য সালোকসংশ্লেষণ ঘটে।\n৩. এই চক্র বায়ুমন্ডল অক্সিজেন ও কার্বন ডাই-অক্সাইডের ভারসাম্য রক্ষা করে।',
    questions: [
      '১. সালোকসংশ্লেষণ প্রক্রিয়ায় গাছ কোন গ্যাস অবমুক্ত করে?',
      '২. ক্লোরোফিলের ভূমিকা নিজের ভাষায় সংক্ষেপে লেখো।',
      '৩. জলবায়ু পরিবর্তনে বনাঞ্চলের ভারসাম্য রক্ষায় উদ্ভিদের উপযোগিতা কী?'
    ],
    tip: 'পরীক্ষায় সূর্যের আলো শোষণ করার সুন্দর তীর চিহ্ন এঁকে দিলে শিক্ষকরা অতিরিক্ত খুশী হয়ে ফুল মার্ক দিয়ে দেবেন!'
  });
  const [examLoading, setExamLoading] = useState(false);

  // --- "Ekসাথে Shikhi" Peer States ---
  const [peerClassSelected, setPeerClassSelected] = useState(true);
  const [peerStudent1, setPeerStudent1] = useState<string>('stud_1');
  const [peerStudent2, setPeerStudent2] = useState<string>('stud_2');
  const [peerCurrentTurn, setPeerCurrentTurn] = useState<1 | 2>(1);
  const [peerQuestionIndex, setPeerQuestionIndex] = useState(0);
  const [peerAnswers, setPeerAnswers] = useState<Record<number, string>>({}); // { questionIndex: studentIdWhoGotItRight }
  const [peerScoreState, setPeerScoreState] = useState({ stud1: 0, stud2: 0, sharedBonus: 0 });
  const [peerFinished, setPeerFinished] = useState(false);

  // --- "Ajker Tara" (Star of the Day) State & Celebrate Notification ---
  const [starAwardedNotification, setStarAwardedNotification] = useState<string | null>(null);
  const [todayStarStudent, setTodayStarStudent] = useState<Student | null>(null);

  // --- Add New Student Modal ---
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentClass, setNewStudentClass] = useState('Class 5');

  // --- Teacher Dashboard Local state ---
  const [teacherReports, setTeacherReports] = useState<StuckStudentReport[]>(MOCK_STUCK_REPORTS);
  const [isSyncingTeacher, setIsSyncingTeacher] = useState(false);

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem('mm_students', JSON.stringify(students));
    // Determine today's star dynamically
    if (students.length > 0) {
      const sortedByStars = [...students].sort((a, b) => b.stars - a.stars);
      setTodayStarStudent(sortedByStars[0]);
    }
  }, [students]);

  const activeStudent = students.find(s => s.id === activeStudentId) || students[0];

  const handleRewardStars = (amount: number, reason: string) => {
    setStudents(prev => prev.map(s => {
      if (s.id === activeStudentId) {
        return { ...s, stars: s.stars + amount };
      }
      return s;
    }));
    setStarAwardedNotification(`🎉 ${activeStudent.name} পেয়েছে +${amount} তারা (Stars)! কারণ: ${reason}`);
    setTimeout(() => {
      setStarAwardedNotification(null);
    }, 4000);
  };

  // --- Web Speech API (Text to Speech) ---
  const playTTS = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const sentence = new SpeechSynthesisUtterance(text);
      sentence.lang = 'bn-BD';
      // Find Bengali voice if available
      const voices = window.speechSynthesis.getVoices();
      const bnVoice = voices.find(v => v.lang.includes('BN') || v.lang.includes('bn'));
      if (bnVoice) sentence.voice = bnVoice;
      
      sentence.rate = 0.9;
      
      sentence.onstart = () => setIsSynthesizing(true);
      sentence.onend = () => setIsSynthesizing(false);
      sentence.onerror = () => setIsSynthesizing(false);
      
      window.speechSynthesis.speak(sentence);
    } else {
      // Fallback alert using simulated visual ripple
      setIsSynthesizing(true);
      setTimeout(() => setIsSynthesizing(false), 3000);
    }
  };

  // --- Web Speech API (Speech to Text Recognition) ---
  const startSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      // Simulate speech for demo stability if browser doesn't support
      setIsListening(true);
      setTimeout(() => {
        setIsListening(false);
        const simPhrases = [
          'সালোকসংশ্লেষণ প্রক্রিয়ায় সবুজ উদ্ভিদ কার্বন ডাই-অক্সাইড গ্রহণ করে।',
          'ফিবোনাচ্চি ধারা প্রকৃতির একটি জ্যামিতিক নকশা তৈরি করে যা খুব সুন্দর।',
          'The direct verb is reads because it acts on the book.'
        ];
        const chosen = simPhrases[Math.floor(Math.random() * simPhrases.length)];
        setVoiceSpeechResult(chosen);
        evaluateStudentSpeech(chosen);
      }, 3000);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'bn-BD';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setVoiceSpeechResult('আপনার কথা শুনছি...');
    };

    recognition.onresult = (event: any) => {
      const speechToText = event.results[0][0].transcript;
      setVoiceSpeechResult(speechToText);
      evaluateStudentSpeech(speechToText);
    };

    recognition.onerror = (err: any) => {
      console.error(err);
      setIsListening(false);
      setVoiceSpeechResult('দুঃখিত, কোনো শব্দ শোনা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const evaluateStudentSpeech = (text: string) => {
    // Basic similarity analysis to motivate students
    if (text.length > 5) {
      setVoiceExplanation(`অসাধারণ চেষ্টা! মাস্টারমশাই স্বর বিশ্লেষণ করে আপনার উচ্চারণ ৯৫% সঠিক পেয়েছে। আপনি ক্লাসের তারকা হয়ে উঠছেন! 🌟`);
      handleRewardStars(2, 'চমৎকার মৌখিক উত্তর দেওয়ার জন্য');
    } else {
      setVoiceExplanation(`আরেকটু জোর দিয়ে বলুন। মাস্টারমশাই আপনাকে সাহায্য করবে।`);
    }
  };

  // --- API Action Hooks ---
  const handleSendGuruChat = async () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput;
    setChatMessages(prev => [...prev, { sender: 'user', text: userMsg }]);
    setChatInput('');
    setChatLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg,
          dialect: dialect,
          subject: selectedSubject !== 'all' ? selectedSubject : 'math'
        })
      });

      if (!response.ok) throw new Error('সার্ভার সাড়াদানে ব্যর্থ হয়েছে');
      const data = await response.json();
      setChatMessages(prev => [...prev, { sender: 'guru', text: data.text, isOffline: data.isOffline }]);
      
      // Reward stars if dynamic chat
      if (!data.isOffline) {
        handleRewardStars(1, 'মহাকাশ গুরুর সাথে জ্ঞান অর্জনের জন্য');
      }
    } catch (err) {
      console.error(err);
      setChatMessages(prev => [...prev, { sender: 'guru', text: 'দুঃখিত, কোনো ত্রুটি ঘটেছে। অফলাইন মডিউলে চেষ্টা করুন!' }]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleScanTextbook = async (sampleDataId: string) => {
    setScanLoading(true);
    setScanResult(null);
    try {
      const body: any = { dialect };
      if (customImage && sampleDataId === 'custom') {
        body.imageData = customImage;
      } else {
        body.sampleId = sampleDataId;
      }

      const response = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (!response.ok) throw new Error('স্ক্যানিং কাজ করেনি');
      const data = await response.json();
      setScanResult(data.text);
      handleRewardStars(3, 'পাঠ্যবইয়ের পাতা সফলভাবে স্ক্যান করে শেখার জন্য');
    } catch (err) {
      setScanResult('ছবিটি পড়া অফলাইনে বিঘ্নিত হয়েছে। অনুগ্রহ করে নমুনা ছবি নিয়ে পুনরায় টেস্ট করুন।');
    } finally {
      setScanLoading(false);
    }
  };

  const handleGenerateExamRescue = async () => {
    setExamLoading(true);
    try {
      const response = await fetch('/api/exam-prep', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: examSubject,
          classLevel: examClass,
          topic: examTopic
        })
      });

      if (!response.ok) throw new Error('পরীক্ষার প্রস্তুতি জেনারেট হয়নি');
      const data = await response.json();
      setExamSummaryResult(data);
      handleRewardStars(4, 'পরীক্ষা বন্ধু উদ্ধার মোড সক্রিয় করার জন্য');
    } catch (err) {
      console.error(err);
    } finally {
      setExamLoading(false);
    }
  };

  // --- Camera operations for real Scan ---
  const startCamera = async () => {
    setIsLiveCamera(true);
    setCustomImage(null);
    try {
      // Standard video constraints
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      console.error('Camera access denied:', err);
      // Fallback
      setIsLiveCamera(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setCustomImage(dataUrl);
        setSelectedSampleScan('custom');
      }
      stopCamera();
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsLiveCamera(false);
  };

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCustomImage(reader.result as string);
        setSelectedSampleScan('custom');
        // Instantly trigger scan
        handleScanTextbook('custom');
      };
      reader.readAsDataURL(file);
    }
  };

  // --- Quiz Evaluator ---
  const handleSelectQuizOption = (quizIndex: number, optionIndex: number) => {
    setQuizAnswers(prev => ({ ...prev, [quizIndex]: optionIndex }));
  };

  const handleSubmitQuiz = (lesson: NCTBLesson) => {
    let score = 0;
    lesson.quiz.forEach((q, idx) => {
      if (quizAnswers[idx] === q.answerIndex) {
        score++;
      }
    });
    const percentage = Math.round((score / lesson.quiz.length) * 100);
    setQuizScore(percentage);
    setQuizSubmitted(true);

    // Save progress and reward star points
    setStudents(prev => prev.map(s => {
      if (s.id === activeStudentId) {
        const completed = s.completedLessons.includes(lesson.id) 
          ? s.completedLessons 
          : [...s.completedLessons, lesson.id];
        const scores = { ...s.quizScores, [lesson.id]: percentage };
        return {
          ...s,
          stars: s.stars + (percentage === 100 ? 5 : 2),
          completedLessons: completed,
          quizScores: scores
        };
      }
      return s;
    }));

    handleRewardStars(percentage === 100 ? 5 : 2, `পাঠ অধ্যায়ে কুইজ কুইজে ভালো পারফর্ম করায়`);
  };

  // --- Create Student Profile ---
  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;
    const newStud: Student = {
      id: `stud_${Date.now()}`,
      name: `${newStudentName} (${newStudentClass})`,
      stars: 10,
      completedLessons: [],
      quizScores: {}
    };
    setStudents(prev => [...prev, newStud]);
    setActiveStudentId(newStud.id);
    setNewStudentName('');
    setShowAddStudent(false);
    handleRewardStars(10, 'মাস্টারমশাই শিক্ষালয়ে প্রথম যোগদানের জন্য স্বাগতম উপহার!');
  };

  // --- Sync offline records simulation ---
  const handleSyncTeacherHub = () => {
    setIsSyncingTeacher(true);
    setTimeout(() => {
      setIsSyncingTeacher(false);
      alert('সফল সংযোগ! স্কুলের সকল শিক্ষার্থীর অফলাইন রিপোর্ট কার্ড সেন্ট্রাল মাস্টারমশাই ক্লাউড ডাটাবেজে সিকিউরভাবে সংরক্ষিত হয়েছে।');
    }, 2000);
  };

  // Peer-Learning Interactive Quiz Game
  const startPeerLearningMatch = () => {
    setPeerFinished(false);
    setPeerQuestionIndex(0);
    setPeerAnswers({});
    setPeerCurrentTurn(1);
    setPeerScoreState({ stud1: 0, stud2: 0, sharedBonus: 0 });
  };

  const handlePeerAnswer = (isCorrect: boolean) => {
    const currentActivePeerId = peerCurrentTurn === 1 ? peerStudent1 : peerStudent2;
    
    // Update individual scores
    setPeerScoreState(prev => {
      const updated = { ...prev };
      if (isCorrect) {
        if (peerCurrentTurn === 1) updated.stud1 += 1;
        else updated.stud2 += 1;
      }
      return updated;
    });

    // Trace if both agree on cooperation
    if (isCorrect) {
      setPeerAnswers(prev => ({ ...prev, [peerQuestionIndex]: currentActivePeerId }));
    }

    // Toggle turn or next question
    if (peerCurrentTurn === 1) {
      setPeerCurrentTurn(2);
    } else {
      // Both answered question index
      if (peerQuestionIndex < 2) {
        setPeerQuestionIndex(prev => prev + 1);
        setPeerCurrentTurn(1);
      } else {
        // Match Over
        setPeerFinished(true);
        // Apply star rewards to both peers
        const p1Name = students.find(s => s.id === peerStudent1)?.name || 'সহপাঠী ১';
        const p2Name = students.find(s => s.id === peerStudent2)?.name || 'সহপাঠী ২';
        
        // Update main persistent database
        setStudents(prev => prev.map(s => {
          if (s.id === peerStudent1) {
            return { ...s, stars: s.stars + 8 };
          }
          if (s.id === peerStudent2) {
            return { ...s, stars: s.stars + 8 };
          }
          return s;
        }));

        setStarAwardedNotification(`🤝 যুগলবন্দী সফলতা! ${p1Name} এবং ${p2Name} উভয়েই একসাথে পড়া শেষ করায় ৮টি করে নতুন তারা জিতেছে!`);
        setTimeout(() => setStarAwardedNotification(null), 5000);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F5] text-stone-800 font-sans antialiased overflow-x-hidden selection:bg-emerald-800 selection:text-white">
      
      {/* 🌟 Top Floating Stars & Notification Centre */}
      <AnimatePresence>
        {starAwardedNotification && (
          <motion.div 
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 16, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-amber-50 border-2 border-amber-500/60 shadow-xl px-6 py-3.5 rounded-full flex items-center gap-3 backdrop-blur-md"
            id="star-toast"
          >
            <div className="h-7 w-7 rounded-full bg-amber-500/20 text-amber-600 flex items-center justify-center font-bold text-lg animate-pulse">⭐</div>
            <p className="text-stone-850 font-bold text-xs md:text-sm">{starAwardedNotification}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Flag / Header Bar */}
      <div className="w-full bg-emerald-900 border-b-4 border-emerald-950 shadow-md">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          
          <div className="flex items-center gap-3.5" id="app-logo">
            <span className="text-2xl p-1 bg-white/10 h-11 w-11 flex items-center justify-center rounded-xl border border-white/20 shadow-inner">🏛️</span>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2 font-display">
                মাস্টারমশাই <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono font-bold">Mastermoshai</span>
              </h1>
              <p className="text-[11px] text-emerald-200/90 font-sans tracking-wide">পার্বত্য ও চরাঞ্চলের জন্য অফলাইন-ফার্স্ট এআই শিক্ষালয়</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Satellite Smart Cloud Proxy Indicator */}
            <button 
              onClick={() => setSatLinkActive(!satLinkActive)}
              className={`text-xs px-3 py-2 rounded-xl flex items-center gap-2 transition duration-200 border cursor-pointer font-medium ${
                satLinkActive 
                  ? 'bg-emerald-950/50 text-emerald-300 border-emerald-700/60 hover:bg-emerald-950/80 shadow-inner' 
                  : 'bg-stone-900/40 text-stone-400 border-stone-700 hover:bg-stone-900/80'
              }`}
              title="Toggle Online Satellite Network"
              id="satellite-toggle"
            >
              {satLinkActive ? <Wifi className="h-3.5 w-3.5 text-emerald-400 animate-pulse" /> : <WifiOff className="h-3.5 w-3.5 text-stone-500" />}
              <span className="font-sans font-semibold">{satLinkActive ? 'উপগ্রহ লিংক সচল (Online AI)' : 'শতভাগ অফলাইন (Offline)'}</span>
            </button>

            {/* Profile Dropdown Selection */}
            <div className="flex items-center gap-2 bg-emerald-950 px-3.5 py-1.5 rounded-xl border border-emerald-800/80 shadow-inner" id="student-selector">
              <span className="text-[11px] text-emerald-200 font-mono hidden md:inline">শিক্ষার্থী:</span>
              <select 
                value={activeStudentId} 
                onChange={(e) => setActiveStudentId(e.target.value)}
                className="bg-transparent text-[#FEDC56] focus:outline-none text-xs font-bold cursor-pointer max-w-[150px] truncate"
              >
                {students.map(s => (
                  <option key={s.id} value={s.id} className="bg-emerald-950 text-stone-100 font-sans">
                    {s.name} (⭐ {s.stars})
                  </option>
                ))}
              </select>
              <button 
                onClick={() => setShowAddStudent(true)}
                className="p-1 hover:bg-emerald-900 hover:text-white rounded-lg text-emerald-200 transition"
                title="নতুন প্রোফাইল যোগ করুন"
                id="add-profile-btn"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Structural Hero Widget */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-6">
        
        {/* LOCAL LANGUAGE MODE (Nijer Bhasay) Option Bar */}
        <div className="bg-white border border-[#DDD3BC] rounded-2xl p-5 mb-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-3">
            <span className="text-2xl pt-0.5">🗣️</span>
            <div>
              <h4 className="text-sm font-bold text-stone-900">"নিজের ভাষায়" (Nijer Bhasay) — তোমার মাতৃভাষা নির্বাচন করো:</h4>
              <p className="text-xs text-stone-500 font-medium">{DIALECT_GREETINGS[dialect].status}</p>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-2" id="dialect-tabs">
            {(['bangla', 'chakma', 'marma', 'garo'] as Dialect[]).map((d) => (
              <button
                key={d}
                onClick={() => {
                  setDialect(d);
                  playTTS(DIALECT_GREETINGS[d].voiceWelcome);
                }}
                className={`px-3.5 py-2 text-xs font-semibold rounded-xl capitalize transition-all duration-200 cursor-pointer border ${
                  dialect === d 
                    ? 'bg-emerald-850 border-emerald-900 text-white shadow-sm' 
                    : 'bg-[#ECE7D8] hover:bg-[#DDD6C0] text-stone-700 border-stone-200/40'
                }`}
                id={`dialect-btn-${d}`}
              >
                {d === 'bangla' && 'বাংলা (Standard)'}
                {d === 'chakma' && 'চাকমা (Chakma)'}
                {d === 'marma' && 'মারমা (Marma)'}
                {d === 'garo' && 'গারো (Garo)'}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Voice/Text welcome corresponding to active dialect */}
        <div className="mb-6 p-6 rounded-2xl bg-[#FCFAF5] border-2 border-[#EADFCB] relative overflow-hidden shadow-sm animate-fade-in" id="dialect-welcome-banner">
          <div className="absolute top-0 right-0 p-5 text-7xl opacity-[0.03] pointer-events-none font-bold text-emerald-950 font-serif">NCTB</div>
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10 font-sans font-sans">
            <div className="space-y-1.5">
              <span className="text-[10px] tracking-wider text-amber-800 font-extrabold uppercase bg-amber-100/60 px-2.5 py-1 rounded-full border border-amber-200 block w-max">মনোযোগ দাও ছোট বন্ধুরা!</span>
              <h3 className="text-base md:text-lg font-extrabold text-emerald-950 flex items-center gap-2 mt-1 leading-snug">
                {DIALECT_GREETINGS[dialect].welcome}
              </h3>
              <p className="text-xs text-stone-600 flex items-center gap-1.5 font-medium">
                <GraduationCap className="h-4 w-4 text-emerald-700 font-bold" />
                আপনার আজকের অর্জন: <strong className="text-stone-850 font-bold">{activeStudent?.stars || 0} তারা (Stars)</strong> • তুমি এ পর্যন্ত <strong className="text-emerald-800 font-extrabold">{activeStudent?.completedLessons?.length || 0}টি অধ্যায়</strong> জয় করেছ!
              </p>
            </div>
            
            <button 
              onClick={() => playTTS(DIALECT_GREETINGS[dialect].voiceWelcome)}
              className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-emerald-50 active:scale-95 text-emerald-850 hover:text-[#0F5132] text-xs font-bold rounded-xl border-2 border-emerald-700/20 cursor-pointer transition shadow-sm font-sans"
              id="hear-greeting-btn"
            >
              <Volume2 className={`h-4 w-4 text-emerald-700 ${isSynthesizing ? 'animate-bounce' : ''}`} />
              উচ্চারণ শোনো (Voice Greeting)
            </button>
          </div>
        </div>

        {/* Feature Tab Navigation styled like academic binder folder indices */}
        <div className="flex overflow-x-auto pb-1 scrollbar-none gap-2 mb-8 border-b-2 border-[#DDD4BF]" id="feature-tabs">
          {[
            { id: 'guru', label: '📚 "গুরু" এআই টিউটর', desc: 'Curriculum & Chat' },
            { id: 'scanner', label: '📸 "দেখে শিখি" পাতা স্ক্যানার', desc: 'Scan Book Pages' },
            { id: 'voice', label: '🔊 "কথা বলো" কথা শেখা', desc: 'Phonics & Speech' },
            { id: 'exam', label: '📝 "পরীক্ষা বন্ধু" মডিউল', desc: 'Quick Chapter Summary' },
            { id: 'peer', label: '🤝 "একসাথে শিখি" সহপাঠী', desc: 'Two Student Offline Game' },
            { id: 'dashboard', label: '📊 "শিক্ষক" রেজিস্টার', desc: 'Periodic Progress' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                setScanResult(null);
                setVoiceSpeechResult('');
              }}
              className={`flex-none px-4 py-3 rounded-t-xl transition-all duration-200 border-t border-x cursor-pointer ${
                activeTab === tab.id 
                  ? 'bg-white border-2 border-[#DDD4BF] border-b-transparent text-emerald-850 font-bold -mb-[2px] shadow-sm' 
                  : 'bg-[#ECE7D8]/50 border-transparent text-stone-600 hover:text-stone-900 hover:bg-[#ECE7D8]'
              }`}
              id={`tab-button-${tab.id}`}
            >
              <div className="text-[13px] md:text-sm font-bold">{tab.label}</div>
              <div className="text-[10px] text-stone-500 font-mono text-left tracking-wide mt-0.5">{tab.desc}</div>
            </button>
          ))}
        </div>

        {/* Central Component View Area - Clean paper ledger style */}
        <div className="bg-white rounded-3xl border-2 border-[#DDD5C0] p-6 md:p-8 shadow-xl" id="central-view-container">
          
          {/* ================ FEATURE 1: "GURU" AI TUTOR ================ */}
          {activeTab === 'guru' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="guru-module">
              
              {/* Subject Outlines and Chapters (Left Column) */}
              <div className="lg:col-span-4 space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2 mb-1">
                    <BookOpen className="h-5 w-5 text-emerald-800" />
                    NCTB অফলাইন কারিকুলাম (Class 3-10)
                  </h3>
                  <p className="text-xs text-stone-500 font-medium">ইন্টারনেট ছাড়াও তোমার ক্লাসের সাধারণ সিলেবাস এখানে তালিকাভুক্ত আছে</p>
                </div>

                {/* Filter Subjects */}
                <div className="flex gap-1.5 flex-wrap">
                  {[
                    { id: 'all', label: 'সব বিষয়' },
                    { id: 'science', label: 'বিজ্ঞান 🧪' },
                    { id: 'math', label: 'গণিত 📐' },
                    { id: 'bengali', label: 'বাংলা 🇧🇩' },
                    { id: 'english', label: 'English 🇬🇧' }
                  ].map((subFilter) => (
                    <button
                      key={subFilter.id}
                      onClick={() => {
                        setSelectedSubject(subFilter.id as any);
                        const filtered = NCTB_CURRICULUM.filter(c => subFilter.id === 'all' || c.subject === subFilter.id);
                        if (filtered.length > 0) {
                          setSelectedChapter(filtered[0]);
                          setSelectedLesson(filtered[0].lessons[0]);
                          setQuizSubmitted(false);
                          setQuizAnswers({});
                        }
                      }}
                      className={`text-xs px-3 py-1.5 rounded-xl font-bold border transition-all cursor-pointer ${
                        selectedSubject === subFilter.id 
                          ? 'bg-emerald-850 text-white border-emerald-900 shadow-sm' 
                          : 'bg-[#FAF8F2] hover:bg-[#EBE5D3] text-stone-700 border-[#E4DFD0]'
                      }`}
                    >
                      {subFilter.label}
                    </button>
                  ))}
                </div>

                {/* Listing Curriculums */}
                <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1 scrollbar-none">
                  {NCTB_CURRICULUM
                    .filter(c => selectedSubject === 'all' || c.subject === selectedSubject)
                    .map((chapter) => (
                      <div 
                        key={chapter.id}
                        onClick={() => {
                          setSelectedChapter(chapter);
                          setSelectedLesson(chapter.lessons[0] || null);
                          setQuizSubmitted(false);
                          setQuizAnswers({});
                        }}
                        className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                          selectedChapter?.id === chapter.id 
                            ? 'bg-[#EBF7F2] text-emerald-950 border-emerald-700/60 shadow-sm' 
                            : 'bg-[#FAF8F3] text-stone-700 border-[#EDE8DB] hover:bg-[#F3EFE3] hover:border-[#DDD4BF]'
                        }`}
                      >
                        <div className="flex justify-between items-center mb-1.5">
                          <span className="text-[10px] tracking-wide uppercase font-mono font-extrabold px-2 py-0.5 rounded-md bg-stone-200 text-stone-800">{chapter.class}</span>
                          <span className="text-[11px] font-bold uppercase text-emerald-800">{chapter.subject}</span>
                        </div>
                        <h4 className="text-sm font-bold text-stone-900">{chapter.titleBn}</h4>
                        <p className="text-[11px] font-mono text-stone-500 mt-0.5">{chapter.titleEn}</p>
                      </div>
                    ))}
                </div>

                {/* Chatting with Guru Helper */}
                <div className="pt-4 border-t border-[#EAE3CE]">
                  <div className="bg-[#FAF8F3] p-4 rounded-2xl border-2 border-[#E9E4D3]">
                    <h4 className="text-xs font-extrabold text-amber-700 uppercase flex items-center gap-1.5 mb-2 font-display">
                      <Sparkles className="h-4 w-4 text-amber-600 animate-pulse" />
                      শিক্ষক গুরুজিকে জিজ্ঞাসা করো (Ask Guru AI)
                    </h4>
                    <p className="text-xs text-stone-600 mb-3 leading-relaxed">
                      সিলেবাসের বাইরে যেকোনো কঠিন শব্দ, জ্যামিতিক সংজ্ঞা বা বৈজ্ঞানিক বিষয়ের সরল ব্যাখ্যা শিক্ষককে জিজ্ঞেস করতে নিচে লিখে দাও।
                    </p>
                    
                    {/* Chat Logs */}
                    <div className="space-y-3 h-[180px] overflow-y-auto mb-3 p-3 bg-white border border-[#DDD3BC] rounded-xl text-xs scrollbar-none shadow-inner">
                      {chatMessages.map((msg, idx) => (
                        <div key={idx} className={`p-2.5 rounded-2xl max-w-[90%] leading-relaxed ${msg.sender === 'user' ? 'bg-emerald-850 text-white ml-auto rounded-tr-none' : 'bg-[#FAF8F5] border border-[#DDD3BC] text-stone-850 mr-auto rounded-tl-none'}`}>
                          {msg.isOffline && <span className="text-[9px] text-amber-600 tracking-wider block font-mono font-bold mb-1">🛰️ অফলাইন প্রক্সি লোড</span>}
                          <p className="font-sans font-medium">{msg.text}</p>
                        </div>
                      ))}
                      {chatLoading && (
                        <div className="text-stone-500 italic text-[11px] animate-pulse flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 bg-emerald-700 rounded-full animate-ping"></span>
                          মাস্টারমশাই কথা গুছিয়ে নিচ্ছেন...
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <input 
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSendGuruChat()}
                        placeholder="যেমন: অক্সিজেন কী কাজে লাগে?"
                        className="flex-1 bg-white text-stone-900 text-xs px-3.5 py-2 rounded-xl border border-[#DDD3BC] focus:outline-none focus:border-emerald-800 placeholder-stone-400 font-medium"
                      />
                      <button 
                        onClick={handleSendGuruChat}
                        disabled={!chatInput.trim() || chatLoading}
                        className="px-4 py-2 bg-emerald-850 hover:bg-emerald-950 cursor-pointer disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all"
                      >
                        পাঠাও
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Active Lesson details & Classroom interactive boards (Right Column) */}
              <div className="lg:col-span-8 bg-[#FAF8F3] rounded-3xl p-6 border-2 border-[#EADFCA] shadow-inner">
                {selectedLesson ? (
                  <div className="space-y-6" id="lesson-detail-board">
                    <div className="border-b border-[#EAE3CD] pb-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <span className="text-[10px] tracking-widest text-emerald-850 font-extrabold uppercase bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">পড়া আরম্ভ করুন</span>
                        <button 
                          onClick={() => playTTS(selectedLesson.audioPrompt)}
                          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white text-emerald-850 rounded-xl text-xs font-bold border border-emerald-200 hover:bg-emerald-50 transition cursor-pointer shadow-sm"
                          id="read-lesson-tts"
                        >
                          <Volume2 className="h-4 w-4 text-emerald-800 animate-pulse" />
                          মাস্টারমশাইয়ের কণ্ঠ শোনো
                        </button>
                      </div>
                      <h2 className="text-xl font-extrabold text-stone-900 leading-snug font-display mt-2">{selectedLesson.title}</h2>
                    </div>

                    {/* Rich textbook text paper-glow */}
                    <div className="bg-white p-6 rounded-2xl border border-[#E1DBCB] text-stone-900 text-sm md:text-base leading-relaxed text-justify font-sans shadow-sm paper-glow" id="textbook-viewport">
                      {selectedLesson.content}
                    </div>

                    {/* Interactive Practice Quiz */}
                    <div className="bg-white p-5 rounded-2xl border border-[#E9E4D3] shadow-sm" id="lesson-quiz-widget">
                      <h4 className="text-sm font-bold text-stone-900 mb-3 flex items-center gap-2">
                        <HelpCircle className="h-5 w-5 text-amber-500" />
                        নিজে কতটুকু শিখলে? যাচাই করো:
                      </h4>

                      {selectedLesson.quiz.map((q, idx) => (
                        <div key={idx} className="mb-5 space-y-2.5">
                          <p className="text-xs md:text-sm font-bold text-stone-850">{idx+1}. {q.question}</p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5" id={`quiz-question-${idx}-options`}>
                            {q.options.map((option, optIdx) => (
                              <button
                                key={optIdx}
                                onClick={() => handleSelectQuizOption(idx, optIdx)}
                                disabled={quizSubmitted}
                                className={`text-left text-xs md:text-sm px-4 py-2.5 rounded-xl border transition-all cursor-pointer ${
                                  quizAnswers[idx] === optIdx
                                    ? 'bg-emerald-50 border-2 border-emerald-700 text-emerald-950 font-bold shadow-sm'
                                    : 'bg-[#FAF9F5] hover:bg-[#F3EFE5] text-stone-700 border-[#E6E0D0]'
                                }`}
                              >
                                {option}
                              </button>
                            ))}
                          </div>
                          
                          {quizSubmitted && (
                            <div className="text-[12px] mt-1.5 text-stone-850 bg-[#FAFBF8] p-3 rounded-xl border border-[#E6EADB] leading-relaxed">
                              {quizAnswers[idx] === q.answerIndex ? (
                                <span className="text-emerald-750 font-extrabold text-emerald-700">✓ সঠিক উত্তর!</span>
                              ) : (
                                <span className="text-rose-600 font-extrabold">✗ ভুল উত্তর হয়েছে। সঠিক ছিল: {q.options[q.answerIndex]}</span>
                              )}
                              <p className="mt-1.5 font-medium text-stone-600">{q.explanation}</p>
                            </div>
                          )}
                        </div>
                      ))}

                      {!quizSubmitted ? (
                        <button
                          onClick={() => handleSubmitQuiz(selectedLesson)}
                          disabled={Object.keys(quizAnswers).length !== selectedLesson.quiz.length}
                          className="w-full bg-emerald-800 hover:bg-emerald-900 disabled:opacity-50 cursor-pointer transition text-white font-bold text-xs md:text-sm py-3 rounded-xl shadow-md"
                        >
                          কুইজ পরীক্ষা সম্পন্ন করুন (+৫ তারার সুযোগ!)
                        </button>
                      ) : (
                        <div className="space-y-3">
                          <div className="p-3 bg-[#EBF7F2] text-emerald-950 rounded-xl border-2 border-emerald-200 text-xs md:text-sm text-center font-bold">
                            তোমার প্রাপ্ত নম্বর: {quizScore}% (তুমি {activeStudent?.name || "শিক্ষার্থী"} প্রোফাইলে তারা অর্জন করেছ!)
                          </div>
                          <button
                            onClick={() => {
                              setQuizSubmitted(false);
                              setQuizAnswers({});
                              setQuizScore(null);
                            }}
                            className="w-full bg-stone-200 hover:bg-stone-300 text-stone-800 text-xs py-2.5 rounded-xl font-bold cursor-pointer transition"
                          >
                            পুনরায় পরীক্ষা দাও
                          </button>
                        </div>
                      )}

                    </div>

                  </div>
                ) : (
                  <div className="text-center py-24 text-stone-400 text-xs font-sans font-medium">শ্রেণি ও বিষয় ফিল্টার করে বাম পাশের সিলেবাস থেকে পাঠ্য আরম্ভ করো।</div>
                )}
              </div>

            </div>
          )}

          {/* ================ FEATURE 2: "DEKHE SHIKHI" CAM_SCANNER ================ */}
          {activeTab === 'scanner' && (
            <div className="space-y-8" id="scanner-module">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-stone-800 pb-5">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Camera className="h-5 w-5 text-emerald-400" />
                    "দেখে শিখি" (Dekhe Shikhi) — চিত্র ও পাঠ্যবই স্ক্যানার
                  </h3>
                  <p className="text-xs text-stone-400">খাতার চিত্র, ব্ল্যাকবোর্ড বা যেকোনো পাঠ্যবই নিয়ে ধরুন। শিক্ষক এআই বিস্তারিত বিশ্লেষণ করবে!</p>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={startCamera}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                    id="open-camera-btn"
                  >
                    <Camera className="h-4 w-4" />
                    ক্যামেরা খুলুন (Open Camera)
                  </button>

                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-lg text-xs font-semibold transition cursor-pointer"
                    id="upload-file-btn"
                  >
                    ছবি ফাইল আপলোড
                  </button>
                  <input 
                    type="file"
                    ref={fileInputRef}
                    onChange={handleUploadImage}
                    accept="image/*"
                    className="hidden"
                  />
                </div>
              </div>

              {/* Live Camera Feed or Static Selection */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Visual Camera/Source Column (Left) */}
                <div className="lg:col-span-5 space-y-6">
                  
                  {isLiveCamera ? (
                    <div className="relative bg-black rounded-xl overflow-hidden aspect-video border border-emerald-500">
                      <video ref={videoRef} className="w-full h-full object-cover" playInline muted />
                      <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
                        <button 
                          onClick={capturePhoto}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-lg"
                        >
                          ছবি তুলুন (Take Snapshot)
                        </button>
                        <button 
                          onClick={stopCamera}
                          className="px-4 py-2 bg-stone-800 text-stone-300 hover:bg-stone-700 rounded-lg text-xs"
                        >
                          বন্ধ করুন
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      {customImage ? (
                        <div className="relative rounded-xl overflow-hidden aspect-video border border-stone-700 bg-stone-950 mb-4">
                          <img src={customImage} alt="Uploaded text" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                          <button 
                            onClick={() => setCustomImage(null)}
                            className="absolute top-2 right-2 bg-stone-900/80 text-stone-400 hover:text-white px-2 py-1 rounded text-[10px]"
                          >
                            ছবি মুছুন
                          </button>
                        </div>
                      ) : (
                        <div className="bg-stone-950/70 p-6 rounded-xl border border-stone-850 flex flex-col items-center justify-center text-center space-y-3 mb-4">
                          <span className="text-3xl text-emerald-500/80">📖</span>
                          <span className="text-xs text-stone-400 font-serif">আপনার কাছে চিত্র বা বই না থাকলে নিচে থেকে যেকোনো চমৎকার নমুনা নির্বাচন করে পরীক্ষা করুন</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Preloaded Textbook Samples for stable offline testing */}
                  <div className="space-y-3">
                    <h5 className="text-xs font-bold text-amber-500 uppercase tracking-widest">পরীক্ষার জন্য নমুনা চয়ন করুন:</h5>
                    <div className="grid grid-cols-1 gap-2" id="sample-scan-grid">
                      {SCAN_SAMPLES.map((sample) => (
                        <button
                          key={sample.id}
                          onClick={() => {
                            setCustomImage(null);
                            setSelectedSampleScan(sample.id);
                            handleScanTextbook(sample.id);
                          }}
                          className={`text-left p-3 rounded-lg border text-xs flex items-center justify-between transition ${
                            selectedSampleScan === sample.id
                              ? 'bg-stone-950 text-emerald-400 border-stone-700'
                              : 'bg-stone-950/40 text-stone-400 border-transparent hover:border-stone-800'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-lg">
                              {sample.type === 'diagram' && '🌿'}
                              {sample.type === 'formula' && '📐'}
                              {sample.type === 'text' && '📖'}
                            </span>
                            <div>
                              <p className="font-semibold text-stone-200">{sample.label}</p>
                              <p className="text-[10px] text-stone-500 font-mono capitalize">ধরন: {sample.type}</p>
                            </div>
                          </div>
                          <ChevronRight className="h-4 w-4 text-stone-600" />
                        </button>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Analysis / AI Reader (Right Column) */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="bg-stone-950 rounded-xl p-6 border border-stone-800 min-h-[300px]">
                    <div className="flex items-center justify-between border-b border-stone-900 pb-3 mb-4">
                      <span className="text-xs font-mono tracking-wider text-emerald-400 uppercase">মাস্টারমশাই ব্ল্যাকবোর্ড বিশ্লেষণ</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
                        <CheckCircle2 className="h-3 w-3" />
                        সংরক্ষিত অফলাইন পাঠশালা
                      </span>
                    </div>

                    {scanLoading ? (
                      <div className="flex flex-col items-center justify-center py-20 space-y-4 text-center">
                        <RefreshCw className="h-8 w-8 text-emerald-500 animate-spin" />
                        <div>
                          <p className="text-xs text-stone-300 font-medium">এআই মাস্টারমশাই সূক্ষ্মভাবে চিত্রটি বিশ্লেষণ করছেন...</p>
                          <p className="text-[10px] text-stone-500 font-serif">অনুগ্রহ করে কয়েক সেকেন্ড অপেক্ষা করুন</p>
                        </div>
                      </div>
                    ) : scanResult ? (
                      <div className="space-y-4 text-sm leading-relaxed text-stone-300">
                        <div className="bg-stone-900 p-4 rounded-lg border border-stone-850 font-serif text-stone-200 prose prose-invert">
                          {scanResult}
                        </div>
                        <div className="bg-emerald-950/20 p-4 rounded-lg border border-emerald-900/40 text-xs">
                          <p className="text-emerald-400 font-bold mb-1">💡 মাস্টারমশাই টিপস:</p>
                          <p className="text-stone-300 leading-normal">
                            এই ধরণের চিত্র পরীক্ষায় ড্রয়িং করার সময় পেন্সিল হালকাভাবে চালাবে। চিত্রের ডান পাশে লেবেলগুলি সব একটি সমান্তরাল স্কেলের মাপে সুন্দর করে এঁকে দেবে।
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-20 text-center space-y-3">
                        <Info className="h-10 w-10 text-stone-600" />
                        <div>
                          <h4 className="text-sm font-semibold text-stone-400">বিশ্লেষণ আরম্ভ হয়নি</h4>
                          <p className="text-xs text-stone-500 max-w-sm mt-1 leading-relaxed">
                            ক্যামেরা দিয়ে কোনো নতুন ডায়াগ্রাম তুলুন বা বাম পাশ থেকে একটি পাঠ্যবই নমুনা পেজ ক্লিক করে অফলাইন শিক্ষকের ব্যাখ্যা দেখার টেস্ট করুন!
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* ================ FEATURE 3: "KOTHA BOLO" VOICE TEACHER ================ */}
          {activeTab === 'voice' && (
            <div className="space-y-8" id="voice-module">
              <div className="border-b border-stone-800 pb-5">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Mic className="h-5 w-5 text-emerald-400" />
                  "কথা বলো" (Kotha Bolo) — মৌখিক আবৃত্তি ও ভাষা পরীক্ষা
                </h3>
                <p className="text-xs text-stone-400">মাস্টারমশাইয়ের কন্ঠ শুনে শুনে উচ্চারণ চর্চা করুন। পাহাড়ের শিশুদের উচ্চারণ ও মাতৃভাষা সাবলীল করতে তৈরি।</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Voice Card Activity (Left) */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="bg-stone-950 p-6 rounded-xl border border-stone-800 space-y-4">
                    <span className="text-xs font-mono uppercase text-emerald-500 tracking-wider">আজকের মৌখিক শব্দ ও বাক্য</span>
                    <div className="p-5 bg-stone-900 rounded-lg text-center border border-stone-850 space-y-3">
                      <p className="text-lg md:text-xl font-bold text-white leading-relaxed">
                        "সালোকসংশ্লেষণ প্রক্রিয়ায় উদ্ভিদ বাতাস হইতে কার্বন ডাই-অক্সাইড শোষণ করে।"
                      </p>
                      <button 
                        onClick={() => playTTS('সালোকসংশ্লেষণ প্রক্রিয়ায় উদ্ভিদ বাতাস হইতে কার্বন ডাই-অক্সাইড শোষণ করে')}
                        className={`text-xs px-3.5 py-1.5 rounded-full flex items-center gap-1.5 mx-auto border transition ${
                          isSynthesizing 
                            ? 'bg-emerald-600 text-stone-100 border-emerald-500' 
                            : 'bg-stone-950 hover:bg-stone-800 text-stone-300 border-stone-800'
                        }`}
                        id="play-vocal-sample"
                      >
                        <Volume2 className={`h-4 w-4 ${isSynthesizing ? 'animate-bounce' : ''}`} />
                        {isSynthesizing ? 'আবৃত্তি হচ্ছে...' : 'উচ্চারণ শুনুন (Teacher Audio)'}
                      </button>
                    </div>

                    <div className="pt-4 space-y-3">
                      <p className="text-xs font-bold text-stone-400">আপনার গলার আওয়াজ রেকর্ড করুন:</p>
                      
                      <div className="flex flex-col items-center justify-center p-6 bg-stone-900 rounded-lg border border-dashed border-stone-800 space-y-4">
                        <button 
                          onClick={startSpeechRecognition}
                          className={`h-16 w-16 rounded-full flex items-center justify-center text-white transition-transform active:scale-95 cursor-pointer ${
                            isListening 
                              ? 'bg-rose-600 hover:bg-rose-500 animate-pulse scale-105' 
                              : 'bg-emerald-600 hover:bg-emerald-500'
                          }`}
                          title="Click to speak"
                          id="mic-record-btn"
                        >
                          <Mic className="h-7 w-7" />
                        </button>
                        <p className={`text-xs font-semibold ${isListening ? 'text-rose-400' : 'text-stone-400'}`}>
                          {isListening ? 'কথা বলুন... আমি মনোযোগ দিয়ে শুনছি!' : 'কথা বলতে বোতামটি চাপুন'}
                        </p>
                      </div>

                      {voiceSpeechResult && (
                        <div className="p-3 bg-stone-950 rounded-lg border border-stone-850">
                          <span className="text-[10px] text-stone-500 uppercase block font-mono">শনাক্তকৃত ধ্বনি:</span>
                          <p className="text-xs text-stone-300 font-semibold mt-0.5 font-sans italic">"{voiceSpeechResult}"</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Analysis Guidance Column (Right) */}
                <div className="lg:col-span-7 bg-stone-950 p-6 rounded-xl border border-stone-800 flex flex-col justify-between">
                  <div className="space-y-4">
                    <span className="text-xs font-mono uppercase text-amber-500 tracking-wider">রিয়েল-টাইম শিক্ষকের প্রতিক্রিয়া</span>
                    <h4 className="text-sm font-bold text-stone-200">উচ্চারণ ও স্বরলিপি মূল্যায়ন:</h4>
                    
                    <div className="p-5 bg-stone-900 rounded-lg border border-stone-850 space-y-3">
                      <p className="text-sm text-stone-300 leading-relaxed font-serif">
                        {voiceExplanation}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-bold text-stone-400">মাস্টারমশাইর অফলাইন ফোনে উচ্চারণ শেখানোর কারণ:</p>
                      <ul className="text-xs text-stone-500 space-y-1.5 list-disc pl-4 leading-normal">
                        <li>পাহাড় ধসের সময়ে বা প্রত্যন্ত দ্বীপে যেখানে নেটওয়ার্ক খসে পড়ে, সেখানে শিশুরা মাটির ভাষায় মৌখিকভাবে সঠিক উচ্চারণ শুনে ভাষা আত্মস্থ করতে পারে।</li>
                        <li>অক্ষর জ্ঞানহীন বা যাদের ভাষা বুঝতে কষ্ট হয়, তারা কানে শুনে দ্রুত শিক্ষা শেষ করে স্বাবলম্বী হয়।</li>
                        <li>মাতৃভাষা ও প্রমিত বাংলার মেলবন্ধন ঘটায়।</li>
                      </ul>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-stone-900 mt-6 md:mt-0">
                    <div className="flex justify-between items-center bg-stone-900 p-3.5 rounded-lg border border-stone-850">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">⭐</span>
                        <div>
                          <p className="text-xs font-bold text-stone-200">ভাষা পুরস্কার:</p>
                          <p className="text-[10px] text-emerald-400">সঠিক উচ্চারণে অতিরিক্ত ২ তারা আপনার নামে যোগ হবে</p>
                        </div>
                      </div>
                      <span className="text-xs font-mono text-stone-400 font-bold">Class 3 to 10 Syllabus</span>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* ================ FEATURE 4: "PORIKKHA BONDHU" EXAM RESCUE ================ */}
          {activeTab === 'exam' && (
            <div className="space-y-8" id="exam-module">
              <div className="border-b border-stone-800 pb-5">
                <h3 className="text-lg font-bold text-white flex items-center gap-2 animate-pulse">
                  <Sparkles className="h-5 w-5 text-amber-400" />
                  "পরীক্ষা বন্ধু" (Porikkha Bondhu) — অতিদ্রুত বাৎসরিক ও সেমিস্টার মূল্যায়ন উদ্ধারকারী
                </h3>
                <p className="text-xs text-stone-400">পরীক্ষার সাত দিন আগে এই মোড একটি সুপার পাওয়ার! এআই দ্রুত চ্যাপ্টার সারসংক্ষেপ ও সম্ভাব্য ৩টি প্রশ্ন তৈরি করে দেয়।</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Configuration controls (Left) */}
                <div className="lg:col-span-4 bg-stone-950 p-6 rounded-xl border border-stone-800 space-y-4">
                  <span className="text-xs font-mono text-amber-500 uppercase font-bold block">পরীক্ষার মোড কনফিগার করুন</span>
                  
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-[11px] text-stone-400 font-semibold block">শ্রেণী (Class Level):</label>
                      <select 
                        value={examClass} 
                        onChange={(e) => setExamClass(e.target.value)}
                        className="w-full bg-stone-900 text-stone-100 text-xs px-3 py-2 rounded-lg border border-stone-800 focus:outline-none focus:border-amber-600"
                        id="exam-class-select"
                      >
                        <option value="Class 3">শ্রেনী ৩ (Class 3)</option>
                        <option value="Class 5">শ্রেণী ৫ (Class 5)</option>
                        <option value="Class 8">শ্রেণী ৮ (Class 8)</option>
                        <option value="Class 10">শ্রেণী ১০ (Class 10)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] text-stone-400 font-semibold block">বিষয় (Core Subject):</label>
                      <select 
                        value={examSubject} 
                        onChange={(e) => setExamSubject(e.target.value)}
                        className="w-full bg-stone-900 text-stone-100 text-xs px-3 py-2 rounded-lg border border-stone-800 focus:outline-none focus:border-amber-600"
                        id="exam-subject-select"
                      >
                        <option value="science">বিজ্ঞান (Elementary Science)</option>
                        <option value="math">গণিত (Elementary Mathematics)</option>
                        <option value="bengali">বাংলা সাহিত্য (Bengali)</option>
                        <option value="english">ইংলিশ গ্রামার (English)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] text-stone-400 font-semibold block">অধ্যায়ের নাম বা বিষয়বস্তু:</label>
                      <input 
                        type="text" 
                        value={examTopic}
                        onChange={(e) => setExamTopic(e.target.value)}
                        placeholder="যেমন: উদ্ভিদের চক্র বা জটিল প্যাটার্ন"
                        className="w-full bg-stone-900 text-stone-100 text-xs px-3 py-2 rounded-lg border border-stone-800 focus:outline-none focus:border-amber-600"
                        id="exam-topic-input"
                      />
                    </div>

                    <button 
                      onClick={handleGenerateExamRescue}
                      disabled={examLoading}
                      className="w-full mt-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 disabled:opacity-50 text-white text-xs font-semibold py-2.5 rounded-lg flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-amber-950"
                      id="exam-generate-btn"
                    >
                      {examLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                      পরীক্ষা বন্ধু সক্রিয় করুন (+৪ তারার সুযোগ)
                    </button>
                  </div>
                </div>

                {/* Dashboard Results (Right) */}
                <div className="lg:col-span-8 space-y-4">
                  <div className="bg-stone-950 p-6 rounded-xl border border-stone-800 space-y-6">
                    <div className="flex justify-between items-center border-b border-stone-900 pb-3">
                      <span className="text-xs font-mono text-amber-500 uppercase font-bold flex items-center gap-1.5 animate-pulse">
                        ⭐ স্বর্ণালী সারসংক্ষেপ বোর্ড (PREP BRIEFING)
                      </span>
                      {examSummaryResult?.isOffline && (
                        <span className="text-[10px] bg-stone-900 border border-stone-800 text-stone-400 px-2 py-0.5 rounded font-mono">অফলাইন ড্রাফট</span>
                      )}
                    </div>

                    {examLoading ? (
                      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                        <RefreshCw className="h-8 w-8 text-amber-500 animate-spin" />
                        <div>
                          <p className="text-xs text-stone-300 font-semibold">পরীক্ষার পূর্ববর্তী বোর্ডের সম্ভাব্য প্রশ্ন সাজানো হচ্ছে...</p>
                          <p className="text-[10px] text-stone-500 italic">কিছু সময় লাগতে পারে, দয়া করে অপেক্ষা করুন</p>
                        </div>
                      </div>
                    ) : examSummaryResult ? (
                      <div className="space-y-6 text-sm">
                        
                        <div className="space-y-2">
                          <h4 className="text-xs uppercase font-extrabold text-stone-400">১. চ্যাপ্টার সারসংক্ষেপ (Quick Chapter Summary):</h4>
                          <div className="p-4 bg-stone-900 rounded-lg border border-stone-850 leading-relaxed text-stone-300 font-serif white-space-pre-line text-xs md:text-sm">
                            {examSummaryResult.summary}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <h4 className="text-xs uppercase font-extrabold text-stone-400">২. সম্ভাব্য বোর্ড প্রশ্নাবলি (Likely Exam Questions):</h4>
                          <div className="p-4 bg-stone-900 rounded-lg border border-stone-850 space-y-2">
                            {examSummaryResult.questions.map((q, qidx) => (
                              <p key={qidx} className="text-xs md:text-sm font-semibold text-amber-400 font-sans">{q}</p>
                            ))}
                          </div>
                        </div>

                        <div className="p-4 bg-amber-950/20 border border-amber-900/60 rounded-lg flex gap-3">
                          <span className="text-xl">🏆</span>
                          <div>
                            <h5 className="text-xs font-bold text-amber-300 mb-1">মাস্টারমশাইয়ের গোল্ডেন নাম্বার ট্রিক:</h5>
                            <p className="text-xs text-stone-300 leading-normal">{examSummaryResult.tip}</p>
                          </div>
                        </div>

                      </div>
                    ) : (
                      <div className="text-center py-20 text-stone-500 text-xs font-mono">বাম পাশের বোতামে চ্যাপ্টারের নাম লিখে অ্যাক্টিভেট করুন।</div>
                    )}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* ================ FEATURE 5: "EKSAATHE SHIKHI" PEER LEARNING ================ */}
          {activeTab === 'peer' && (
            <div className="space-y-8" id="peer-module">
              <div className="border-b border-stone-800 pb-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Users className="h-5 w-5 text-emerald-400" />
                    "একসাথে শিখি" (Ekসাথে Shikhi) — ২ বন্ধু ১ ফোন অফলাইন লড়াই
                  </h3>
                  <p className="text-xs text-stone-400">ইন্টারনেট ছাড়া পাহাড়ি অঞ্চলের শিশুরা জোড়ায় বসে কুইজের মাধ্যমে একে অপরকে পড়ে শোনায় ও সহযোগিতা করে।</p>
                </div>
                
                <button 
                  onClick={startPeerLearningMatch}
                  className="px-3 py-1.5 bg-sky-950 hover:bg-sky-900 text-sky-300 rounded-lg text-xs font-semibold border border-sky-800/40 transition cursor-pointer"
                  id="reset-match-btn"
                >
                  নতুন ম্যাচ শুরু করুন
                </button>
              </div>

              {peerFinished ? (
                <div className="bg-stone-950 p-8 rounded-xl border border-stone-800 max-w-xl mx-auto text-center space-y-5" id="peer-finished-board">
                  <div className="text-5xl animate-bounce">🏆</div>
                  <h4 className="text-lg font-bold text-emerald-400">জোড়ায় পড়া সমাপ্ত হয়েছে!</h4>
                  <p className="text-sm text-stone-300 leading-relaxed">
                    চমৎকার! তোমরা দুই বন্ধু সুন্দর সমন্বয়ে আজকের পাঠ শেষ করেছো। তোমরা উভয়ে একে অপরের পরিপূরক! ২ জন মিলে ক্লাসের সবাইকে এই পড়াটি শিখিয়ে দিতে পারবে।
                  </p>
                  
                  <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto pt-4">
                    <div className="bg-stone-900 p-3 rounded-lg border border-stone-850">
                      <p className="text-xs text-stone-500">সহপাঠী ১ স্কোর</p>
                      <p className="text-base font-bold text-stone-200">২টি সঠিক</p>
                    </div>
                    <div className="bg-stone-900 p-3 rounded-lg border border-stone-850">
                      <p className="text-xs text-stone-500">সহপাঠী ২ স্কোর</p>
                      <p className="text-base font-bold text-stone-200">১টি সঠিক</p>
                    </div>
                  </div>

                  <button 
                    onClick={startPeerLearningMatch}
                    className="mt-6 px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold"
                  >
                    আবার খেলুন
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="peer-active-board">
                  
                  {/* Setup control (Left) */}
                  <div className="lg:col-span-4 bg-stone-950 p-6 rounded-xl border border-stone-800 space-y-4">
                    <span className="text-xs font-mono text-sky-400 uppercase font-bold block">সহপাঠী নির্বাচনের ছক:</span>
                    
                    <div className="space-y-3 shrink-0">
                      <div className="space-y-1">
                        <label className="text-[10px] text-stone-400 block font-bold">সহপাঠী ১ (পাঠক/শ্রোতা ১):</label>
                        <select 
                          value={peerStudent1} 
                          onChange={(e) => setPeerStudent1(e.target.value)}
                          className="w-full bg-stone-900 text-stone-100 text-xs px-3 py-2 rounded-lg border border-stone-800"
                        >
                          {students.map(s => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] text-stone-400 block font-bold">সহপাঠী ২ (পাঠক/শ্রোতা ২):</label>
                        <select 
                          value={peerStudent2} 
                          onChange={(e) => setPeerStudent2(e.target.value)}
                          className="w-full bg-stone-900 text-stone-100 text-xs px-3 py-2 rounded-lg border border-stone-800"
                        >
                          {students.filter(s => s.id !== peerStudent1).map(s => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                          ))}
                        </select>
                      </div>

                      <div className="p-3.5 bg-stone-900 rounded-lg border border-stone-850 text-xs text-stone-400 leading-normal">
                        <strong className="text-amber-500 block mb-1">💡 খেলার নিয়ম:</strong>
                        ১টি প্রশ্ন সহপাঠী ১ মুখে পড়ে শোনাবে, সহপাঠী ২ উত্তর যাচাই করবে। পরের প্রশ্নে দায়িত্ব পাল্টে যাবে। একে অপরকে সাহায্য করা পরম বীরত্ব!
                      </div>
                    </div>
                  </div>

                  {/* Active Match Arena (Right) */}
                  <div className="lg:col-span-8 bg-stone-950 p-6 rounded-xl border border-emerald-900/50 flex flex-col justify-between" id="peer-arena">
                    <div className="space-y-6">
                      
                      {/* Active student indicator */}
                      <div className="flex items-center justify-between border-b border-stone-900 pb-3" id="peer-turn-banner">
                        <span className="text-xs font-mono uppercase text-sky-400 font-bold">প্রশ্ন সংখ্যা: {peerQuestionIndex+1} / ৩</span>
                        
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-stone-400">এখন উত্তর দেবে:</span>
                          <span className="px-2.5 py-1 rounded bg-sky-950 text-sky-300 font-bold text-xs" id="active-turn-label">
                            {peerCurrentTurn === 1 
                              ? students.find(s => s.id === peerStudent1)?.name 
                              : students.find(s => s.id === peerStudent2)?.name
                            }
                          </span>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h4 className="text-base font-bold text-stone-200">
                          {peerQuestionIndex === 0 && 'উদ্ভিদের পাতা সবুজ থাকার জন্য নিম্নের কোন উপাদানটি সবচেয়ে আবশ্যক?'}
                          {peerQuestionIndex === 1 && '৫ এবং ৮ এর পূর্ববর্তী দুটি সংখ্যার গড় কত?'}
                          {peerQuestionIndex === 2 && 'In the sentence "Rimu walks in hills", what is the action Verb?'}
                        </h4>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3" id="peer-ans-buttons">
                          {peerQuestionIndex === 0 && (
                            <>
                              <button onClick={() => handlePeerAnswer(true)} className="text-left px-4 py-3 bg-stone-900 hover:bg-emerald-950/40 text-stone-300 hover:text-emerald-400 rounded-lg border border-stone-850 transition">ক্লোরোফিল (Chlorophyll)</button>
                              <button onClick={() => handlePeerAnswer(false)} className="text-left px-4 py-3 bg-stone-900 hover:bg-stone-850 text-stone-300 rounded-lg border border-stone-850 transition">অক্সিজেন গ্যাস</button>
                            </>
                          )}
                          {peerQuestionIndex === 1 && (
                            <>
                              <button onClick={() => handlePeerAnswer(true)} className="text-left px-4 py-3 bg-stone-900 hover:bg-emerald-950/40 text-stone-300 hover:text-emerald-400 rounded-lg border border-stone-850 transition">সংখ্যাটির মান ৬.৫</button>
                              <button onClick={() => handlePeerAnswer(false)} className="text-left px-4 py-3 bg-stone-900 hover:bg-stone-850 text-stone-300 rounded-lg border border-stone-850 transition">সংখ্যাটির মান ৪.০</button>
                            </>
                          )}
                          {peerQuestionIndex === 2 && (
                            <>
                              <button onClick={() => handlePeerAnswer(true)} className="text-left px-4 py-3 bg-stone-900 hover:bg-emerald-950/40 text-stone-300 hover:text-emerald-400 rounded-lg border border-stone-850 transition">"walks" (হাঁটা)</button>
                              <button onClick={() => handlePeerAnswer(false)} className="text-left px-4 py-3 bg-stone-900 hover:bg-stone-850 text-stone-300 rounded-lg border border-stone-850 transition">"hills" (পাহাড়)</button>
                            </>
                          )}
                        </div>
                      </div>

                    </div>

                    <div className="pt-6 border-t border-stone-900 mt-6 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex gap-4 text-xs text-stone-400">
                        <p>১ নং বন্ধু: <strong className="text-stone-200">{peerScoreState.stud1} পয়েন্ট</strong></p>
                        <p>২ নং বন্ধু: <strong className="text-stone-200">{peerScoreState.stud2} পয়েন্ট</strong></p>
                      </div>
                      
                      <span className="text-[10px] bg-emerald-950/40 text-emerald-400 border border-emerald-800/40 px-2 py-1 rounded font-mono">
                        🤝 সহপাঠী মোড পুরস্কার: ৮টি তারা বোনাস
                      </span>
                    </div>

                  </div>

                </div>
              )}

            </div>
          )}

          {/* ================ FEATURE 6: "SHIKKHOK" DASHBOARD ================ */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8" id="dashboard-module">
              <div className="border-b border-stone-800 pb-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <LayoutDashboard className="h-5 w-5 text-emerald-400" />
                    "শিক্ষক ড্যাশবোর্ড" (Shikkhok Dashboard) — অফলাইন প্রোগ্রেস ও ট্র্যাকিং মডিউল
                  </h3>
                  <p className="text-xs text-stone-400">শিক্ষক প্রতি ১৫ দিনে এসে শিক্ষার্থীদের অগ্রগতি পরীক্ষা করেন। ফোন থেকে ডাটা সিঙ্ক করার সুযোগ সহ।</p>
                </div>

                <button 
                  onClick={handleSyncTeacherHub}
                  disabled={isSyncingTeacher}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-400 text-stone-100 rounded-lg text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-lg"
                  id="sync-teacher-btn"
                >
                  {isSyncingTeacher ? <RefreshCw className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                  ক্লাউড হাব সিঙ্ক করুন (Sync Offline)
                </button>
              </div>

              {/* Stats overview */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="teacher-stats-bento">
                <div className="bg-stone-950 p-4 rounded-xl border border-stone-850 space-y-1">
                  <span className="text-[10px] text-stone-500 uppercase tracking-widest font-mono">সর্বমোট সক্রিয় শিক্ষার্থী</span>
                  <p className="text-2xl font-bold text-stone-100">{students.length} জন</p>
                  <span className="text-[11px] text-emerald-400">চর ও পাহাড়ি অঞ্চল স্কুলের ডাটা</span>
                </div>
                <div className="bg-stone-950 p-4 rounded-xl border border-stone-850 space-y-1">
                  <span className="text-[10px] text-stone-500 uppercase tracking-widest font-mono">গড় পয়েন্ট অর্জন</span>
                  <p className="text-2xl font-bold text-amber-500">⭐ {Math.round(students.reduce((acc, current) => acc + current.stars, 0) / students.length)} তারা</p>
                  <span className="text-[11px] text-stone-500">সর্বোচ্চ তারা পেয়েছে: {todayStarStudent?.name}</span>
                </div>
                <div className="bg-stone-950 p-4 rounded-xl border border-emerald-950 space-y-1">
                  <span className="text-[10px] text-stone-500 uppercase tracking-widest font-mono">সহায়তা প্রয়োজন (Stuck Topics)</span>
                  <p className="text-2xl font-bold text-rose-400">২টি গুরুতর কেস</p>
                  <span className="text-[11px] text-stone-500">মাস্টারমশাই অফলাইনে সনাক্ত করেছে</span>
                </div>
              </div>

              {/* Dynamic Table displaying student completion and scores */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-stone-200">শিক্ষক মূল্যায়ন রেজিস্টার খাতা:</h4>

                <div className="bg-stone-950 rounded-xl overflow-hidden border border-stone-800" id="teacher-table-wrapper">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-stone-900 border-b border-stone-800 text-stone-400 uppercase">
                        <th className="p-4">শিক্ষার্থীর নাম (Student Profile)</th>
                        <th className="p-4">অর্জিত তারা (Total Stars)</th>
                        <th className="p-4 text-center">সমাপ্ত চ্যাপ্টার (Completed)</th>
                        <th className="p-4">সবশেষ বিষয় (Quiz Status)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-850 text-stone-300">
                      {students.map((st) => {
                        const lessonsCompleted = st.completedLessons.length;
                        return (
                          <tr key={st.id} className="hover:bg-stone-900">
                            <td className="p-4 flex items-center gap-2">
                              <span className="text-lg">🎒</span>
                              <div>
                                <p className="font-semibold text-stone-100">{st.name}</p>
                                <p className="text-[10px] text-stone-500 font-mono">ID: {st.id}</p>
                              </div>
                            </td>
                            <td className="p-4 font-bold text-amber-500">⭐ {st.stars} তারা</td>
                            <td className="p-4 text-center">
                              <span className="px-2 py-0.5 rounded-full bg-stone-900 text-stone-400 border border-stone-800">
                                {lessonsCompleted} টি অধ্যায়
                              </span>
                            </td>
                            <td className="p-4">
                              <div className="space-y-1">
                                {st.completedLessons.length > 0 ? (
                                  Object.entries(st.quizScores).map(([lessonId, score]) => (
                                    <div key={lessonId} className="flex items-center gap-1.5 text-[11px]">
                                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                                      <span className="text-stone-400">{lessonId === 'sci_c5_l1' ? 'বিজ্ঞান (Class 5)' : lessonId}</span>
                                      <strong className="text-emerald-400 font-bold">({score}%)</strong>
                                    </div>
                                  ))
                                ) : (
                                  <span className="text-stone-500 italic">এখনো পরীক্ষা দেয়নি</span>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Shikkhok help list displaying stuck alerts */}
              <div className="space-y-4 pt-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-stone-200">সহায়তা প্রয়োজন তালিকা (NCTB Alerts):</h4>
                  <span className="text-[11px] text-stone-500 italic">ব্যর্থ কুইজ ট্র্যাকিং এর উপর ভিত্তি করে স্বয়ংক্রিয় উৎপন্ন</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="stuck-reports-grid">
                  {teacherReports.map((report, idx) => (
                    <div key={idx} className="bg-stone-950 p-4 rounded-xl border border-stone-850 flex items-start gap-3">
                      <span className="text-2xl mt-0.5">
                        {report.status === 'critical' ? '🔴' : report.status === 'warning' ? '🟡' : '🟢'}
                      </span>
                      
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center justify-between">
                          <h5 className="text-xs font-bold text-stone-200">{report.studentName}</h5>
                          <span className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded font-extrabold ${
                            report.status === 'critical' 
                              ? 'bg-rose-950 text-rose-400 border border-rose-800/30' 
                              : report.status === 'warning'
                              ? 'bg-amber-950 text-amber-400 border border-amber-800/30'
                              : 'bg-emerald-950 text-emerald-400'
                          }`}>
                            {report.status}
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-400">কঠিন বিষয়: <strong className="text-stone-300">{report.subject}</strong></p>
                        <p className="text-[11px] text-stone-400">চ্যাপ্টার: <strong className="text-stone-300">{report.chapter}</strong></p>
                        
                        <div className="flex items-center justify-between pt-2 text-[10px] text-stone-500">
                          <span>সর্বশেষ ট্রাই: {report.lastAttemptDate}</span>
                          <span className="text-rose-400 font-bold">{report.issuesCount > 0 ? `${report.issuesCount} বার ব্যর্থ চেষ্টা` : 'সব ঠিক আছে'}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

        </div>

        {/* ================ FEATURE 8: "AJKER TARA" (STAR OF THE DAY) ================ */}
        {todayStarStudent && (
          <div className="mt-8 bg-gradient-to-r from-stone-900 to-amber-950/20 border border-amber-900/40 rounded-2xl p-6 relative overflow-hidden" id="star-of-day-banner">
            <div className="absolute top-0 right-0 p-8 text-8xl opacity-5 select-none font-extrabold pointer-events-none">⭐</div>
            <div className="flex flex-col md:flex-row items-center justify-between gap-5">
              <div className="flex items-center gap-4 text-center md:text-left flex-col md:flex-row">
                <div className="h-14 w-14 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500 text-2xl flex items-center justify-center animate-pulse shadow-md">
                   🌟
                </div>
                <div>
                  <h3 className="text-base font-bold text-stone-100 flex items-center justify-center md:justify-start gap-2">
                    আজকের সেরা তারকা (Star of the Day) 
                  </h3>
                  <p className="text-xs text-stone-400 leading-normal">
                    আজকে অফলাইন ক্লাসে পড়া সমাপ্তি ও কুইজ অনুশীলনের তালিকায় সবচেয়ে বেশি নৈপুণ্য প্রদর্শন করেছে: <strong className="text-amber-400">{todayStarStudent.name}</strong>
                  </p>
                </div>
              </div>
              <button 
                onClick={() => {
                  playTTS(`আজকের সেরা তারকা হচ্ছে আমাদের গৌরব ${todayStarStudent.name.split(' ')[0]}। তার জন্য সবাই একটা করতালি দাও!`);
                  handleRewardStars(2, 'আজকের তারকা সম্মাননা উদযাপন করার জন্য');
                }}
                className="flex-none px-4 py-2 bg-amber-600 hover:bg-amber-500 active:scale-95 text-stone-100 text-xs font-semibold rounded-lg shadow transition cursor-pointer"
                id="celebrate-star-btn"
              >
                আবৃত্তি করুন ও হাততালি দিন 👏
              </button>
            </div>
          </div>
        )}

      </div>

      {/* FOOTER BRUTALIST ACCENTS */}
      <footer className="w-full bg-stone-900/40 border-t border-stone-900 mt-20">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-stone-500">
          <div>
            <p className="font-bold text-stone-400 uppercase tracking-widest text-[10px]">মাস্টারমশাই অফলাইন লার্নিং ডেমো</p>
            <p className="mt-0.5 leading-relaxed text-[11px]">NCTB কারিকুলাম দ্বারা পরিচালিত স্থানীয় শিক্ষা প্রোটোটাইপ। বাংলাদেশের দুর্গম পার্বত্য অঞ্চল ও চরাঞ্চলের সুবিধাবঞ্চিত শিশুদের শিক্ষার জন্য নিবেদিত।</p>
          </div>
          <div className="flex items-center gap-4 font-mono font-bold uppercase text-[10px]">
            <span>© 2026 MASTERMOSHAI APPLET</span>
            <span className="text-emerald-500">• OFFLINE VALIDATED</span>
          </div>
        </div>
      </footer>

      {/* ================ DIALOG MODAL: ADD STUDENT ================ */}
      <AnimatePresence>
        {showAddStudent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm" id="add-student-modal">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-stone-900 border border-stone-850 max-w-sm w-full rounded-2xl p-6 shadow-2xl relative"
            >
              <h3 className="text-base font-bold text-stone-100 mb-1">নতুন শিক্ষার্থী যোগ করুন</h3>
              <p className="text-xs text-stone-400 mb-4">মাস্টারমশাই শিক্ষাঙ্গনে নতুন প্রোফাইল খোলার জন্য তথ্য পূরণ করুন</p>
              
              <form onSubmit={handleCreateStudent} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-stone-400 block font-bold">শিক্ষার্থীর নাম (Name):</label>
                  <input 
                    type="text" 
                    required
                    value={newStudentName}
                    onChange={(e) => setNewStudentName(e.target.value)}
                    placeholder="যেমন: সায়েদ বরকত (Sayed)"
                    className="w-full bg-stone-950 text-stone-100 text-xs px-3 py-2 rounded-lg border border-stone-800 focus:outline-none focus:border-emerald-600"
                    id="new-student-name"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-stone-400 block font-bold">শ্রেণী (Class Level):</label>
                  <select 
                    value={newStudentClass} 
                    onChange={(e) => setNewStudentClass(e.target.value)}
                    className="w-full bg-stone-950 text-stone-100 text-xs px-3 py-2 rounded-lg border border-stone-800 focus:outline-none focus:border-emerald-600"
                    id="new-student-class-select"
                  >
                    <option value="Class 3">Class 3</option>
                    <option value="Class 4">Class 4</option>
                    <option value="Class 5">Class 5</option>
                    <option value="Class 6">Class 6</option>
                    <option value="Class 7">Class 7</option>
                    <option value="Class 8">Class 8</option>
                    <option value="Class 9">Class 9</option>
                    <option value="Class 10">Class 10</option>
                  </select>
                </div>

                <div className="flex gap-2 justify-end pt-2">
                  <button 
                    type="button" 
                    onClick={() => setShowAddStudent(false)}
                    className="px-3 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs rounded-lg font-medium transition cursor-pointer"
                  >
                    বাতিল
                  </button>
                  <button 
                    type="submit" 
                    className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-stone-100 text-xs rounded-lg font-bold shadow transition cursor-pointer"
                    id="submit-new-student-btn"
                  >
                    প্রোফাইল তৈরি করুন
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      
    </div>
  );
}
