import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../api";
import {
  ChevronLeft,
  ChevronRight,
  Send,
  LayoutGrid,
  X,
  Clock
} from "lucide-react";

// --- HELPER: URL GENERATOR ---
// Ambil URL Backend dari environment variable Vite
// Jika path di database '/uploads/...', kita perlu menempelkannya ke 'http://localhost:5000'
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const getFullUrl = (path) => {
  if (!path) return null;
  // 1. Jika sudah ada http (link eksternal), kembalikan langsung
  if (path.startsWith("http") || path.startsWith("https")) return path;
  
  // 2. Bersihkan base URL (hapus '/api' di ujung jika ada, karena static file biasanya di root)
  // Contoh: 'http://localhost:5000/api' menjadi 'http://localhost:5000'
  const baseUrl = API_BASE_URL.replace(/\/api\/?$/, ""); 
  
  // 3. Pastikan format path benar (tambah slash jika kurang)
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  
  return `${baseUrl}${cleanPath}`;
};

export default function Questions() {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showQuestionMap, setShowQuestionMap] = useState(false);

  // Keys untuk LocalStorage
  const storageKey = `quiz_${attemptId}_answers`;
  const indexKey = `quiz_${attemptId}_index`;
  const orderKey = `quiz_${attemptId}_order`;

  // --- UTILS: SHUFFLE ARRAY ---
  const shuffleArray = (array) => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  // --- LOGIC (Load, Save, Submit) ---
  const loadSavedAnswers = () => {
    try {
      const saved = localStorage.getItem(storageKey);
      const savedIndex = localStorage.getItem(indexKey);
      if (saved) setAnswers(JSON.parse(saved));
      if (savedIndex) setCurrentIndex(parseInt(savedIndex, 10));
    } catch (err) { console.error(err); }
  };

  const saveAnswers = (newAnswers) => {
    try { localStorage.setItem(storageKey, JSON.stringify(newAnswers)); } 
    catch (err) { console.error(err); }
  };

  const clearStorage = () => {
    try { 
        localStorage.removeItem(storageKey); 
        localStorage.removeItem(indexKey); 
        localStorage.removeItem(orderKey); 
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    const loadQuestions = async () => {
      try {
        // Cek status review
        try {
          const reviewRes = await api.get(`/exercise/attempt/${attemptId}/review`);
          if (reviewRes.data?.attempt?.finished_at) {
            clearStorage();
            window.location.href = `/quiz/finish/${attemptId}`;
            return;
          }
        } catch (err) { /* ignore */ }

        const res = await api.get(`/exercise/attempt/${attemptId}/questions`);
        if (res.data.success && res.data.questions) {
          let loadedQuestions = res.data.questions;

          // --- LOGIKA PENGACAKAN (SHUFFLE) ---
          try {
             const savedOrder = localStorage.getItem(orderKey);

             if (savedOrder) {
                const orderIds = JSON.parse(savedOrder);
                const questionMap = new Map(loadedQuestions.map(q => [q.id, q]));
                
                const reorderedQuestions = orderIds
                    .map(id => questionMap.get(id))
                    .filter(Boolean);

                if (reorderedQuestions.length === loadedQuestions.length) {
                    loadedQuestions = reorderedQuestions;
                } else {
                    loadedQuestions = shuffleArray(loadedQuestions);
                    localStorage.setItem(orderKey, JSON.stringify(loadedQuestions.map(q => q.id)));
                }

             } else {
                loadedQuestions = shuffleArray(loadedQuestions);
                localStorage.setItem(orderKey, JSON.stringify(loadedQuestions.map(q => q.id)));
             }
          } catch (e) {
             console.error("Shuffle error:", e);
          }

          setQuestions(loadedQuestions);
          loadSavedAnswers();
        }
      } catch (err) {
        if (err.response?.status === 403) {
          clearStorage();
          window.location.href = `/quiz/finish/${attemptId}`;
        }
      } finally { setLoading(false); }
    };
    loadQuestions();
  }, [attemptId]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setShowQuestionMap(false);
  }, [currentIndex]);

  const handleSelectAnswer = (optionId) => {
    const currentQuestion = questions[currentIndex];
    if (!currentQuestion) return;
    const newAnswers = { ...answers, [currentQuestion.id]: optionId };
    setAnswers(newAnswers);
    saveAnswers(newAnswers);
  };

  const goToPrevious = () => {
    if (currentIndex > 0) {
      const newIndex = currentIndex - 1;
      setCurrentIndex(newIndex);
      localStorage.setItem(indexKey, newIndex.toString());
    }
  };

  const goToNext = () => {
    if (currentIndex < questions.length - 1) {
      const newIndex = currentIndex + 1;
      setCurrentIndex(newIndex);
      localStorage.setItem(indexKey, newIndex.toString());
    }
  };

  const goToQuestion = (index) => {
    setCurrentIndex(index);
    localStorage.setItem(indexKey, index.toString());
    setShowQuestionMap(false);
  };

  const handleSubmit = async () => {
    if (submitting) return;
    const unansweredCount = questions.length - Object.keys(answers).length;
    if (unansweredCount > 0) {
      const proceed = window.confirm(`Anda belum menjawab ${unansweredCount} soal. Yakin ingin selesai?`);
      if (!proceed) return;
    }
    setSubmitting(true);
    try {
      const allAnswers = questions.map((q) => ({
        question_id: q.id,
        option_id: answers[q.id] || null,
      }));
      await api.post("/exercise/submit-all", { attempt_id: attemptId, answers: allAnswers });
      await api.post("/exercise/finish", { attempt_id: attemptId });
      clearStorage();
      window.location.href = `/quiz/finish/${attemptId}`;
    } catch (err) {
      setSubmitting(false);
      alert(`Gagal: ${err.response?.data?.error || err.message}`);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!questions.length) return <div className="min-h-screen flex items-center justify-center">Tidak ada soal.</div>;

  const currentQuestion = questions[currentIndex];
  const selectedAnswer = answers[currentQuestion?.id] || null;
  const progress = ((currentIndex + 1) / questions.length) * 100;
  const isLastQuestion = currentIndex === questions.length - 1;

  // --- KOMPONEN DAFTAR ANGKA ---
  const QuestionGrid = () => (
    <div className="grid grid-cols-5 gap-2 max-h-[60vh] overflow-y-auto pr-1">
      {questions.map((_, idx) => {
        const isAnswered = answers[questions[idx].id] !== undefined;
        const isCurrent = idx === currentIndex;
        return (
          <button
            key={idx}
            onClick={() => goToQuestion(idx)}
            className={`h-10 w-full rounded-lg font-bold text-sm transition-all ${
              isCurrent
                ? "bg-blue-600 text-white shadow-md ring-2 ring-blue-200"
                : isAnswered
                ? "bg-green-100 text-green-700 hover:bg-green-200"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {idx + 1}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-32 md:pb-12 font-sans relative">
      
      {/* --- HEADER --- */}
      <div className="bg-white shadow-sm sticky top-0 z-30 border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-2">
             <div className="flex-1">
                <h2 className="text-base md:text-lg font-bold text-gray-800">
                  Soal {currentIndex + 1} <span className="text-gray-400 font-normal">/ {questions.length}</span>
                </h2>
             </div>

             <button 
                onClick={() => setShowQuestionMap(!showQuestionMap)}
                className="md:hidden flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg text-gray-700 hover:bg-gray-200 transition-colors text-xs font-semibold"
             >
                {showQuestionMap ? <X size={18}/> : <LayoutGrid size={18}/>}
                {showQuestionMap ? "Tutup" : "Daftar Soal"}
             </button>
          </div>

          <div className="w-full bg-gray-100 rounded-full h-1.5 mt-1 overflow-hidden">
            <div className="bg-blue-600 h-1.5 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
          </div>
        </div>

        {showQuestionMap && (
             <div className="md:hidden absolute top-full left-0 w-full bg-white border-b border-gray-200 shadow-xl p-4 z-40 animate-in slide-in-from-top-2">
                <div className="flex justify-between items-center mb-3">
                    <p className="text-sm font-bold text-gray-700">Pilih Nomor Soal</p>
                    <button onClick={() => setShowQuestionMap(false)}><X size={18} className="text-gray-400"/></button>
                </div>
                <QuestionGrid />
            </div>
        )}
      </div>

      {/* --- CONTENT --- */}
      <div className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-9">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                
                {/* --- AUDIO SECTION (FIXED) --- */}
                {currentQuestion.question_audio && (
                    <div className="mb-4 bg-gray-50 p-3 rounded-lg border border-gray-100 flex items-center gap-3">
                        <div className="p-2 bg-white rounded-full shadow-sm"><Clock size={20} className="text-blue-600"/></div>
                        {/* KEY WAJIB ADA AGAR AUDIO MERESET */}
                        <audio 
                            key={currentQuestion.id} 
                            controls 
                            className="w-full h-8"
                            onError={(e) => console.error("Error loading audio:", e)}
                        >
                            <source src={getFullUrl(currentQuestion.question_audio)} type="audio/mpeg" />
                            <source src={getFullUrl(currentQuestion.question_audio)} type="audio/wav" />
                            <source src={getFullUrl(currentQuestion.question_audio)} type="audio/ogg" />
                            Browser Anda tidak mendukung elemen audio.
                        </audio>
                    </div>
                )}

                {/* --- IMAGE SECTION (FIXED) --- */}
                {currentQuestion.question_image && (
                    <div className="mb-4 text-center">
                        <img 
                            src={getFullUrl(currentQuestion.question_image)} 
                            className="max-w-full h-auto max-h-[400px] rounded-lg border mx-auto" 
                            alt="Gambar Soal" 
                            onError={(e) => {
                                console.error("Gagal memuat gambar:", e.target.src);
                                e.target.style.display = 'none'; // Sembunyikan jika error
                            }}
                        />
                    </div>
                )}

                <div className="text-gray-800 text-lg font-medium mb-6 leading-relaxed">
                    <span className="inline-block bg-blue-100 text-blue-700 font-bold px-2 py-1 rounded mr-2 text-sm align-middle">{currentIndex + 1}</span>
                    {currentQuestion.text}
                </div>

                <div className="space-y-3">
                    {currentQuestion.Options.map((option, idx) => {
                        const isSelected = selectedAnswer === option.id;
                        return (
                            <label key={option.id} className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${isSelected ? "border-blue-500 bg-blue-50" : "border-gray-100 hover:bg-gray-50"}`}>
                                <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${isSelected ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-500"}`}>
                                    {String.fromCharCode(65 + idx)}
                                </div>
                                <span className={`flex-1 text-base ${isSelected ? "text-blue-900 font-medium" : "text-gray-700"}`}>{option.text}</span>
                                <input type="radio" name={`q-${currentQuestion.id}`} checked={isSelected} onChange={() => handleSelectAnswer(option.id)} className="hidden" />
                            </label>
                        )
                    })}
                </div>
            </div>
        </div>
        
        <div className="hidden lg:col-span-3 lg:block">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 sticky top-28">
                <div className="flex items-center gap-2 mb-4 text-gray-800 font-bold border-b border-gray-100 pb-3">
                    <LayoutGrid size={20} className="text-blue-600" />
                    <span>Navigasi Soal</span>
                </div>
                <QuestionGrid />
                <div className="mt-4 text-xs text-gray-500 flex gap-2 justify-center">
                    <span className="flex items-center gap-1"><span className="w-2 h-2 bg-blue-600 rounded"></span> Aktif</span>
                    <span className="flex items-center gap-1"><span className="w-2 h-2 bg-green-100 border border-green-200 rounded"></span> Jawab</span>
                </div>
            </div>
        </div>
      </div>

      {/* --- FOOTER --- */}
      <div className="fixed bottom-0 left-0 w-full md:left-64 md:w-[calc(100%-16rem)] bg-white border-t border-gray-200 p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-20 transition-all duration-300">
         <div className="max-w-6xl mx-auto flex justify-between items-center gap-3">
            <button
                onClick={goToPrevious}
                disabled={currentIndex === 0}
                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 font-semibold text-sm"
            >
                <ChevronLeft size={18} />
                Sebelumnya
            </button>

            {isLastQuestion ? (
                <button onClick={handleSubmit} disabled={submitting} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-green-600 text-white font-bold hover:bg-green-700 shadow-lg shadow-green-200">
                    {submitting ? "Loading..." : <>Selesai <Send size={18}/></>}
                </button>
            ) : (
                <button onClick={goToNext} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 shadow-lg shadow-blue-200">
                    Selanjutnya <ChevronRight size={18} />
                </button>
            )}
         </div>
      </div>

    </div>
  );
}