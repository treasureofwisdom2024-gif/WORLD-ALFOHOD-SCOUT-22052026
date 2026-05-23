import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  FolderOpen, Folder, Images, ChevronDown, ChevronUp, ArrowRight,
  Share2, Copy, Check, X, Loader2, LayoutGrid, Image as ImageIcon
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

/* ─── Types ─────────────────────────────────────────── */
interface InfographicImage {
  id: string;
  title: string;
  url: string;
  filename: string;
}

interface InfographicFolder {
  id: string;
  title: string;
  coverImage: string;
  imageCount: number;
  images: InfographicImage[];
}

/* ─── Share helpers ───────────────────────────────────── */
const SITE_URL = typeof window !== "undefined" ? window.location.origin : "https://alfohod-scouts.com";

function buildShareLinks(image: InfographicImage, siteUrl: string) {
  const imgAbsUrl = `${siteUrl}${image.url}`;
  const caption = `📸 ${image.title} — عالم الفهود الكشفية\n${siteUrl}/resources`;
  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(caption + "\n" + imgAbsUrl)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(imgAbsUrl)}&quote=${encodeURIComponent(caption)}`,
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(caption)}&url=${encodeURIComponent(imgAbsUrl)}`,
    telegram: `https://t.me/share/url?url=${encodeURIComponent(imgAbsUrl)}&text=${encodeURIComponent(caption)}`,
    directUrl: imgAbsUrl,
  };
}

/* ─── ShareButton ───────────────────────────────────── */
function ShareButton({ image }: { image: InfographicImage }) {
  const [copied, setCopied] = useState(false);
  const links = buildShareLinks(image, SITE_URL);

  const copyLink = useCallback(() => {
    navigator.clipboard.writeText(links.directUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [links.directUrl]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          aria-label="مشاركة الصورة"
          className="
            absolute top-2 left-2 z-10
            w-8 h-8 rounded-full
            bg-black/50 backdrop-blur-sm
            text-white flex items-center justify-center
            opacity-0 group-hover:opacity-100
            transition-all duration-200 hover:bg-primary hover:scale-110
          "
        >
          <Share2 className="w-3.5 h-3.5" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-52 rounded-2xl shadow-2xl border-slate-200 p-1">
        <DropdownMenuLabel className="text-xs text-muted-foreground px-3 py-2">
          شارك هذه الصورة عبر
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {/* WhatsApp */}
        <DropdownMenuItem asChild>
          <a href={links.whatsapp} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 cursor-pointer hover:bg-green-50">
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-green-500" xmlns="http://www.w3.org/2000/svg">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            <span className="text-sm font-medium">واتساب</span>
          </a>
        </DropdownMenuItem>

        {/* Facebook */}
        <DropdownMenuItem asChild>
          <a href={links.facebook} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 cursor-pointer hover:bg-blue-50">
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-blue-600" xmlns="http://www.w3.org/2000/svg">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
            </svg>
            <span className="text-sm font-medium">فيسبوك</span>
          </a>
        </DropdownMenuItem>

        {/* Twitter / X */}
        <DropdownMenuItem asChild>
          <a href={links.twitter} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 cursor-pointer hover:bg-slate-50">
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-slate-900" xmlns="http://www.w3.org/2000/svg">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
            <span className="text-sm font-medium">X (تويتر)</span>
          </a>
        </DropdownMenuItem>

        {/* Telegram */}
        <DropdownMenuItem asChild>
          <a href={links.telegram} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 cursor-pointer hover:bg-sky-50">
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-sky-500" xmlns="http://www.w3.org/2000/svg">
              <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
            </svg>
            <span className="text-sm font-medium">تيليجرام</span>
          </a>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        {/* Copy link */}
        <DropdownMenuItem onClick={copyLink}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 cursor-pointer">
          {copied
            ? <Check className="w-4 h-4 text-green-500" />
            : <Copy className="w-4 h-4 text-muted-foreground" />
          }
          <span className="text-sm font-medium">{copied ? "تم النسخ!" : "نسخ الرابط"}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/* ─── Single Folder Card ───────────────────────────── */
function FolderCard({ folder, onClick }: { folder: InfographicFolder, onClick: () => void }) {
  return (
    <motion.button
      layout
      onClick={onClick}
      className="w-full text-right rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-md hover:shadow-xl transition-shadow duration-300 bg-white dark:bg-slate-900 group relative block"
    >
      <div className="relative h-44 overflow-hidden">
        <img
          src={folder.coverImage}
          alt={folder.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute bottom-0 inset-x-0 p-4 flex flex-col justify-end">
          <p className="text-white font-black text-lg leading-tight line-clamp-2">
            {folder.title}
          </p>
          <div className="mt-2 flex items-center gap-2">
            <Badge className="bg-white/20 backdrop-blur text-white border-none text-[10px] font-bold">
              <Images className="w-3 h-3 ml-1" />
              {folder.imageCount} صورة
            </Badge>
          </div>
        </div>
      </div>
    </motion.button>
  );
}

/* ─── Main Gallery Component ────────────────────────── */
export function InfographicsGallery() {
  const { data, isLoading } = useQuery<{ folders: InfographicFolder[] }>({
    queryKey: ["/api/infographics/folders"],
  });

  const folders = data?.folders ?? [];
  const [selectedFolder, setSelectedFolder] = useState<InfographicFolder | null>(null);
  const [lightbox, setLightbox] = useState<InfographicImage | null>(null);

  return (
    <section id="infographics" className="space-y-10 py-12">
      {/* Lightbox for images inside a folder */}
      <Dialog open={!!lightbox} onOpenChange={(o) => !o && setLightbox(null)}>
        <DialogContent className="max-w-4xl p-0 bg-black/95 border-none overflow-hidden rounded-2xl">
          <DialogTitle className="sr-only">{lightbox?.title ?? "عرض الصورة"}</DialogTitle>
          <DialogDescription className="sr-only">صورة من معرض الإنفوجرافيك</DialogDescription>
          <DialogClose className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center">
            <X className="w-4 h-4" />
          </DialogClose>
          {lightbox && (
            <div className="flex flex-col">
              <img
                src={lightbox.url}
                alt={lightbox.title}
                className="w-full max-h-[80vh] object-contain"
              />
              <div className="flex items-center justify-between px-6 py-4 bg-black/60">
                <p className="text-white text-sm font-bold truncate">{lightbox.title}</p>
                <div className="flex gap-2">
                  <ShareButton image={lightbox} />
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Header */}
      {!selectedFolder ? (
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <LayoutGrid className="w-6 h-6" />
              </div>
              <h2 className="text-3xl font-black tracking-tight">معرض الإنفوجرافيك</h2>
            </div>
            <p className="text-muted-foreground text-sm max-w-xl leading-relaxed mr-14">
              محتوى تعليمي مصور يمكنك الاطلاع عليه ومشاركة كل صورة على منصات التواصل الاجتماعي بنقرة واحدة.
            </p>
          </div>
          <Badge variant="outline" className="self-start md:self-auto text-xs font-bold border-primary/30 text-primary px-3 py-1.5">
            <ImageIcon className="w-3.5 h-3.5 ml-1.5" />
            {folders.length} مجموعة متاحة
          </Badge>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-4 bg-muted/30 p-4 rounded-2xl border">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="icon"
              className="rounded-full shrink-0"
              onClick={() => setSelectedFolder(null)}
            >
              <ArrowRight className="w-5 h-5" />
            </Button>
            <div>
              <h3 className="text-xl font-bold">{selectedFolder.title}</h3>
              <p className="text-xs text-muted-foreground">{selectedFolder.imageCount} صورة</p>
            </div>
          </div>
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array(6).fill(0).map((_, i) => (
            <div key={i} className="h-44 rounded-2xl bg-muted animate-pulse" />
          ))}
        </div>
      )}

      {/* Content Area */}
      {!isLoading && (
        <AnimatePresence mode="wait">
          {!selectedFolder ? (
            <motion.div
              key="folders"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
            >
              {folders.map((folder) => (
                <FolderCard
                  key={folder.id}
                  folder={folder}
                  onClick={() => setSelectedFolder(folder)}
                />
              ))}
              {folders.length === 0 && (
                <div className="col-span-full text-center py-20 bg-muted/20 rounded-3xl border-2 border-dashed">
                  <FolderOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-30" />
                  <p className="text-muted-foreground">لا توجد مجلدات إنفوجرافيك بعد</p>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="images"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
            >
              {selectedFolder.images.map((img) => (
                <div key={img.id} className="relative group aspect-square rounded-xl overflow-hidden cursor-pointer shadow-sm border border-slate-200">
                  <img
                    src={img.url}
                    alt={img.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    onClick={() => setLightbox(img)}
                    loading="lazy"
                  />
                  {/* dark overlay on hover */}
                  <div
                    className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3"
                    onClick={() => setLightbox(img)}
                  >
                    <p className="text-white text-xs font-bold line-clamp-2 leading-tight">
                      {img.title}
                    </p>
                  </div>
                  {/* Individual share button */}
                  <ShareButton image={img} />
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </section>
  );
}
