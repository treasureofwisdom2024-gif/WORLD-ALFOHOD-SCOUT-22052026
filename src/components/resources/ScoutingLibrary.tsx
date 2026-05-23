import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FileText, BookOpen, Video, 
  BarChart3, Image as ImageIcon, 
  Download, ExternalLink, Search,
  Filter
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";

const CATEGORIES = [
  { id: "all", label: "الكل", icon: Filter },
  { id: "guide", label: "دليل", icon: BookOpen },
  { id: "booklet", label: "كتيب", icon: FileText },
  { id: "video", label: "فيديو", icon: Video },
  { id: "infographic", label: "إنفوجرافيك", icon: ImageIcon },
  { id: "report", label: "تقرير", icon: BarChart3 },
  { id: "visual", label: "وسائل بصرية", icon: ImageIcon },
];

const MOCK_RESOURCES = [
  {
    id: 1,
    title: "دليل المخيمات الخلوية",
    description: "كل ما تحتاجه لتنظيم وإدارة المخيمات الخلوية باحترافية وأمان.",
    category: "guide",
    image: "https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?auto=format&fit=crop&q=80&w=400",
    date: "2024-05-01",
    size: "5.4 MB"
  },
  {
    id: 2,
    title: "موسوعة العقد والربطات",
    description: "شرح مصور لأكثر من 50 عقدة وربطة كشفية أساسية ومتقدمة.",
    category: "booklet",
    image: "https://images.unsplash.com/photo-1517411032315-54ef2cb783bb?auto=format&fit=crop&q=80&w=400",
    date: "2024-04-15",
    size: "3.2 MB"
  },
  {
    id: 3,
    title: "فنون الريادة الكشفية",
    description: "فيديوهات تعليمية حول بناء النماذج الكشفية الكبيرة والجسور.",
    category: "video",
    image: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&q=80&w=400",
    date: "2024-04-10",
    size: "1.5 MB"
  },
  {
    id: 4,
    title: "تقرير الأنشطة العالمية 2024",
    description: "تقرير مفصل حول أبرز الفعاليات والجمبوريات العالمية القادمة.",
    category: "report",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=400",
    date: "2024-01-20",
    size: "2.1 MB"
  }
];

export function ScoutingLibrary() {
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: localData, isLoading: loadingLocal } = useQuery<{ resources: any[] }>({
    queryKey: ["/api/local-resources"],
  });

  const allResources = [...MOCK_RESOURCES, ...(localData?.resources || [])];

  const filteredResources = allResources.filter(res => {
    const matchesTab = activeTab === "all" || res.category === activeTab || res.type === activeTab;
    const matchesSearch = res.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         res.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <section id="library" className="space-y-10 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">مكتبة المعرفة الكشفية</h2>
          <p className="text-muted-foreground max-w-2xl">
            مستودع شامل يضم أفضل الأدلة والمناهج والموارد التعليمية لتطوير المهارات الكشفية والقيادية.
          </p>
        </div>
        
        <div className="relative w-full md:w-72">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="بحث في المكتبة..." 
            className="pr-10 bg-muted/50 border-none focus-visible:ring-primary"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <Tabs defaultValue="all" className="w-full" onValueChange={setActiveTab}>
        <div className="flex items-center justify-between overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide">
          <TabsList className="bg-muted/50 p-1 rounded-xl inline-flex">
            {CATEGORIES.map(cat => (
              <TabsTrigger 
                key={cat.id} 
                value={cat.id}
                className="rounded-lg px-4 py-2 data-[state=active]:bg-primary data-[state=active]:text-white transition-all gap-2"
              >
                <cat.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{cat.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {loadingLocal && (
            Array(3).fill(0).map((_, i) => (
              <div key={i} className="h-[450px] w-full rounded-2xl bg-muted animate-pulse" />
            ))
          )}
          <AnimatePresence mode="popLayout">
            {filteredResources.map((res, idx) => (
              <motion.div
                key={res.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, delay: idx * 0.05 }}
              >
                <Card className="h-full group hover:shadow-2xl transition-all duration-500 border-none bg-white dark:bg-slate-900 overflow-hidden flex flex-col shadow-lg shadow-primary/5">
                  <div className="relative h-60 overflow-hidden">
                    <img 
                      src={res.image} 
                      alt={res.title} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="absolute top-4 right-4">
                      <Badge className="bg-primary/90 backdrop-blur-md text-white border-none font-bold px-3 py-1">
                        {CATEGORIES.find(c => c.id === res.category || c.id === res.type)?.label || res.category}
                      </Badge>
                    </div>
                  </div>
                  
                  <CardHeader className="flex-1 pb-2">
                    <CardTitle className="text-xl font-black group-hover:text-primary transition-colors line-clamp-1 leading-tight">
                      {res.title}
                    </CardTitle>
                    <CardDescription className="line-clamp-2 text-sm font-medium leading-relaxed opacity-80">
                      {res.description}
                    </CardDescription>
                  </CardHeader>
                  
                  <CardContent className="pt-0">
                    <div className="flex items-center justify-between text-xs font-bold text-muted-foreground/60 mb-6">
                      <span className="flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5" />
                        {res.size || "تحميل مباشر"}
                      </span>
                      <span>{res.date || "2026"}</span>
                    </div>
                    
                    <div className="flex gap-3">
                      <Button className="flex-1 gap-2 bg-primary hover:bg-primary/90 font-bold rounded-xl h-11 shadow-lg shadow-primary/20">
                        <Download className="w-4 h-4" />
                        تحميل المحتوى
                      </Button>
                      <Button variant="outline" size="icon" className="shrink-0 border-slate-200 hover:bg-slate-50 rounded-xl h-11 w-11">
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        
        {filteredResources.length === 0 && (
          <div className="text-center py-20 bg-muted/20 rounded-3xl border-2 border-dashed border-muted">
            <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
            <h3 className="text-xl font-bold">لم يتم العثور على نتائج</h3>
            <p className="text-muted-foreground mt-2">حاول تجربة كلمات بحث أخرى أو تغيير التصنيف</p>
            <Button 
              variant="link" 
              className="mt-4 text-primary"
              onClick={() => {setSearchQuery(""); setActiveTab("all")}}
            >
              إعادة تعيين الفلاتر
            </Button>
          </div>
        )}
      </Tabs>
    </section>
  );
}
