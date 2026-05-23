import { Link } from "wouter";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";

interface SectionHeaderProps {
  title: string;
  titleHighlight?: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaHref?: string;
  /** When true, title and subtitle are centered; default is start-aligned */
  centered?: boolean;
  /** Override text color for dark backgrounds */
  dark?: boolean;
}

export function SectionHeader({
  title,
  titleHighlight,
  subtitle,
  ctaLabel,
  ctaHref,
  centered = false,
  dark = false,
}: SectionHeaderProps) {
  const { i18n } = useTranslation();
  const isRtl = i18n.dir() === "rtl";

  return (
    <div
      className={`flex flex-col md:flex-row justify-between items-end mb-16 gap-6 ${
        centered ? "md:flex-col md:items-center md:text-center" : ""
      }`}
    >
      <div className={`${centered ? "max-w-3xl" : "max-w-2xl"}`}>
        <h2
          className={`text-4xl md:text-5xl font-black mb-6 ${
            dark ? "text-white" : "text-primary"
          }`}
        >
          {title}{" "}
          {titleHighlight && (
            <span className="text-secondary">{titleHighlight}</span>
          )}
        </h2>
        {subtitle && (
          <p
            className={`text-xl font-medium ${
              dark ? "text-white/80" : "text-muted-foreground"
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>

      {ctaLabel && ctaHref && (
        <Link href={ctaHref}>
          <Button
            variant="ghost"
            className={`text-xl font-bold group shrink-0 ${
              dark
                ? "text-white hover:text-secondary hover:bg-white/10"
                : "text-primary hover:text-secondary"
            }`}
          >
            {ctaLabel}
            {isRtl ? (
              <ArrowLeft className="ml-2 h-5 w-5 group-hover:-translate-x-1 transition-transform" />
            ) : (
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            )}
          </Button>
        </Link>
      )}
    </div>
  );
}
