import { motion } from "framer-motion";
import { Link } from "wouter";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";

interface PageHeroProps {
  title: string;
  description?: string;
  image?: string;
  breadcrumbs?: { label: string; href: string }[];
}

export function PageHero({ title, description, image, breadcrumbs = [] }: PageHeroProps) {
  const { t, i18n } = useTranslation();
  const isRtl = i18n.dir() === "rtl";
  const ChevronIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <section className="relative w-full h-[280px] md:h-[420px] overflow-hidden bg-primary/80">
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
      <img
        loading="eager"
        decoding="async"
        src={image || "https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?auto=format&fit=crop&q=80&w=1400"}
        alt={title}
        className="w-full h-full object-cover object-center absolute inset-0 z-0"
      />

      <div className="absolute bottom-0 inset-x-0 z-20 text-white">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="container mx-auto px-4 md:px-8 py-8"
        >
          {/* Breadcrumbs */}
          {breadcrumbs.length > 0 && (
            <nav
              className="flex flex-wrap items-center gap-1.5 text-white/70 text-xs font-bold mb-4 drop-shadow-md"
              dir={isRtl ? "rtl" : "ltr"}
            >
              <Link href="/" className="hover:text-white transition-colors">
                {t("nav.home", "الرئيسية")}
              </Link>
              {breadcrumbs.map((crumb, index) => (
                <div key={crumb.href} className="flex items-center gap-1.5">
                  <ChevronIcon className="h-3 w-3" />
                  {index === breadcrumbs.length - 1 ? (
                    <span className="text-white drop-shadow-sm">{crumb.label}</span>
                  ) : (
                    <Link
                      href={crumb.href}
                      className="hover:text-white transition-colors"
                    >
                      {crumb.label}
                    </Link>
                  )}
                </div>
              ))}
            </nav>
          )}

          {/* Title row */}
          <div
            className={`flex items-start gap-3 ${
              isRtl ? "flex-row-reverse text-right" : ""
            }`}
          >
            <div className="w-1.5 h-8 mt-1 bg-secondary rounded-full flex-shrink-0" />
            <div className="max-w-2xl text-shadow-sm">
              <h1 className="text-2xl md:text-4xl font-black leading-tight tracking-tight drop-shadow-lg">
                {title}
              </h1>
              {description && (
                <p className="text-sm md:text-base text-white/95 mt-2 leading-relaxed drop-shadow-md font-medium">
                  {description}
                </p>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
