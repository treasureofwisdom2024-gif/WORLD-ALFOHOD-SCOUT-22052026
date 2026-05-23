import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  Menu, PawPrint, ChevronDown, ShoppingCart,
  User as UserIcon, LogOut, Settings, CreditCard,
  ShoppingBag, GraduationCap, ShieldCheck,
} from "lucide-react";
import { useCart } from "../store/cartContext";
import { useAuth } from "../auth/authContext";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { GlobalSearch } from "@/components/layout/GlobalSearch";
import { isRTL } from "@/lib/i18n";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [, setLocation] = useLocation();
  const { state: cartState, dispatch: cartDispatch } = useCart();
  const { state: authState, dispatch: authDispatch } = useAuth();
  const { t, i18n } = useTranslation();
  const dir = isRTL(i18n.language) ? "rtl" : "ltr";

  const totalItems = cartState.items.reduce((sum, item) => sum + item.quantity, 0);

  const handleSignOut = () => {
    authDispatch({ type: "SIGN_OUT" });
    setLocation("/");
  };

  const getInitials = (name: string) =>
    name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();

  const mainLinks = [
    { key: "home", name: t("nav.home"), href: "/" },
    {
      key: "therapeutic",
      name: "الترويح والدمج",
      href: "/therapeutic",
      children: [
        { name: "الفئة الحركية", href: "/therapeutic#mobility" },
        { name: "الفئة الذهنية", href: "/therapeutic#intellectual" },
        { name: "فئة التوحد", href: "/therapeutic#autism" },
        { name: "لوحة الشرف الكبرى", href: "/hall-of-fame" },
      ],
    },
    {
      key: "academy",
      name: t("nav.academy"),
      href: "/academy",
      children: [
        { name: t("nav.overview"), href: "/academy" },
        { name: t("nav.games"), href: "/games" },
        { name: t("nav.instructorPanel"), href: "/instructor" },
      ],
    },
    {
      key: "store",
      name: t("nav.store"),
      href: "/store",
      children: [
        { name: t("nav.allProducts"), href: "/store" },
        { name: t("nav.newIn"), href: "/store/c/new-in" },
        { name: t("nav.kids"), href: "/store/c/kids" },
        { name: t("nav.leaders"), href: "/store/c/leaders" },
        { name: "متجر التكافل", href: "/solidarity" },
      ],
    },
    {
      key: "resources",
      name: t("nav.resources"),
      href: "/resources",
      children: [
        { name: t("nav.library"), href: "/resources" },
        { name: "الموسوعة الصوتية", href: "/resources#audio" },
        { name: t("nav.videos"), href: "/videos" },
      ],
    },
    {
      key: "movement",
      name: t("nav.movement", "الحركة"),
      href: "/about",
      children: [
        { name: t("nav.about"), href: "/about" },
        { name: t("nav.whatWeDo"), href: "/what-we-do" },
        { name: t("nav.regions"), href: "/regions" },
        { name: t("nav.news"), href: "/news" },
        { name: t("nav.events"), href: "/events" },
        { name: "عالم الفهود للكشافة والمرشدات", href: "/egypt-scouts" },
      ],
    },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur-lg border-b border-border shadow-sm" dir={dir}>

      {/* ── Row 1: Logo  +  Utilities ── */}
      {/* 🛠️ تم تعديل الـ gap والـ padding ليتناسب مع كافة الهواتف الذكية */}
      <div className="container mx-auto flex h-14 items-center justify-between px-3 md:px-8 gap-2 md:gap-4">

        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 text-primary hover:opacity-85 transition-opacity shrink"
          data-testid="link-logo-home"
        >
          <PawPrint className="h-6 w-6 md:h-7 md:w-7 text-secondary shrink-0" strokeWidth={2.5} />
          <div className="leading-tight max-w-[150px] sm:max-w-none">
            {/* 🛠️ تم إزالة الـ whitespace-nowrap لتفادي خروج النص في الموبايل الأصغر حجماً */}
            <div className="font-black text-sm md:text-base tracking-tight truncate sm:whitespace-nowrap">عالم الفهود</div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-0 sm:gap-1">
              <span className="text-[8px] md:text-[9px] font-semibold text-muted-foreground tracking-wide block sm:inline">حركة الكشافة الشاملة</span>
              <span className="hidden sm:inline text-[9px] text-muted-foreground/40 mx-0.5">·</span>
              <span className="text-[8px] md:text-[9px] font-semibold text-secondary/70 tracking-wide block sm:inline">World AlFohod Scout</span>
            </div>
          </div>
        </Link>

        {/* Desktop utilities */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <GlobalSearch variant="header" />
          <ThemeToggle />
          <LanguageSwitcher variant="compact" />

          {/* Cart */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => cartDispatch({ type: "TOGGLE_CART" })}
            className="relative text-primary hover:text-secondary"
          >
            <ShoppingCart className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 bg-destructive text-white text-[10px] font-bold h-5 w-5 flex items-center justify-center rounded-full">
                {totalItems}
              </span>
            )}
          </Button>

          {/* Auth */}
          {authState.user ? (
            <DropdownMenu dir={dir as any}>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2 h-10 px-2 rounded-full hover:bg-muted">
                  <span className="font-semibold text-sm">{authState.user.name.split(" ")[0]}</span>
                  <div
                    className="h-7 w-7 rounded-full flex items-center justify-center text-white font-bold text-xs"
                    style={{ backgroundColor: authState.user.avatarColor }}
                  >
                    {getInitials(authState.user.name)}
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 p-2 rounded-xl">
                <div className="px-2 py-1.5 mb-2">
                  <p className="font-bold text-sm">{authState.user.name}</p>
                  <p className="text-xs text-muted-foreground">{authState.user.role}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild className="gap-2 cursor-pointer rounded-lg">
                  <Link href="/account"><UserIcon className="h-4 w-4" /> {t("nav.myAccount")}</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="gap-2 cursor-pointer rounded-lg">
                  <Link href="/account?tab=membership"><CreditCard className="h-4 w-4" /> {t("nav.myMembership", "Membership")}</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="gap-2 cursor-pointer rounded-lg">
                  <Link href="/account?tab=orders"><ShoppingBag className="h-4 w-4" /> {t("nav.myOrders", "Orders")}</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="gap-2 cursor-pointer rounded-lg">
                  <Link href="/account?tab=settings"><Settings className="h-4 w-4" /> {t("nav.settings", "Settings")}</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="gap-2 cursor-pointer rounded-lg font-bold text-primary">
                  <Link href="/instructor"><GraduationCap className="h-4 w-4" /> {t("nav.instructorPanel", "Instructor")}</Link>
                </DropdownMenuItem>
                {authState.user.role === "admin" && (
                  <DropdownMenuItem asChild className="gap-2 cursor-pointer rounded-lg font-bold text-secondary">
                    <Link href="/admin"><ShieldCheck className="h-4 w-4" /> لوحة المدير</Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleSignOut}
                  className="gap-2 cursor-pointer text-destructive focus:text-destructive rounded-lg"
                >
                  <LogOut className="h-4 w-4" /> {t("nav.signOut")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" className="font-semibold text-sm h-9 px-4 rounded-full">
                  {t("nav.signIn")}
                </Button>
              </Link>
              <Link
                href="/register"
                className="font-semibold text-sm bg-secondary text-white hover:bg-secondary/90 px-5 h-9 rounded-full inline-flex items-center justify-center transition-colors whitespace-nowrap"
              >
                {t("nav.joinUs")}
              </Link>
            </div>
          )}
        </div>

        {/* Mobile hamburger */}
        {/* 🛠️ تم تحسين المسافات هنا لضمان سهولة الضغط والتنقل في الموبايل */}
        <div className="lg:hidden flex items-center gap-0.5 sm:gap-1 shrink-0">
          <ThemeToggle />
          <LanguageSwitcher variant="icon" />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => cartDispatch({ type: "TOGGLE_CART" })}
            className="relative text-primary"
          >
            <ShoppingCart className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 bg-destructive text-white text-[10px] font-bold h-5 w-5 flex items-center justify-center rounded-full">
                {totalItems}
              </span>
            )}
          </Button>
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-primary">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side={dir === "rtl" ? "right" : "left"}
              className="w-[280px] sm:w-[300px] flex flex-col gap-6 pt-14 overflow-y-auto"
              dir={dir}
            >
              <nav className="flex flex-col gap-1">
                {mainLinks.map((link, idx) => (
                  <div key={`m-${link.key}-${idx}`}>
                    {link.children ? (
                      <div className="space-y-1">
                        <div className="flex items-center justify-between px-3 py-2 rounded-lg text-primary/60 font-bold text-sm">
                          <span>{link.name}</span>
                          <ChevronDown className="h-4 w-4" />
                        </div>
                        <div className={`flex flex-col ${dir === "rtl" ? "pr-4 border-r-2" : "pl-4 border-l-2"} border-border/60`}>
                          {link.children.map((child) => (
                            <Link
                              key={child.name}
                              href={child.href}
                              onClick={() => setIsOpen(false)}
                              className="px-3 py-2 rounded-lg text-sm font-medium text-primary hover:text-secondary hover:bg-muted transition-colors"
                            >
                              {child.name}
                            </Link>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <Link
                        href={link.href}
                        onClick={() => setIsOpen(false)}
                        className="block px-3 py-2.5 rounded-lg font-bold text-sm text-primary hover:text-secondary hover:bg-muted transition-colors"
                      >
                        {link.name}
                      </Link>
                    )}
                  </div>
                ))}
              </nav>

              <div className="flex flex-col gap-3 mt-auto pb-8 pt-6 border-t border-border">
                {authState.user ? (
                  <>
                    <div className="flex items-center gap-3 px-1 mb-2">
                      <div
                        className="h-9 w-9 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0"
                        style={{ backgroundColor: authState.user.avatarColor }}
                      >
                        {getInitials(authState.user.name)}
                      </div>
                      <div>
                        <p className="font-bold text-sm">{authState.user.name}</p>
                        <p className="text-xs text-muted-foreground">{authState.user.role}</p>
                      </div>
                    </div>
                    <Link href="/account" onClick={() => setIsOpen(false)}>
                      <Button variant="outline" className="w-full h-10 justify-start gap-2 text-sm">
                        <UserIcon className="h-4 w-4" /> {t("nav.myAccount")}
                      </Button>
                    </Link>
                    <Button
                      variant="destructive"
                      className="w-full h-10 justify-start gap-2 text-sm"
                      onClick={() => { setIsOpen(false); handleSignOut(); }}
                    >
                      <LogOut className="h-4 w-4" /> {t("nav.signOut")}
                    </Button>
                  </>
                ) : (
                  <>
                    <Link href="/login" onClick={() => setIsOpen(false)}>
                      <Button variant="outline" className="w-full h-10">{t("nav.signIn")}</Button>
                    </Link>
                    <Link href="/register" onClick={() => setIsOpen(false)}>
                      <Button className="w-full h-10 bg-secondary text-white hover:bg-secondary/90">
                        {t("nav.joinUs")}
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* ── Row 2: Navigation bar (desktop only) ── */}
      <div className="hidden lg:block border-t border-border/60 bg-muted/30">
        <div className="container mx-auto px-4 md:px-8">
          <nav className="flex items-center justify-center" dir={dir}>
            {mainLinks.map((link, idx) => (
              link.children ? (
                <DropdownMenu key={`${link.key}-${idx}`} dir={dir as any}>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 h-11 px-4 font-semibold text-[13px] text-foreground/80 hover:text-primary hover:bg-primary/5 focus:outline-none transition-all data-[state=open]:text-primary data-[state=open]:bg-primary/5 group whitespace-nowrap border-b-2 border-transparent data-[state=open]:border-primary"
                    >
                      {link.name}
                      <ChevronDown className="h-3.5 w-3.5 transition-transform group-data-[state=open]:rotate-180 shrink-0 text-muted-foreground group-hover:text-primary" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="center"
                    sideOffset={0}
                    className="w-52 p-1.5 rounded-xl shadow-xl border border-border bg-card/98 backdrop-blur-sm"
                  >
                    {link.children.map((child) => (
                      <DropdownMenuItem key={child.name} asChild className="rounded-lg p-0 focus:bg-muted">
                        <Link
                          href={child.href}
                          className={`block w-full px-3 py-2.5 font-medium text-sm text-foreground hover:text-primary cursor-pointer ${dir === "rtl" ? "text-right" : "text-left"}`}
                        >
                          {child.name}
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link
                  key={`${link.key}-${idx}`}
                  href={link.href}
                  className="inline-flex items-center h-11 px-4 font-semibold text-[13px] text-foreground/80 hover:text-primary hover:bg-primary/5 transition-all whitespace-nowrap border-b-2 border-transparent hover:border-primary"
                >
                  {link.name}
                </Link>
              )
            ))}
          </nav>
        </div>
      </div>

    </header>
  );
}