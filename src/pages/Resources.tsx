import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { ScoutingLibrary } from "@/components/resources/ScoutingLibrary";
import { InfographicsGallery } from "@/components/resources/InfographicsGallery";
import { AudioEncyclopedia } from "@/components/resources/AudioEncyclopedia";
import { Music } from "lucide-react";

export default function Resources() {
  const { i18n } = useTranslation();
  return (
    <SiteLayout>
      <div className="min-h-screen bg-background pb-20 overflow-x-hidden" dir={i18n.dir()}>
        <section className="relative w-full h-[280px] md:h-[420px] overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
          <img
            loading="eager"
            decoding="async"
            src="/assets/images/مكتبة المعرفة الكشفية.png"
            alt="المكتبة الكشفية"
            className="w-full h-full object-cover object-center absolute inset-0 z-0"
          />
          <div className="absolute bottom-0 inset-x-0 z-20 text-white">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="container px-4 md:px-8 py-8"
            >
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-8 mt-1 bg-secondary rounded-full flex-shrink-0" />
                <div className="max-w-2xl text-shadow-sm">
                  <h1 className="text-2xl md:text-4xl font-black leading-tight drop-shadow-lg">
                    المكتبة <span className="text-secondary">الكشفية</span>
                  </h1>
                  <p className="text-sm md:text-base text-white/90 mt-2 leading-relaxed drop-shadow-md font-medium">
                    منصة شاملة للمراجع والوثائق الكشفية، معرض الإنفوجرافيك، والموارد التعليمية لكافة المهتمين بالحركة الكشفية.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        <div className="container px-4 py-12 space-y-12">
          {/* Infographics Gallery */}
          <InfographicsGallery />

          {/* Scouting Library */}
          <ScoutingLibrary />

          {/* Audio Encyclopedia */}
          <div id="audio" className="space-y-8 pt-8">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-sm">
                <Music className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">الموسوعة الصوتية الكشفية</h2>
                <p className="text-sm text-muted-foreground">المنهج الكشفي مسموعاً لدعم المكفوفين وضعاف البصر ومحبي الاستماع</p>
              </div>
            </div>
            <AudioEncyclopedia />
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}