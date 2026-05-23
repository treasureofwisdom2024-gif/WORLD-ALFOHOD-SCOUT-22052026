import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Timer, Star, CheckCircle2, Lock, Zap, Award, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/components/auth/authContext";

interface Challenge {
  id: string;
  title: string;
  description: string;
  game: string;
  target: number;
  unit: string;
  points: number;
  difficulty: "سهل" | "متوسط" | "صعب";
  emoji: string;
  color: string;
}

const WEEKLY_CHALLENGES: Challenge[] = [
  {
    id: "trivia-10",
    title: "عبقري الكشافة",
    description: "أجب على 10 أسئلة ثقافية كشفية بشكل صحيح",
    game: "trivia",
    target: 10,
    unit: "سؤال",
    points: 500,
    difficulty: "متوسط",
    emoji: "🧠",
    color: "#1B6B35",
  },
  {
    id: "memory-5",
    title: "حافظ الذاكرة",
    description: "أتمم 5 جولات في لعبة الذاكرة الكشفية",
    game: "memory",
    target: 5,
    unit: "جولة",
    points: 300,
    difficulty: "سهل",
    emoji: "🃏",
    color: "#2D8A4E",
  },
  {
    id: "chess-3",
    title: "أسطورة الشطرنج",
    description: "افز في 3 مباريات شطرنج متتالية",
    game: "chess",
    target: 3,
    unit: "مباراة",
    points: 800,
    difficulty: "صعب",
    emoji: "♟️",
    color: "#6D4C41",
  },
  {
    id: "piano-melody",
    title: "موسيقار الفهود",
    description: "العب 3 ألحان كاملة على البيانو",
    game: "piano",
    target: 3,
    unit: "لحن",
    points: 400,
    difficulty: "متوسط",
    emoji: "🎹",
    color: "#4F46E5",
  },
  {
    id: "word-15",
    title: "سيد الكلمات",
    description: "رتّب 15 كلمة كشفية مبعثرة بشكل صحيح",
    game: "word",
    target: 15,
    unit: "كلمة",
    points: 350,
    difficulty: "سهل",
    emoji: "🧩",
    color: "#4CAF50",
  },
];

function getDaysUntilNextMonday(): number {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const daysUntilMonday = dayOfWeek === 0 ? 1 : 8 - dayOfWeek;
  return daysUntilMonday;
}

function getWeekNumber(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  return Math.floor((now.getTime() - start.getTime()) / (7 * 24 * 60 * 60 * 1000));
}

export function WeeklyChallenges({ onPlayGame }: { onPlayGame: (gameId: string) => void }) {
  const { toast } = useToast();
  const { state: authState } = useAuth();
  const [completedChallenges, setCompletedChallenges] = useState<Set<string>>(() => {
    const saved = localStorage.getItem(`weekly_challenges_${getWeekNumber()}`);
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const nextMonday = new Date(now);
      nextMonday.setDate(now.getDate() + (now.getDay() === 0 ? 1 : 8 - now.getDay()));
      nextMonday.setHours(0, 0, 0, 0);
      const diff = nextMonday.getTime() - now.getTime();
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
      });
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleChallengeClick = (challenge: Challenge) => {
    if (!authState.user) {
      toast({ title: "تنبيه", description: "يرجى تسجيل الدخول للمشاركة في التحديات الأسبوعية", variant: "destructive" });
      return;
    }
    if (completedChallenges.has(challenge.id)) {
      toast({ title: "مكتمل!", description: "لقد أنهيت هذا التحدي بالفعل هذا الأسبوع 🎉" });
      return;
    }
    onPlayGame(challenge.game);
    toast({
      title: `تحدي: ${challenge.title}`,
      description: `هدفك: ${challenge.description} (${challenge.target} ${challenge.unit})`,
    });
  };

  const markComplete = (challengeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!authState.user) return;
    const updated = new Set(completedChallenges);
    updated.add(challengeId);
    setCompletedChallenges(updated);
    localStorage.setItem(`weekly_challenges_${getWeekNumber()}`, JSON.stringify([...updated]));
    const challenge = WEEKLY_CHALLENGES.find(c => c.id === challengeId);
    toast({ title: "تحدٍّ مكتمل! 🏆", description: `حصلت على ${challenge?.points} نقطة!` });
  };

  const totalPoints = WEEKLY_CHALLENGES.reduce((sum, c) => completedChallenges.has(c.id) ? sum + c.points : sum, 0);
  const maxPoints = WEEKLY_CHALLENGES.reduce((sum, c) => sum + c.points, 0);
  const progressPct = (completedChallenges.size / WEEKLY_CHALLENGES.length) * 100;

  const difficultyColor = { "سهل": "bg-emerald-100 text-emerald-700", "متوسط": "bg-amber-100 text-amber-700", "صعب": "bg-red-100 text-red-700" };

  return (
    <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-br from-[#1B6B35] to-[#2D8A4E] p-6 text-white">
        <div className="flex items-center gap-3 mb-4">
          <div className="h-10 w-10 rounded-2xl bg-white/20 flex items-center justify-center">
            <Trophy className="h-5 w-5 text-yellow-300" />
          </div>
          <div>
            <h3 className="text-xl font-black">التحديات الأسبوعية</h3>
            <p className="text-white/70 text-xs font-bold">الأسبوع {getWeekNumber()} من {new Date().getFullYear()}</p>
          </div>
        </div>

        {/* Countdown */}
        <div className="bg-black/20 rounded-2xl p-4 mb-4">
          <p className="text-white/60 text-xs font-bold mb-2 flex items-center gap-1"><Timer className="h-3 w-3" /> ينتهي التحدي خلال</p>
          <div className="grid grid-cols-4 gap-2">
            {[
              { val: timeLeft.days, label: "يوم" },
              { val: timeLeft.hours, label: "ساعة" },
              { val: timeLeft.minutes, label: "دقيقة" },
              { val: timeLeft.seconds, label: "ثانية" },
            ].map(({ val, label }) => (
              <div key={label} className="text-center bg-black/20 rounded-xl p-2">
                <p className="text-2xl font-black">{String(val).padStart(2, "0")}</p>
                <p className="text-white/60 text-xs">{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Progress */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-bold">
            <span>{completedChallenges.size}/{WEEKLY_CHALLENGES.length} مكتمل</span>
            <span className="text-yellow-300">{totalPoints} نقطة من {maxPoints}</span>
          </div>
          <Progress value={progressPct} className="h-2 bg-white/20" />
        </div>
      </div>

      {/* Challenges List */}
      <div className="p-4 space-y-3">
        {WEEKLY_CHALLENGES.map((challenge, i) => {
          const done = completedChallenges.has(challenge.id);
          return (
            <motion.div
              key={challenge.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              onClick={() => handleChallengeClick(challenge)}
              className={`relative flex items-center gap-4 p-4 rounded-2xl cursor-pointer transition-all ${
                done
                  ? "bg-emerald-50 border-2 border-emerald-200"
                  : "bg-slate-50 border-2 border-transparent hover:border-primary/20 hover:bg-primary/5"
              }`}
            >
              <div className="text-3xl">{challenge.emoji}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-black text-slate-800 text-sm truncate">{challenge.title}</h4>
                  <Badge className={`text-xs font-bold border-none shrink-0 ${difficultyColor[challenge.difficulty]}`}>
                    {challenge.difficulty}
                  </Badge>
                </div>
                <p className="text-xs text-slate-500 font-medium truncate">{challenge.description}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                  <span className="text-xs font-black text-yellow-600">{challenge.points} نقطة</span>
                </div>
              </div>
              {done ? (
                <CheckCircle2 className="h-8 w-8 text-emerald-500 shrink-0" />
              ) : (
                <div className="flex flex-col gap-1 shrink-0">
                  <Button
                    size="sm"
                    className="h-7 px-3 rounded-lg text-xs font-black"
                    onClick={(e) => { e.stopPropagation(); handleChallengeClick(challenge); }}
                  >
                    العب <ChevronLeft className="h-3 w-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 px-3 rounded-lg text-xs font-bold border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                    onClick={(e) => markComplete(challenge.id, e)}
                  >
                    تم ✓
                  </Button>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Reward */}
      {completedChallenges.size === WEEKLY_CHALLENGES.length && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mx-4 mb-4 p-6 rounded-2xl bg-gradient-to-br from-yellow-400 to-amber-500 text-white text-center"
        >
          <Award className="h-12 w-12 mx-auto mb-2 fill-white" />
          <h4 className="text-xl font-black mb-1">أنجزت جميع التحديات! 🎉</h4>
          <p className="text-white/90 text-sm font-bold">حصلت على وسام "فارس الأسبوع" وإجمالي {maxPoints} نقطة</p>
        </motion.div>
      )}
    </div>
  );
}
