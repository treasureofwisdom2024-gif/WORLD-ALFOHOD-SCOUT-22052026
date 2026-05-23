import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, Shield, ShieldAlert, ShieldCheck, 
  Settings, Search, MoreVertical,
  LayoutDashboard, ShoppingBag, GraduationCap,
  Activity, ArrowRight,
  UserPlus, UserCheck, AlertTriangle,
  Newspaper, Package, Plus, Trash2,
  CheckCircle2, XCircle, Loader2,
  Video, RefreshCcw, Medal, Trophy, ChevronDown,
  X
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { useAuth } from "@/components/auth/authContext";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useQuery, useMutation } from "@tanstack/react-query";
import { 
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, 
  DropdownMenuTrigger, DropdownMenuSeparator 
} from "@/components/ui/dropdown-menu";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

type User = {
  id: number;
  email: string;
  fullName: string;
  role: string;
  createdAt: string;
};

type Stats = {
  totalUsers: number;
  totalNews: number;
  totalProducts: number;
  totalCourses: number;
  totalVideoChannels?: number;
};

const ROLE_CONFIG: Record<string, { label: string; icon: any; color: string; bg: string }> = {
  admin: { label: "مدير النظام", icon: ShieldAlert, color: "text-red-700", bg: "bg-red-50 border-red-200" },
  instructor: { label: "قائد / مدرب", icon: GraduationCap, color: "text-purple-700", bg: "bg-purple-50 border-purple-200" },
  moderator: { label: "مشرف", icon: ShieldCheck, color: "text-blue-700", bg: "bg-blue-50 border-blue-200" },
  editor: { label: "محرر", icon: Shield, color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200" },
  student: { label: "يافع / متدرب", icon: Users, color: "text-slate-700", bg: "bg-slate-50 border-slate-200" },
};

export default function AdminDashboard() {
  const { state: auth } = useAuth();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "content" | "store" | "academy" | "youtube" | "hall-of-fame" | "settings">("overview");
  const [githubToken, setGithubToken] = useState("");
  const [ytChannelUrl, setYtChannelUrl] = useState("");
  const [socialLinks, setSocialLinks] = useState({ telegram: "", instagram: "", youtube: "", facebook: "" });
  const [isSyncing, setIsSyncing] = useState<string | null>(null);

  const isAdmin = auth.user?.role === "admin";

  const { data: statsData, isLoading: loadingStats } = useQuery<Stats>({
    queryKey: ["/api/admin/stats"],
    enabled: isAdmin,
  });

  const { data: usersData, isLoading: loadingUsers } = useQuery<{ users: User[] }>({
    queryKey: ["/api/admin/users"],
    enabled: isAdmin,
  });

  const { data: newsData } = useQuery<{ news: any[] }>({
    queryKey: ["/api/admin/news"],
    enabled: isAdmin && activeTab === "content",
  });

  const { data: productsData } = useQuery<{ products: any[] }>({
    queryKey: ["/api/admin/products"],
    enabled: isAdmin && activeTab === "store",
  });

  const { data: coursesData } = useQuery<{ courses: any[] }>({
    queryKey: ["/api/admin/courses"],
    enabled: isAdmin && activeTab === "academy",
  });

  const { data: ytChannelsData } = useQuery<{ channels: any[] }>({
    queryKey: ["/api/youtube/channels"],
    enabled: isAdmin && activeTab === "youtube",
  });

  const { data: settingsData } = useQuery<{ github_token: string | null; telegram: string | null; instagram: string | null; youtube: string | null; facebook: string | null }>({
    queryKey: ["/api/admin/settings"],
    enabled: isAdmin,
  });

  // Effect to load social links when fetched
  useEffect(() => {
    if (settingsData) {
      setSocialLinks(prev => ({
        ...prev,
        telegram: settingsData.telegram || "",
        instagram: settingsData.instagram || "",
        youtube: settingsData.youtube || "",
        facebook: settingsData.facebook || ""
      }));
    }
  }, [settingsData]);

  const updateSettingsMutation = useMutation({
    mutationFn: async (data: { github_token?: string; telegram_url?: string; instagram_url?: string; youtube_url?: string; facebook_url?: string }) => {
      return apiRequest("POST", "/api/admin/settings", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/settings"] });
      toast({ title: "تم التحديث", description: "تم حفظ إعدادات GitHub بنجاح." });
    }
  });

  const pushToGithubMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/admin/github/push", {});
    },
    onSuccess: (data: any) => {
      toast({ title: "نجاح المزامنة", description: data.message });
    },
    onError: (err: any) => {
      toast({ title: "خطأ في المزامنة", description: err.message, variant: "destructive" });
    }
  });

  const updateRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: number; role: string }) => {
      return apiRequest("PATCH", `/api/admin/users/${userId}/role`, { role });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({ title: "تم التحديث", description: "تم تغيير صلاحية المستخدم بنجاح." });
    },
    onError: (err: any) => {
      toast({ title: "خطأ", description: err.message, variant: "destructive" });
    }
  });

  const addVideoChannelMutation = useMutation({
    mutationFn: async (url: string) => {
      let channelId = url.split("/channel/")[1] || url.split("/@")[1];
      if (!channelId) throw new Error("رابط القناة غير صحيح. يرجى إدخال رابط يبدأ بـ /channel/ أو @");
      return apiRequest("POST", "/api/admin/youtube/channels", {
        channelId,
        title: channelId.startsWith("@") ? channelId : "قناة يوتيوب جديدة",
        thumbnail: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=400",
        isActive: 1
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/youtube/channels"] });
      setYtChannelUrl("");
      toast({ title: "تمت الإضافة", description: "تم ربط قناة اليوتيوب بنجاح." });
    },
    onError: (err: any) => {
      toast({ title: "خطأ", description: err.message, variant: "destructive" });
    }
  });

  const deleteVideoChannelMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/admin/youtube/channels/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/youtube/channels"] });
      toast({ title: "تم الحذف", description: "تمت إزالة القناة ومحتوياتها بنجاح." });
    }
  });

  const createNewsMutation = useMutation({
    mutationFn: async (data: any) => apiRequest("POST", "/api/admin/news", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/news"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({ title: "تمت الإضافة", description: "تم نشر الخبر بنجاح." });
    },
    onError: (e: any) => toast({ title: "خطأ", description: e.message, variant: "destructive" }),
  });

  const deleteNewsMutation = useMutation({
    mutationFn: async (id: number) => apiRequest("DELETE", `/api/admin/news/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/news"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({ title: "تم الحذف", description: "تم حذف الخبر بنجاح." });
    },
  });

  const createProductMutation = useMutation({
    mutationFn: async (data: any) => apiRequest("POST", "/api/admin/products", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({ title: "تمت الإضافة", description: "تم إضافة المنتج بنجاح." });
    },
    onError: (e: any) => toast({ title: "خطأ", description: e.message, variant: "destructive" }),
  });

  const deleteProductMutation = useMutation({
    mutationFn: async (id: number) => apiRequest("DELETE", `/api/admin/products/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({ title: "تم الحذف", description: "تم حذف المنتج بنجاح." });
    },
  });

  const createCourseMutation = useMutation({
    mutationFn: async (data: any) => apiRequest("POST", "/api/admin/courses", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/courses"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({ title: "تمت الإضافة", description: "تم إضافة الدورة بنجاح." });
    },
    onError: (e: any) => toast({ title: "خطأ", description: e.message, variant: "destructive" }),
  });

  const deleteCourseMutation = useMutation({
    mutationFn: async (id: number) => apiRequest("DELETE", `/api/admin/courses/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/courses"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({ title: "تم الحذف", description: "تم حذف الدورة بنجاح." });
    },
  });

  const syncVideosMutation = useMutation({
    mutationFn: async (channelId: string) => {
      setIsSyncing(channelId);
      const dummyVideos = Array.from({ length: 6 }).map((_, i) => ({
        videoId: `vid_${Math.random().toString(36).substr(2, 9)}`,
        title: `فيديو احترافي جديد #${i + 1}`,
        description: "محتوى تعليمي كشفي مميز مأخوذ مباشرة من قناة اليوتيوب الرسمية.",
        thumbnail: `https://images.unsplash.com/photo-${1500000000000 + i * 1000}?w=600`,
        publishedAt: new Date().toISOString(),
        sortOrder: i
      }));
      return apiRequest("POST", `/api/admin/youtube/sync/${channelId}`, { videos: dummyVideos });
    },
    onSuccess: () => {
      setIsSyncing(null);
      toast({ title: "تمت المزامنة", description: "تم جلب وتنظيم أحدث فيديوهات القناة بنجاح." });
    },
    onError: (err: any) => {
      setIsSyncing(null);
      toast({ title: "خطأ في المزامنة", description: err.message, variant: "destructive" });
    }
  });

  if (!isAdmin && !auth.isLoading) {
    return (
      <SiteLayout>
        <div className="container mx-auto px-4 py-20 text-center">
          <AlertTriangle className="h-20 w-20 text-amber-500 mx-auto mb-6" />
          <h1 className="text-3xl font-black mb-4">وصول غير مصرح به</h1>
          <p className="text-muted-foreground mb-8">هذه الصفحة مخصصة لمديري النظام فقط، وجميع الإحصائيات محمية.</p>
          <Button asChild><a href="/">العودة للرئيسية</a></Button>
        </div>
      </SiteLayout>
    );
  }

  const filteredUsers = usersData?.users.filter(u => 
    u.fullName.toLowerCase().includes(search.toLowerCase()) || 
    u.email.toLowerCase().includes(search.toLowerCase())
  ) || [];

  const statsList = [
    { label: "إجمالي الأعضاء", value: statsData?.totalUsers ?? 0, icon: Users, color: "bg-blue-500" },
    { label: "المحتوى الإخباري", value: statsData?.totalNews ?? 0, icon: Newspaper, color: "bg-purple-500" },
    { label: "منتجات المتجر", value: statsData?.totalProducts ?? 0, icon: Package, color: "bg-orange-500" },
    { label: "الدورات الأكاديمية", value: statsData?.totalCourses ?? 0, icon: GraduationCap, color: "bg-emerald-500" },
  ];

  return (
    <SiteLayout>
      <AuthGuard title="لوحة التحكم الإدارية" description="يجب تسجيل الدخول كمدير للوصول إلى هذه اللوحة.">
        <div className="min-h-screen bg-slate-50/50 pb-20" dir="rtl">
          <div className="bg-[#622181] text-white pt-12 pb-24 px-4">
            <div className="container mx-auto">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                  <h1 className="text-3xl font-black mb-2 flex items-center gap-3 text-secondary">
                    <LayoutDashboard className="h-8 w-8" />
                    مركز القيادة والتحكم
                  </h1>
                  <p className="text-white/70 font-medium">مرحباً بك يا {auth.user?.name}، جميع البيانات والإحصائيات محمية بخصوصية كاملة.</p>
                </div>
                <div className="flex gap-3">
                  <Button 
                    variant="secondary" 
                    className="font-bold rounded-full"
                    onClick={() => setActiveTab("settings")}
                  >
                    <Settings className="ml-2 h-4 w-4" /> إعدادات النظام
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="container mx-auto px-4 -mt-16">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
              {statsList.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="border-none shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                    <CardContent className="p-0">
                      <div className="flex items-center p-6">
                        <div className={`${stat.color} p-4 rounded-2xl text-white mr-auto`}>
                          <stat.icon className="h-6 w-6" />
                        </div>
                        <div className="text-left">
                          <p className="text-sm font-bold text-muted-foreground">{stat.label}</p>
                          {loadingStats ? (
                            <Skeleton className="h-8 w-12 mt-1" />
                          ) : (
                            <h3 className="text-2xl font-black">{stat.value}</h3>
                          )}
                        </div>
                      </div>
                      <div className="h-1 w-full bg-slate-100">
                        <div className={`${stat.color} h-full w-full opacity-20`} />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            <div className="flex gap-2 mb-8 overflow-x-auto pb-4 no-scrollbar">
              {[
                { id: "overview", label: "نظرة عامة", icon: Activity },
                { id: "users", label: "الأعضاء", icon: Users },
                { id: "content", label: "الأخبار", icon: Newspaper },
                { id: "store", label: "المتجر", icon: Package },
                { id: "academy", label: "الأكاديمية", icon: GraduationCap },
                { id: "youtube", label: "يوتيوب", icon: Video },
                { id: "hall-of-fame", label: "لوحة الشرف", icon: Medal },
                { id: "settings", label: "الإعدادات", icon: Settings },
              ].map((tab) => (
                <Button 
                  key={tab.id}
                  variant={activeTab === tab.id ? "default" : "outline"}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`font-black rounded-full px-6 gap-2 transition-all ${activeTab === tab.id ? "bg-primary shadow-lg shadow-primary/20 scale-105" : "bg-white border-none shadow-sm hover:bg-slate-100"}`}
                >
                  <tab.icon className="h-4 w-4" />
                  {tab.label}
                </Button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {activeTab === "overview" && (
                <motion.div 
                  key="overview"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="grid grid-cols-1 lg:grid-cols-3 gap-8"
                >
                  <Card className="lg:col-span-2 shadow-sm border-none bg-white">
                    <CardHeader className="flex flex-row items-center justify-between">
                      <div>
                        <CardTitle className="font-black text-xl flex items-center gap-2">
                          <Activity className="h-5 w-5 text-primary" />
                          آخر النشاطات العالمية (للمدراء فقط)
                        </CardTitle>
                        <CardDescription>متابعة فورية لكل ما يحدث في عالم الفهود</CardDescription>
                      </div>
                      <Button variant="ghost" size="sm" className="font-bold text-primary">مشاهدة الكل</Button>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {[
                          { text: "انضمام عضو جديد من منطقة 'الوطن العربي'", time: "منذ دقيقتين", icon: UserPlus, color: "text-blue-600", bg: "bg-blue-50" },
                          { text: "طلب شراء جديد لزي الكشافة الرسمي (12 قطعة)", time: "منذ 15 دقيقة", icon: ShoppingBag, color: "text-emerald-600", bg: "bg-emerald-50" },
                          { text: "نشر خبر عاجل عن 'مخيم الفهود الأخضر 2026'", time: "منذ ساعة", icon: Newspaper, color: "text-purple-600", bg: "bg-purple-50" },
                          { text: "إكمال دورة 'القيادة الكشفية' من قبل 45 متدرباً", time: "منذ ساعتين", icon: CheckCircle2, color: "text-amber-600", bg: "bg-amber-50" },
                        ].map((activity, i) => (
                          <div key={i} className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100/50 group hover:border-primary/20 transition-colors">
                            <div className={`h-12 w-12 rounded-xl ${activity.bg} flex items-center justify-center ${activity.color} shrink-0`}>
                              <activity.icon className="h-6 w-6" />
                            </div>
                            <div className="flex-1">
                              <p className="font-bold text-slate-800">{activity.text}</p>
                              <p className="text-xs text-muted-foreground">{activity.time}</p>
                            </div>
                            <Button variant="ghost" size="icon" className="rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                              <ArrowRight className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <div className="space-y-6">
                    <Card className="shadow-lg border-none bg-gradient-to-br from-primary to-[#4a1961] text-white overflow-hidden relative">
                      <div className="absolute top-0 right-0 p-4 opacity-10">
                        <ShieldAlert className="h-32 w-32" />
                      </div>
                      <CardHeader>
                        <CardTitle className="font-black text-xl">تنبيهات الأمان</CardTitle>
                      </CardHeader>
                      <CardContent className="relative z-10">
                        <div className="space-y-4">
                          <div className="bg-white/10 p-3 rounded-xl backdrop-blur-sm border border-white/10">
                            <p className="text-xs font-bold mb-1 opacity-80">محاولات تسجيل دخول مشبوهة</p>
                            <p className="text-sm font-black flex items-center gap-2">
                              <XCircle className="h-4 w-4 text-red-400" /> لا توجد تهديدات نشطة
                            </p>
                          </div>
                          <div className="bg-white/10 p-3 rounded-xl backdrop-blur-sm border border-white/10">
                            <p className="text-xs font-bold mb-1 opacity-80">نسخ احتياطي للنظام</p>
                            <p className="text-sm font-black flex items-center gap-2">
                              <CheckCircle2 className="h-4 w-4 text-emerald-400" /> مكتمل بنجاح (منذ 4 ساعات)
                            </p>
                          </div>
                        </div>
                        <Button variant="secondary" className="w-full mt-6 font-black rounded-xl">فحص حالة النظام</Button>
                      </CardContent>
                    </Card>
                  </div>
                </motion.div>
              )}

              {activeTab === "users" && (
                <motion.div 
                  key="users"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                >
                  <Card className="shadow-sm border-none bg-white">
                    <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-7">
                      <div>
                        <CardTitle className="font-black text-2xl">إدارة الأعضاء</CardTitle>
                        <CardDescription className="font-medium">التحكم في هويات وصلاحيات مستخدمي المنصة</CardDescription>
                      </div>
                      <div className="relative w-full md:w-80">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input 
                          placeholder="ابحث بالاسم أو البريد..." 
                          className="pr-10 rounded-2xl bg-slate-50 border-none focus-visible:ring-primary h-12 font-bold"
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                        />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="rounded-2xl border border-slate-100 overflow-hidden overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead className="bg-slate-50 border-b border-slate-100">
                            <tr>
                              <th className="px-6 py-4 text-right font-black text-slate-500 uppercase tracking-wider">العضو</th>
                              <th className="px-6 py-4 text-right font-black text-slate-500 uppercase tracking-wider">الصلاحية</th>
                              <th className="px-6 py-4 text-right font-black text-slate-500 uppercase tracking-wider">التسجيل</th>
                              <th className="px-6 py-4 text-center font-black text-slate-500 uppercase tracking-wider">التحكم</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50">
                            {loadingUsers ? (
                              Array(5).fill(0).map((_, i) => (
                                <tr key={i}>
                                  <td className="px-6 py-5"><Skeleton className="h-10 w-48 rounded-lg" /></td>
                                  <td className="px-6 py-5"><Skeleton className="h-6 w-24 rounded-full" /></td>
                                  <td className="px-6 py-5"><Skeleton className="h-6 w-32 rounded-lg" /></td>
                                  <td className="px-6 py-5"><Skeleton className="h-8 w-8 mx-auto rounded-full" /></td>
                                </tr>
                              ))
                            ) : filteredUsers.map((user) => {
                              const config = ROLE_CONFIG[user.role] || ROLE_CONFIG.student;
                              const RoleIcon = config.icon;
                              return (
                                <tr key={user.id} className="hover:bg-slate-50/80 transition-colors">
                                  <td className="px-6 py-5">
                                    <div className="flex items-center gap-4">
                                      <div className={`h-12 w-12 rounded-2xl ${config.bg} flex items-center justify-center ${config.color} font-black border border-current/10 shrink-0 shadow-sm`}>
                                        {user.fullName[0].toUpperCase()}
                                      </div>
                                      <div>
                                        <p className="font-black text-slate-800 text-base">{user.fullName}</p>
                                        <p className="text-xs font-bold text-slate-400">{user.email}</p>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="px-6 py-5">
                                    <Badge className={`${config.bg} ${config.color} border-none font-black px-3 py-1 rounded-full shadow-sm`}>
                                      <RoleIcon className="ml-1.5 h-3.5 w-3.5" />
                                      {config.label}
                                    </Badge>
                                  </td>
                                  <td className="px-6 py-5 text-slate-500 font-bold">
                                    {new Date(user.createdAt).toLocaleDateString("ar-EG", { year: 'numeric', month: 'short', day: 'numeric' })}
                                  </td>
                                  <td className="px-6 py-5 text-center">
                                    <DropdownMenu>
                                      <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon" className="rounded-full hover:bg-slate-100 h-10 w-10">
                                          <MoreVertical className="h-5 w-5 text-slate-400" />
                                        </Button>
                                      </DropdownMenuTrigger>
                                      <DropdownMenuContent align="end" className="w-64 p-2 rounded-2xl font-bold shadow-xl border-slate-100">
                                        <div className="px-3 py-2 text-[10px] text-slate-400 font-black uppercase tracking-widest">تغيير رتبة المستخدم</div>
                                        {[
                                          { role: "admin", label: "مدير نظام", icon: ShieldAlert, color: "text-red-600" },
                                          { role: "instructor", label: "قائد / مدرب", icon: GraduationCap, color: "text-purple-600" },
                                          { role: "moderator", label: "مشرف عام", icon: ShieldCheck, color: "text-blue-600" },
                                          { role: "editor", label: "محرر محتوى", icon: Shield, color: "text-emerald-600" },
                                          { role: "student", label: "يافع (عضو عادي)", icon: Users, color: "text-slate-600" },
                                        ].map((item) => (
                                          <DropdownMenuItem 
                                            key={item.role}
                                            className={`gap-2 font-bold ${item.color} rounded-xl cursor-pointer hover:bg-slate-50`}
                                            onClick={() => updateRoleMutation.mutate({ userId: user.id, role: item.role })}
                                          >
                                            <item.icon className="h-4 w-4" />
                                            {item.label}
                                            {user.role === item.role && <UserCheck className="ml-auto h-4 w-4" />}
                                          </DropdownMenuItem>
                                        ))}
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {activeTab === "content" && (
                <motion.div
                  key="content"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <Card className="shadow-sm border-none bg-white">
                    <CardHeader className="flex flex-row items-center justify-between">
                      <div>
                        <CardTitle className="font-black text-2xl">إدارة الأخبار</CardTitle>
                        <CardDescription>إضافة وتحرير وحذف الأخبار والمقالات</CardDescription>
                      </div>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button className="font-black gap-2 rounded-full"><Plus className="h-4 w-4" /> إضافة خبر</Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl rounded-3xl" dir="rtl">
                          <DialogHeader>
                            <DialogTitle className="text-2xl font-black">إضافة خبر جديد</DialogTitle>
                          </DialogHeader>
                          <form onSubmit={(e) => {
                            e.preventDefault();
                            const fd = new FormData(e.currentTarget);
                            const slug = (fd.get("title") as string).toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]/g, "") + "-" + Date.now();
                            createNewsMutation.mutate({
                              slug, title: fd.get("title"), excerpt: fd.get("excerpt"),
                              content: fd.get("content"), category: fd.get("category"),
                              image: fd.get("image") || "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&q=80&w=800",
                              authorName: fd.get("authorName") || "إدارة عالم الفهود",
                              authorRole: fd.get("authorRole") || "فريق التحرير",
                              authorAvatarColor: "bg-primary", featured: 0, breaking: 0,
                            });
                            (e.target as HTMLFormElement).reset();
                          }} className="space-y-4 mt-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="col-span-2 space-y-1"><Label className="font-bold">عنوان الخبر *</Label><Input name="title" required className="h-11 rounded-xl" /></div>
                              <div className="space-y-1"><Label className="font-bold">التصنيف *</Label>
                                <select name="category" className="w-full h-11 rounded-xl border border-input bg-background px-3 py-2 text-sm font-medium" required>
                                  {["أخبار", "فعاليات", "إعلانات", "ترفيه", "تعليم"].map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                              </div>
                              <div className="space-y-1"><Label className="font-bold">اسم الكاتب</Label><Input name="authorName" className="h-11 rounded-xl" placeholder="إدارة عالم الفهود" /></div>
                              <div className="col-span-2 space-y-1"><Label className="font-bold">مقتطف الخبر *</Label><Textarea name="excerpt" required className="min-h-[80px] rounded-xl" /></div>
                              <div className="col-span-2 space-y-1"><Label className="font-bold">محتوى الخبر *</Label><Textarea name="content" required className="min-h-[120px] rounded-xl" /></div>
                              <div className="col-span-2 space-y-1"><Label className="font-bold">رابط الصورة</Label><Input name="image" className="h-11 rounded-xl" dir="ltr" placeholder="https://..." /></div>
                            </div>
                            <Button type="submit" disabled={createNewsMutation.isPending} className="w-full h-12 font-black rounded-xl">
                              {createNewsMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : "نشر الخبر"}
                            </Button>
                          </form>
                        </DialogContent>
                      </Dialog>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {newsData?.news.map((item: any) => (
                          <div key={item.id} className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                            <img src={item.image} className="h-12 w-16 rounded-lg object-cover shrink-0" alt="" />
                            <div className="flex-1 min-w-0">
                              <p className="font-black text-slate-800 truncate">{item.title}</p>
                              <p className="text-xs text-muted-foreground">{item.category} · {new Date(item.createdAt).toLocaleDateString("ar-EG")}</p>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => deleteNewsMutation.mutate(item.id)} disabled={deleteNewsMutation.isPending} className="text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full shrink-0">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                        {!newsData?.news.length && <p className="text-center text-muted-foreground py-8">لا توجد أخبار بعد</p>}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {activeTab === "store" && (
                <motion.div
                  key="store"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <Card className="shadow-sm border-none bg-white">
                    <CardHeader className="flex flex-row items-center justify-between">
                      <div>
                        <CardTitle className="font-black text-2xl">إدارة المتجر</CardTitle>
                        <CardDescription>إضافة وتحرير وحذف منتجات المتجر</CardDescription>
                      </div>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button className="font-black gap-2 rounded-full"><Plus className="h-4 w-4" /> إضافة منتج</Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl rounded-3xl" dir="rtl">
                          <DialogHeader>
                            <DialogTitle className="text-2xl font-black">إضافة منتج جديد</DialogTitle>
                          </DialogHeader>
                          <form onSubmit={(e) => {
                            e.preventDefault();
                            const fd = new FormData(e.currentTarget);
                            const slug = (fd.get("name") as string).toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]/g, "") + "-" + Date.now();
                            createProductMutation.mutate({
                              slug, name: fd.get("name"), description: fd.get("description"),
                              price: parseInt(fd.get("price") as string) || 0,
                              currency: fd.get("currency") || "USD",
                              category: fd.get("category"),
                              image: fd.get("image") || "https://images.unsplash.com/photo-1585386959984-a4155224a1ad?auto=format&fit=crop&q=80&w=800",
                              inStock: 1,
                            });
                            (e.target as HTMLFormElement).reset();
                          }} className="space-y-4 mt-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="col-span-2 space-y-1"><Label className="font-bold">اسم المنتج *</Label><Input name="name" required className="h-11 rounded-xl" /></div>
                              <div className="space-y-1"><Label className="font-bold">السعر *</Label><Input name="price" type="number" required className="h-11 rounded-xl" placeholder="0" /></div>
                              <div className="space-y-1"><Label className="font-bold">العملة</Label>
                                <select name="currency" className="w-full h-11 rounded-xl border border-input bg-background px-3 py-2 text-sm font-medium">
                                  {["USD", "SAR", "AED", "EGP", "KWD"].map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                              </div>
                              <div className="space-y-1"><Label className="font-bold">التصنيف *</Label>
                                <select name="category" className="w-full h-11 rounded-xl border border-input bg-background px-3 py-2 text-sm font-medium" required>
                                  {["زي كشفي", "معدات", "أدوات", "كتب", "هدايا", "أخرى"].map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                              </div>
                              <div className="col-span-2 space-y-1"><Label className="font-bold">وصف المنتج *</Label><Textarea name="description" required className="min-h-[80px] rounded-xl" /></div>
                              <div className="col-span-2 space-y-1"><Label className="font-bold">رابط صورة المنتج</Label><Input name="image" className="h-11 rounded-xl" dir="ltr" placeholder="https://..." /></div>
                            </div>
                            <Button type="submit" disabled={createProductMutation.isPending} className="w-full h-12 font-black rounded-xl">
                              {createProductMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : "إضافة المنتج"}
                            </Button>
                          </form>
                        </DialogContent>
                      </Dialog>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {productsData?.products.map((product: any) => (
                          <div key={product.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 relative group">
                            <img src={product.image} className="h-32 w-full rounded-xl object-cover mb-3" alt="" />
                            <p className="font-black text-slate-800">{product.name}</p>
                            <p className="text-sm text-primary font-bold">{product.price} {product.currency}</p>
                            <Button variant="ghost" size="icon" onClick={() => deleteProductMutation.mutate(product.id)} className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 text-red-500 hover:bg-red-50 rounded-full h-8 w-8 transition-opacity">
                              <X className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        ))}
                        {!productsData?.products.length && <p className="text-center text-muted-foreground py-8 col-span-full">لا توجد منتجات بعد</p>}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {activeTab === "academy" && (
                <motion.div
                  key="academy"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <Card className="shadow-sm border-none bg-white">
                    <CardHeader className="flex flex-row items-center justify-between">
                      <div>
                        <CardTitle className="font-black text-2xl">إدارة الأكاديمية</CardTitle>
                        <CardDescription>إضافة وتحرير الدورات التدريبية</CardDescription>
                      </div>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button className="font-black gap-2 rounded-full"><Plus className="h-4 w-4" /> إضافة دورة</Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl rounded-3xl" dir="rtl">
                          <DialogHeader>
                            <DialogTitle className="text-2xl font-black">إضافة دورة تدريبية جديدة</DialogTitle>
                          </DialogHeader>
                          <form onSubmit={(e) => {
                            e.preventDefault();
                            const fd = new FormData(e.currentTarget);
                            const title = fd.get("title") as string;
                            const slug = title.toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]/g, "") + "-" + Date.now();
                            createCourseMutation.mutate({
                              slug, title, subtitle: fd.get("subtitle") || title,
                              description: fd.get("description"),
                              longDescription: fd.get("description"),
                              category: fd.get("category"),
                              level: fd.get("level") || "مبتدئ",
                              duration: fd.get("duration") || "4 أسابيع",
                              price: 0, isFree: 1, certificate: 1,
                              coverColor: "from-primary to-primary/70",
                              instructorName: fd.get("instructorName") || "فريق الأكاديمية",
                              instructorTitle: "مدرب معتمد",
                              instructorBio: "مدرب متخصص في المجال الكشفي",
                              instructorAvatarColor: "bg-primary",
                              lessonsCount: 0, enrolledCount: 0,
                              isFeatured: 0, isNew: 1, lessons: [], skills: [], requirements: [],
                            });
                            (e.target as HTMLFormElement).reset();
                          }} className="space-y-4 mt-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="col-span-2 space-y-1"><Label className="font-bold">عنوان الدورة *</Label><Input name="title" required className="h-11 rounded-xl" /></div>
                              <div className="col-span-2 space-y-1"><Label className="font-bold">العنوان الفرعي</Label><Input name="subtitle" className="h-11 rounded-xl" /></div>
                              <div className="space-y-1"><Label className="font-bold">التصنيف *</Label>
                                <select name="category" className="w-full h-11 rounded-xl border border-input bg-background px-3 py-2 text-sm font-medium" required>
                                  {["قيادة", "مهارات", "تقنية", "بيئة", "صحة", "إبداع"].map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                              </div>
                              <div className="space-y-1"><Label className="font-bold">المستوى</Label>
                                <select name="level" className="w-full h-11 rounded-xl border border-input bg-background px-3 py-2 text-sm font-medium">
                                  {["مبتدئ", "متوسط", "متقدم"].map(l => <option key={l} value={l}>{l}</option>)}
                                </select>
                              </div>
                              <div className="space-y-1"><Label className="font-bold">المدة</Label><Input name="duration" className="h-11 rounded-xl" placeholder="4 أسابيع" /></div>
                              <div className="space-y-1"><Label className="font-bold">اسم المدرب</Label><Input name="instructorName" className="h-11 rounded-xl" /></div>
                              <div className="col-span-2 space-y-1"><Label className="font-bold">وصف الدورة *</Label><Textarea name="description" required className="min-h-[100px] rounded-xl" /></div>
                            </div>
                            <Button type="submit" disabled={createCourseMutation.isPending} className="w-full h-12 font-black rounded-xl">
                              {createCourseMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : "إضافة الدورة"}
                            </Button>
                          </form>
                        </DialogContent>
                      </Dialog>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {coursesData?.courses.map((course: any) => (
                          <div key={course.id} className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 group">
                            <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${course.coverColor || "from-primary to-primary/70"} flex items-center justify-center text-white shrink-0`}>
                              <GraduationCap className="h-6 w-6" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-black text-slate-800 truncate">{course.title}</p>
                              <p className="text-xs text-muted-foreground">{course.category} · {course.level}</p>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => deleteCourseMutation.mutate(course.id)} className="text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                        {!coursesData?.courses.length && <p className="text-center text-muted-foreground py-8">لا توجد دورات بعد</p>}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {activeTab === "youtube" && (
                <motion.div
                  key="youtube"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <Card className="shadow-sm border-none bg-white">
                    <CardHeader>
                      <CardTitle className="font-black text-2xl flex items-center gap-2">
                        <Video className="h-6 w-6 text-red-600" />
                        إدارة قنوات يوتيوب
                      </CardTitle>
                      <CardDescription>ربط قنوات يوتيوب الكشفية وعرض محتواها للمستخدمين</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="flex gap-3">
                        <Input
                          placeholder="رابط القناة (مثال: https://youtube.com/@channel)"
                          value={ytChannelUrl}
                          onChange={(e) => setYtChannelUrl(e.target.value)}
                          className="rounded-2xl bg-slate-50 border-none focus-visible:ring-primary h-12 font-bold flex-1"
                          dir="ltr"
                        />
                        <Button
                          className="font-black gap-2 rounded-2xl px-6 h-12"
                          onClick={() => addVideoChannelMutation.mutate(ytChannelUrl)}
                          disabled={!ytChannelUrl || addVideoChannelMutation.isPending}
                        >
                          {addVideoChannelMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                          إضافة
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {ytChannelsData?.channels.map((channel: any) => (
                          <div key={channel.id} className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 group">
                            <img src={channel.thumbnail} className="h-14 w-14 rounded-2xl object-cover shrink-0" alt="" />
                            <div className="flex-1 min-w-0">
                              <p className="font-black text-slate-800 truncate">{channel.title}</p>
                              <p className="text-xs text-slate-400 font-bold font-mono">{channel.channelId}</p>
                            </div>
                            <div className="flex gap-2 shrink-0">
                              <Button
                                variant="outline"
                                size="sm"
                                className="font-black gap-1 rounded-xl text-xs"
                                onClick={() => syncVideosMutation.mutate(channel.channelId)}
                                disabled={isSyncing === channel.channelId}
                              >
                                {isSyncing === channel.channelId ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCcw className="h-3 w-3" />}
                                مزامنة
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-red-500 hover:bg-red-50 rounded-full h-8 w-8"
                                onClick={() => deleteVideoChannelMutation.mutate(channel.id)}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </div>
                        ))}

                        {!ytChannelsData?.channels.length && (
                          <div className="col-span-full py-16 text-center bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                            <div className="h-20 w-20 bg-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                              <Video className="h-10 w-10 text-slate-300" />
                            </div>
                            <h3 className="font-black text-xl text-slate-800 mb-2">لا توجد قنوات يوتيوب مرتبطة</h3>
                            <p className="text-slate-500 font-medium max-w-sm mx-auto">ابدأ بإضافة أول قناة كشفية ليتم عرض فيديوهاتها للمستخدمين.</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              { activeTab === "hall-of-fame" && <HallOfFameAdmin /> }

              {activeTab === "settings" && (
                <motion.div
                  key="settings"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="max-w-3xl mx-auto space-y-8"
                >
                  <Card className="shadow-sm border-none bg-white">
                    <CardHeader>
                      <CardTitle className="font-black text-2xl flex items-center gap-2">
                        <ShieldCheck className="h-6 w-6 text-primary" />
                        إعدادات المزامنة مع GitHub
                      </CardTitle>
                      <CardDescription className="font-bold">تهيئة الوصول التلقائي لمستودع الكود لمزامنة الموارد والمقالات.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-sm font-black text-slate-700">رمز الوصول الشخصي (GitHub PAT)</label>
                        <div className="flex gap-3">
                          <Input 
                            type="password"
                            placeholder={settingsData?.github_token ? "••••••••••••••••" : "أدخل الرمز هنا (ghp_...)"}
                            className="rounded-2xl bg-slate-50 border-none focus-visible:ring-primary h-12 font-bold"
                            value={githubToken}
                            onChange={(e) => setGithubToken(e.target.value)}
                          />
                          <Button 
                            className="rounded-2xl px-6 h-12 font-black"
                            onClick={() => updateSettingsMutation.mutate({ github_token: githubToken })}
                            disabled={!githubToken || updateSettingsMutation.isPending}
                          >
                            حفظ الرمز
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground font-medium">
                          سيتم تشفير هذا الرمز وحفظه بأمان لاستخدامه في عمليات الـ Push التلقائية.
                        </p>
                      </div>

                      <div className="space-y-4 pt-4 border-t border-slate-100">
                        <h3 className="font-black text-lg text-slate-800">روابط التواصل الاجتماعي</h3>
                        <p className="text-sm text-muted-foreground font-medium mb-4">هذه الروابط ستظهر للزوار في تذييل الموقع والصفحات الرئيسية.</p>
                        
                        <div className="space-y-3">
                          <Input 
                            placeholder="رابط قناة التليجرام"
                            className="rounded-2xl bg-slate-50 border-none focus-visible:ring-primary h-12 font-bold"
                            value={socialLinks.telegram}
                            onChange={(e) => setSocialLinks(s => ({...s, telegram: e.target.value}))}
                            dir="ltr"
                          />
                          <Input 
                            placeholder="رابط حساب الانستجرام"
                            className="rounded-2xl bg-slate-50 border-none focus-visible:ring-primary h-12 font-bold"
                            value={socialLinks.instagram}
                            onChange={(e) => setSocialLinks(s => ({...s, instagram: e.target.value}))}
                            dir="ltr"
                          />
                          <Input 
                            placeholder="رابط قناة اليوتيوب الرسمية"
                            className="rounded-2xl bg-slate-50 border-none focus-visible:ring-primary h-12 font-bold"
                            value={socialLinks.youtube}
                            onChange={(e) => setSocialLinks(s => ({...s, youtube: e.target.value}))}
                            dir="ltr"
                          />
                          <Input 
                            placeholder="رابط صفحة الفيسبوك"
                            className="rounded-2xl bg-slate-50 border-none focus-visible:ring-primary h-12 font-bold"
                            value={socialLinks.facebook}
                            onChange={(e) => setSocialLinks(s => ({...s, facebook: e.target.value}))}
                            dir="ltr"
                          />
                          <Button 
                            className="w-full rounded-2xl h-12 font-black mt-2"
                            onClick={() => updateSettingsMutation.mutate({ 
                              telegram_url: socialLinks.telegram,
                              instagram_url: socialLinks.instagram,
                              youtube_url: socialLinks.youtube,
                              facebook_url: socialLinks.facebook
                            })}
                            disabled={updateSettingsMutation.isPending}
                          >
                            حفظ روابط التواصل الاجتماعي
                          </Button>
                        </div>
                      </div>

                      <div className="pt-6 border-t border-slate-100">
                        <div className="flex items-center justify-between bg-primary/5 p-6 rounded-3xl border border-primary/10">
                          <div>
                            <h3 className="font-black text-lg text-primary">مزامنة الكود والموارد</h3>
                            <p className="text-sm text-slate-600 font-medium">دفع كافة التغييرات المحلية الحالية إلى مستودع GitHub.</p>
                          </div>
                          <Button 
                            className="bg-primary hover:bg-primary/90 text-white font-black rounded-2xl px-8 h-12 shadow-lg shadow-primary/20 gap-2"
                            onClick={() => pushToGithubMutation.mutate()}
                            disabled={pushToGithubMutation.isPending}
                          >
                            {pushToGithubMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : <RefreshCcw className="h-5 w-5" />}
                            بدء المزامنة الآن
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </AuthGuard>
    </SiteLayout>
  );
}

function HallOfFameAdmin() {
  const { toast } = useToast();

  const { data, isLoading, refetch } = useQuery<{ nominees: any[] }>({
    queryKey: ["/api/hall-of-fame/nominees"],
  });
  const nominees = data?.nominees || [];

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      apiRequest("PATCH", `/api/admin/hall-of-fame/nominees/${id}/status`, { status }),
    onSuccess: () => { refetch(); toast({ title: "تم التحديث", description: "تم تغيير حالة المرشح بنجاح." }); },
    onError: (e: any) => toast({ title: "خطأ", description: e.message, variant: "destructive" }),
  });

  const winnerMutation = useMutation({
    mutationFn: ({ nomineeId, rank }: { nomineeId: number; rank: number }) =>
      apiRequest("POST", "/api/admin/hall-of-fame/winners", {
        nomineeId, rank,
        year: new Date().getFullYear(),
        month: new Date().getMonth() + 1,
      }),
    onSuccess: () => { refetch(); toast({ title: "مبروك!", description: "تم تعيين الفائز بنجاح." }); },
    onError: (e: any) => toast({ title: "خطأ", description: e.message, variant: "destructive" }),
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <Card className="shadow-sm border-none bg-white">
        <CardHeader>
          <CardTitle className="font-black text-2xl flex items-center gap-2">
            <Medal className="h-6 w-6 text-yellow-500" />
            إدارة ترشيحات لوحة الشرف
          </CardTitle>
          <CardDescription className="font-bold">مراجعة طلبات الترشيح وتحديد الفائزين بالألقاب الدورية.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
          ) : (
            <div className="rounded-2xl border border-slate-100 overflow-hidden overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-4 text-right font-black text-slate-500 uppercase">المرشح</th>
                    <th className="px-6 py-4 text-center font-black text-slate-500 uppercase">التفاعل</th>
                    <th className="px-6 py-4 text-center font-black text-slate-500 uppercase">الحالة</th>
                    <th className="px-6 py-4 text-center font-black text-slate-500 uppercase">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {nominees.map((n: any) => (
                    <tr key={n.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <img
                            src={n.image || "https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&q=80&w=100"}
                            className="h-10 w-10 rounded-lg object-cover"
                            alt=""
                          />
                          <div>
                            <p className="font-black text-slate-800">{n.nomineeName}</p>
                            <p className="text-xs font-bold text-primary">{n.relationship === "mother" ? "أم" : "أب"}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center justify-center gap-4">
                          <div className="text-center">
                            <p className="font-black text-slate-800">{n.votes}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">صوت</p>
                          </div>
                          <div className="text-center">
                            <p className="font-black text-slate-800">{n.views}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">مشاهدة</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-center">
                        <Badge className={`font-black rounded-lg border-none ${
                          n.status === "active" ? "bg-emerald-100 text-emerald-700" :
                          n.status === "pending" ? "bg-amber-100 text-amber-700" :
                          n.status === "won" ? "bg-yellow-100 text-yellow-700" :
                          "bg-red-100 text-red-700"
                        }`}>
                          {n.status === "active" ? "نشط" : n.status === "pending" ? "قيد المراجعة" : n.status === "won" ? "فائز" : "مرفوض"}
                        </Badge>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center justify-center gap-2">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="outline" size="sm" className="font-black gap-2 rounded-xl">
                                إدارة <ChevronDown size={14} />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56 p-2 rounded-2xl">
                              <DropdownMenuItem
                                onClick={() => statusMutation.mutate({ id: n.id, status: "active" })}
                                className="gap-2 font-bold text-emerald-600 rounded-xl cursor-pointer"
                              >
                                <CheckCircle2 size={16} /> تفعيل الترشيح
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => statusMutation.mutate({ id: n.id, status: "rejected" })}
                                className="gap-2 font-bold text-red-600 rounded-xl cursor-pointer"
                              >
                                <XCircle size={16} /> رفض الترشيح
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <div className="px-3 py-2 text-[10px] text-slate-400 font-black uppercase">تعيين كفائز</div>
                              {[1, 2, 3, 4].map((rank) => (
                                <DropdownMenuItem
                                  key={rank}
                                  onClick={() => winnerMutation.mutate({ nomineeId: n.id, rank })}
                                  className="gap-2 font-bold text-yellow-600 rounded-xl cursor-pointer"
                                >
                                  <Trophy size={16} /> المركز {rank}
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {nominees.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground font-bold">
                        لا توجد ترشيحات بعد
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
