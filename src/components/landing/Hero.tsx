import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight } from "lucide-react";
import heroImg from "@/assets/images/hero.webp";

export function Hero() {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.dir() === "rtl";

  return (
    <section className="relative min-h-[90vh] flex items-end overflow-hidden bg-primary text-white">
      {/* الخلفية */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent z-10" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-transparent z-10" />
        <img
          src={heroImg}
          alt={t('home.hero.title1')}
          className="w-full h-full object-cover object-center opacity-100"
          loading="eager"
          decoding="async"
          fetchPriority="high"
        />
      </div>

      {/* الحاوية - أضفنا ps-6 و pe-6 للهامش الداخلي للداخل */}
      <div className="container relative z-20 mx-auto px-4 md:px-8 pt-48 pb-16 md:pt-80 md:pb-20 ps-6 pe-6">
        <div className="max-w-lg">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <span className="inline-block px-3 py-1 rounded-full bg-secondary/80 backdrop-blur-sm text-white border border-secondary/50 text-[11px] md:text-xs font-bold mb-4 shadow-sm">
              {t('home.hero.badge')}
            </span>

            {/* تم تقليل الخط قليلاً في الموبايل لضمان عدم القص */}
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-black leading-[1.2] mb-4 drop-shadow-xl text-white break-words">
              {t('home.hero.title1')} <span className="text-secondary drop-shadow-md">{t('home.hero.title2')}</span>
              <br />
              {t('home.hero.title3')}
            </h1>

            <p className="text-sm md:text-base text-white/95 leading-relaxed mb-8 font-medium drop-shadow-md max-w-md">
              {t('home.hero.subtitle')}
            </p>

            {/* الأزرار متجاوبة: عمودية في الموبايل وأفقية في الشاشات الكبيرة */}
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <Button size="default" className="h-12 px-6 text-base font-bold bg-secondary text-white hover:bg-secondary/90 rounded-full shadow-lg group w-full sm:w-auto">
                {t('home.hero.ctaJoin')}
                {isRtl ? (
                  <ArrowLeft className="ml-2 h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                ) : (
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                )}
              </Button>
              <Button size="default" variant="outline" className="h-12 px-6 text-base font-bold rounded-full border-white/40 hover:bg-white/10 text-white backdrop-blur-sm shadow-lg w-full sm:w-auto">
                {t('home.hero.ctaExplore')}
              </Button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* عنصر تدرج لوني جمالي */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent z-20"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 1 }}
      />
    </section>
  );
}