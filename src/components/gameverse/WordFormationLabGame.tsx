// ==============================================================================
// HENGLISH ACADEMY - WORD FORMATION LAB PLAYABLE MODULE
// Morphology & word derivation game: transform roots using prefixes & suffixes
// ==============================================================================

import React, { useState, useEffect, useRef } from 'react';
import { GameHud } from './GameHud';
import { GameResultsModal, AnswerAuditItem } from './GameResultsModal';
import { generateWordFormationRound, GameQuestion } from '../../services/gameGenerationService';
import { submitGameSession } from '../../services/gameverseService';
import { useLanguage } from '../../i18n/LanguageContext';
import { playSound, fireCelebration, speakEnglish } from '../../utils/audio';
import {
  FlaskConical,
  Sparkles,
  Volume2,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Loader2,
} from 'lucide-react';

interface WordFormationLabGameProps {
  onExit: () => void;
}

export const WordFormationLabGame: React.FC<WordFormationLabGameProps> = ({ onExit }) => {
  const { t } = useLanguage();
  const [questions, setQuestions] = useState<GameQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isAnswerChecked, setIsAnswerChecked] = useState(false);
  const [answersAudit, setAnswersAudit] = useState<AnswerAuditItem[]>([]);
  const [gameResult, setGameResult] = useState<{
    xpAwarded: number;
    baseXp: number;
    speedBonus: number;
    accuracy: number;
  } | null>(null);

  const startTimeRef = useRef<number>(Date.now());

  const setupQuestion = (q: GameQuestion) => {
    setSelectedOption(null);
    setIsAnswerChecked(false);
  };

  const loadRound = async () => {
    setIsLoading(true);
    setGameResult(null);
    setScore(0);
    setStreak(0);
    setCurrentIndex(0);
    setAnswersAudit([]);

    const qs = await generateWordFormationRound(5);
    setQuestions(qs);
    if (qs.length > 0) setupQuestion(qs[0]);
    setIsLoading(false);
    setIsPlaying(true);
    startTimeRef.current = Date.now();
  };

  useEffect(() => {
    loadRound();
  }, []);

  const handleSelectOption = (option: string) => {
    if (isAnswerChecked || !isPlaying) return;

    setSelectedOption(option);
    setIsAnswerChecked(true);

    const currentQ = questions[currentIndex];
    const isPass = option === currentQ.correctAnswer;

    if (isPass) {
      playSound('correct');
      setScore(s => s + 20 + streak * 3);
      setStreak(st => st + 1);
    } else {
      playSound('wrong');
      setStreak(0);
    }

    setAnswersAudit(prev => [
      ...prev,
      {
        question: `جذر: ${currentQ.rootWord} -> ${currentQ.targetPos}`,
        isCorrect: isPass,
        userAnswer: option,
        correctAnswer: currentQ.correctAnswer,
        explanationAr: currentQ.explanationAr,
      },
    ]);
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(i => i + 1);
      setupQuestion(questions[currentIndex + 1]);
    } else {
      handleGameOver();
    }
  };

  const handleGameOver = async () => {
    setIsPlaying(false);

    const totalQuestions = questions.length || 5;
    const correctCount = answersAudit.filter(a => a.isCorrect).length;
    const accuracy = totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0;
    const duration = Math.round((Date.now() - startTimeRef.current) / 1000);

    if (accuracy >= 80) fireCelebration();

    const res = await submitGameSession({
      gameId: 'word-formation',
      score,
      maxScore: totalQuestions * 25,
      accuracy,
      durationSeconds: duration,
      answersSummary: answersAudit.map(a => ({
        questionId: a.question,
        isCorrect: a.isCorrect,
        userAnswer: a.userAnswer,
        timeSpentSeconds: 5,
      })),
      idempotencyKey: `sess_wf_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    });

    setGameResult({
      xpAwarded: res.xpAwarded,
      baseXp: res.baseXp,
      speedBonus: res.speedBonus,
      accuracy: res.accuracy,
    });
  };

  if (isLoading) {
    return (
      <div className="glass-panel p-12 rounded-3xl text-center space-y-4 max-w-xl mx-auto border border-white/10">
        <Loader2 className="w-12 h-12 mx-auto text-[#41e7ff] animate-spin" />
        <h3 className="text-xl font-black text-white font-['Cairo',sans-serif]">
          جارٍ تحضير معمل اشتقاق الكلمات...
        </h3>
        <p className="text-xs text-[#b9b6d5]">إضافة السوابق واللواحق لاشتقاق معانٍ جديدة</p>
      </div>
    );
  }

  const currentQ = questions[currentIndex];

  return (
    <div className="max-w-2xl mx-auto space-y-6 text-right">
      <GameHud
        title="معمل اشتقاق الكلمات"
        category="vocabulary"
        currentRound={currentIndex + 1}
        totalRounds={questions.length}
        score={score}
        streak={streak}
        onExit={onExit}
      />

      {currentQ && (
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 space-y-6 shadow-2xl text-center">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <span className="text-xs font-black text-[#41e7ff] flex items-center gap-1.5">
              <FlaskConical className="w-4 h-4" /> {t('gv.formationBadge')}
            </span>
            <span className="text-xs text-[#ffd166] font-bold">
              المستوى: {currentQ.cefr}
            </span>
          </div>

          <div className="space-y-4">
            <span className="text-xs text-[#b9b6d5] font-bold block">
              {currentQ.promptAr}
            </span>

            {/* Root word beaker display */}
            <div className="p-6 rounded-2xl bg-[#09091a] border border-white/10 space-y-2">
              <span className="text-xs text-[#b9b6d5] uppercase font-bold block">الجذر اللغوي (Root Word):</span>
              <span dir="ltr" className="text-3xl sm:text-4xl font-black text-white font-['Outfit',sans-serif] block">
                {currentQ.rootWord?.toUpperCase()}
              </span>
              <span className="text-xs text-[#ffd166] font-black inline-block px-3 py-1 rounded-full bg-[#ffd166]/10 border border-[#ffd166]/20">
                المطلوب اشتقاق: {currentQ.targetPos}
              </span>
            </div>
          </div>

          {/* Derivation Options */}
          <div className="grid grid-cols-2 gap-3">
            {currentQ.options?.map((option, idx) => {
              const isSelected = selectedOption === option;
              const isCorrectAnswer = option === currentQ.correctAnswer;

              let btnStyle = 'bg-white/5 hover:bg-white/10 border-white/10 text-white';
              if (isAnswerChecked) {
                if (isCorrectAnswer) {
                  btnStyle = 'bg-[#c4ff55]/20 border-[#c4ff55] text-[#c4ff55] font-black shadow-lg';
                } else if (isSelected) {
                  btnStyle = 'bg-rose-500/20 border-rose-500 text-rose-300 font-black';
                } else {
                  btnStyle = 'bg-white/5 border-white/5 text-white/30';
                }
              }

              return (
                <button
                  key={idx}
                  disabled={isAnswerChecked}
                  onClick={() => handleSelectOption(option)}
                  className={`p-4 rounded-2xl border text-base font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${btnStyle}`}
                >
                  <span className="font-['Outfit',sans-serif]">{option}</span>
                  {isAnswerChecked && isCorrectAnswer && (
                    <CheckCircle2 className="w-4 h-4 text-[#c4ff55]" />
                  )}
                  {isAnswerChecked && isSelected && !isCorrectAnswer && (
                    <XCircle className="w-4 h-4 text-rose-400" />
                  )}
                </button>
              );
            })}
          </div>

          {isAnswerChecked && (
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3 animate-in fade-in text-right">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#ffd166]">قاعدة الاشتقاق:</span>
                <button
                  onClick={handleNext}
                  className="py-2 px-5 rounded-xl bg-linear-to-r from-[#41e7ff] to-[#9b7bff] text-[#0c0b20] font-black text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer hover:brightness-110 shadow-md"
                >
                  <span>الجذر التالي</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs sm:text-sm text-[#dedbf4] leading-relaxed">
                {currentQ.explanationAr}
              </p>
            </div>
          )}
        </div>
      )}

      {gameResult && (
        <GameResultsModal
          title="معمل اشتقاق الكلمات"
          score={score}
          maxScore={questions.length * 25}
          accuracy={gameResult.accuracy}
          durationSeconds={Math.round((Date.now() - startTimeRef.current) / 1000)}
          xpAwarded={gameResult.xpAwarded}
          baseXp={gameResult.baseXp}
          speedBonus={gameResult.speedBonus}
          answersSummary={answersAudit}
          onReplay={loadRound}
          onExit={onExit}
        />
      )}
    </div>
  );
};

