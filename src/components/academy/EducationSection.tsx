import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen, Play, FileText, CheckCircle, Lock, Crown,
  Sparkles, GraduationCap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  EDUCATIONAL_STAGES,
  EDUCATIONAL_SUBJECTS_BY_STAGE,
  SUBSCRIPTION_PLANS,
  type EducationalStage,
  type EducationalSubject
} from "@/data/educationalCourses";

function SubjectCard({ subject, index }: { subject: EducationalSubject; index: number }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`relative rounded-2xl border-2 overflow-hidden bg-card transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5 cursor-pointer group ${subject.color}`}
      onClick={() => setExpanded(e => !e)}
      data-testid={`card-subject-${subject.id}`}
    >
      {/* Subject image */}
      <div className="relative h-36 overflow-hidden">
        <img
          loading="lazy"
          decoding="async"
          src={subject.image}
          alt={subject.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Free / Premium badge — pill with no heavy shadow */}
        <div className="absolute top-2 right-2">
          {subject.isPremium ? (
            <span className="inline-flex items-center gap-1 bg-amber-500/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
              <Crown className="h-2.5 w-2.5" />
              اشتراك
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 bg-emerald-500/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
              <CheckCircle className="h-2.5 w-2.5" />
              مجاني
            </span>
          )}
        </div>

        {/* Accent color bar */}
        <div className={`absolute top-0 left-0 w-1 h-full ${subject.accentColor}`} />
      </div>

      {/* Card body */}
      <div className="p-3">
        <h3 className="font-semibold text-foreground text-sm mb-1 leading-tight">{subject.name}</h3>
        <p className="text-[11px] text-muted-foreground leading-relaxed mb-2.5 line-clamp-2">
          {subject.description}
        </p>

        {/* Stats row */}
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Play className="h-3 w-3 text-primary" />
            {subject.videosCount}
          </span>
          <span className="flex items-center gap-1">
            <FileText className="h-3 w-3 text-primary" />
            {subject.exercisesCount}
          </span>
          <span className="flex items-center gap-1">
            <BookOpen className="h-3 w-3 text-primary" />
            {subject.lessonsCount} درس
          </span>
        </div>

        {/* Expanded details */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-3 pt-3 border-t border-border">
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {subject.tags.map(tag => (
                    <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full bg-muted font-medium text-muted-foreground">
                      {tag}
                    </span>
                  ))}
                </div>
                {subject.isPremium ? (
                  <div className="space-y-2">
                    <p className="text-[11px] text-muted-foreground">
                      {subject.freePreviewCount} درس مجاني — باقي المحتوى بالاشتراك
                    </p>
                    <Button size="sm" className="w-full h-9 text-xs rounded-xl bg-amber-500 hover:bg-amber-600 text-white">
                      <Crown className="h-3.5 w-3.5 ml-1.5" />
                      ابدأ مجاناً
                    </Button>
                  </div>
                ) : (
                  <Button size="sm" className="w-full h-9 text-xs rounded-xl bg-primary hover:bg-primary/90 text-white">
                    <Play className="h-3.5 w-3.5 ml-1.5" />
                    ابدأ التعلم
                  </Button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Lock icon hover indicator for premium */}
      {subject.isPremium && !expanded && (
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors rounded-2xl flex items-center justify-center pointer-events-none">
          <Lock className="h-6 w-6 text-white opacity-0 group-hover:opacity-60 transition-opacity drop-shadow-lg" />
        </div>
      )}
    </motion.div>
  );
}

function GradeSelector({
  stage,
  selectedGrade,
  onSelect
}: {
  stage: EducationalStage;
  selectedGrade: string;
  onSelect: (g: string) => void;
}) {
  const stageData = EDUCATIONAL_STAGES.find(s => s.id === stage)!;
  return (
    <div className="flex flex-wrap gap-2 mb-6">
      <button
        onClick={() => onSelect("all")}
        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${selectedGrade === "all" ? "bg-primary text-white" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}
      >
        كل الصفوف
      </button>
      {stageData.grades.map(g => (
        <button
          key={g}
          onClick={() => onSelect(g)}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${selectedGrade === g ? "bg-primary text-white" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}
        >
          {g}
        </button>
      ))}
    </div>
  );
}

export function EducationSection() {
  const [activeStage, setActiveStage] = useState<EducationalStage>("primary");
  const [selectedGrade, setSelectedGrade] = useState("all");
  const subjects = EDUCATIONAL_SUBJECTS_BY_STAGE[activeStage];

  const handleStageChange = (stage: EducationalStage) => {
    setActiveStage(stage);
    setSelectedGrade("all");
  };

  return (
    <section className="py-20 bg-muted/20 border-t border-border" id="education">
      <div className="container mx-auto px-4 md:px-8">

        {/* Section Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-bold mb-4 border border-primary/20">
            <GraduationCap className="h-4 w-4" />
            التعليم المدرسي
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-foreground mb-4">
            من الروضة حتى <span className="text-primary">الثانوية</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
            منهج دراسي متكامل يغطي جميع المراحل والمواد — محتوى مجاني وآخر بإشتراك شهري ميسور.
          </p>
        </div>

        {/* Stage Cards with images */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {EDUCATIONAL_STAGES.map(stage => (
            <button
              key={stage.id}
              onClick={() => handleStageChange(stage.id)}
              data-testid={`button-stage-${stage.id}`}
              className={`relative rounded-2xl overflow-hidden h-32 md:h-40 transition-all border-2 group ${
                activeStage === stage.id
                  ? "border-primary ring-2 ring-primary/30 shadow-xl scale-[1.02]"
                  : "border-border hover:border-primary/40 hover:shadow-lg"
              }`}
            >
              {/* Background image — fully visible, no heavy overlay */}
              <img
                loading="lazy"
                decoding="async"
                src={stage.image}
                alt={stage.label}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />

              {/* Very light scrim only at bottom for legibility */}
              <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-black/50 to-transparent" />

              {/* Active indicator ring */}
              {activeStage === stage.id && (
                <div className="absolute inset-0 border-2 border-primary/80 rounded-2xl pointer-events-none" />
              )}

              {/* Content — small text pinned to bottom */}
              <div className="absolute bottom-0 inset-x-0 p-2.5 text-right">
                <div className="text-base leading-none mb-0.5">{stage.icon}</div>
                <div className="font-semibold text-white text-xs leading-tight">{stage.label}</div>
                <div className="text-[10px] text-white/75 mt-0.5">{stage.grades.length} صفوف</div>
              </div>

              {/* Active checkmark badge */}
              {activeStage === stage.id && (
                <div className="absolute top-2 left-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                  <CheckCircle className="h-3 w-3 text-white" />
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Grade Pills */}
        <GradeSelector stage={activeStage} selectedGrade={selectedGrade} onSelect={setSelectedGrade} />

        {/* Legend */}
        <div className="flex items-center gap-4 mb-8 flex-wrap">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Badge className="bg-emerald-500 hover:bg-emerald-500 text-white text-[10px] px-2 flex items-center gap-1">
              <CheckCircle className="h-3 w-3" />مجاني
            </Badge>
            محتوى مجاني بالكامل
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Badge className="bg-amber-500 hover:bg-amber-500 text-white text-[10px] px-2 flex items-center gap-1">
              <Crown className="h-3 w-3" />اشتراك
            </Badge>
            يتطلب اشتراكاً (عدد دروس مجانية متاحة)
          </div>
          <div className="text-xs text-muted-foreground mr-auto">
            اضغط على أي مادة لعرض التفاصيل
          </div>
        </div>

        {/* Subjects Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeStage}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 mb-16"
          >
            {subjects.map((subject, i) => (
              <SubjectCard key={subject.id} subject={subject} index={i} />
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Subscription Plans */}
        <div className="bg-gradient-to-br from-primary/5 via-background to-secondary/5 rounded-3xl border border-border p-8 md:p-12">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-sm font-bold mb-4 border border-amber-200 dark:border-amber-800">
              <Crown className="h-4 w-4" />
              خطط الاشتراك
            </div>
            <h3 className="text-2xl md:text-3xl font-black mb-3">افتح كل المحتوى التعليمي</h3>
            <p className="text-muted-foreground max-w-xl mx-auto">
              اشترك الآن للوصول إلى أكثر من 2000 درس، 5000 تمرين، ومحاكاة الاختبارات الوزارية لجميع المراحل.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {SUBSCRIPTION_PLANS.map((plan, i) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`relative rounded-2xl p-6 border-2 transition-all ${
                  plan.highlighted
                    ? "border-primary bg-primary text-white shadow-2xl shadow-primary/25 scale-[1.03]"
                    : "border-border bg-card hover:border-primary/40 hover:shadow-lg"
                }`}
                data-testid={`card-plan-${plan.id}`}
              >
                {plan.badge && (
                  <div className="absolute -top-3 right-1/2 translate-x-1/2">
                    <span className={`px-3 py-1 rounded-full text-xs font-black ${plan.highlighted ? "bg-secondary text-white" : "bg-amber-500 text-white"}`}>
                      {plan.badge}
                    </span>
                  </div>
                )}

                <div className="mb-4">
                  <h4 className={`font-black text-lg mb-1 ${plan.highlighted ? "text-white" : "text-foreground"}`}>
                    {plan.name}
                  </h4>
                  <div className="flex items-end gap-1">
                    <span className={`text-4xl font-black ${plan.highlighted ? "text-white" : "text-primary"}`}>
                      {plan.price}
                    </span>
                    <span className={`text-sm mb-1.5 ${plan.highlighted ? "text-white/80" : "text-muted-foreground"}`}>
                      {plan.currency} / {plan.period}
                    </span>
                  </div>
                </div>

                <ul className="space-y-2.5 mb-6">
                  {plan.features.map((f, fi) => (
                    <li key={fi} className={`flex items-start gap-2 text-sm ${plan.highlighted ? "text-white/90" : "text-muted-foreground"}`}>
                      <Sparkles className={`h-4 w-4 mt-0.5 flex-shrink-0 ${plan.highlighted ? "text-secondary" : "text-primary"}`} />
                      {f}
                    </li>
                  ))}
                </ul>

                <Button
                  className={`w-full h-11 font-bold rounded-xl ${
                    plan.highlighted
                      ? "bg-white text-primary hover:bg-white/90"
                      : "bg-primary hover:bg-primary/90 text-white"
                  }`}
                  data-testid={`button-subscribe-${plan.id}`}
                  asChild
                >
                  <a href="/register">اشترك الآن</a>
                </Button>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-8">
            <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
              <CheckCircle className="h-4 w-4 text-emerald-500" />
              المحتوى المجاني متاح دائماً بدون اشتراك — لا يُشترط بطاقة ائتمانية
            </p>
          </div>
        </div>

      </div>
    </section>
  );
}
