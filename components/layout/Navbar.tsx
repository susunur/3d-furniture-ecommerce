"use client";

import React, { useState, useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useCartStore } from "@/store/useCartStore";
import {
  Search,
  User,
  ShoppingBag,
  Menu,
  X,
  ArrowUp,
  Sofa,
  BedDouble,
  Utensils,
  Baby,
  Armchair,
  DoorClosed,
  LampDesk,
  Table,
  Sparkles,
  BookOpen,
  Frame,
  Layers,
  ChevronDown,
  LogOut,
} from "lucide-react";

const MEGA_MENU_COLUMNS = [
  {
    title: "TAKIMLAR",
    accentColor: "border-[#45A29E]",
    items: [
      { label: "Koltuk Takımı", slug: "koltuk-takimi", icon: Sofa },
      { label: "Yatak Odası", slug: "yatak-odasi", icon: BedDouble },
      { label: "Yemek Odası", slug: "yemek-odasi", icon: Utensils },
      { label: "Genç Odası", slug: "genc-odasi", icon: Baby },
    ],
  },
  {
    title: "TEK ÜRÜNLER",
    accentColor: "border-[#D8B98A]",
    items: [
      { label: "Berjer", slug: "berjer", icon: Armchair },
      { label: "Dolap", slug: "dolap", icon: DoorClosed },
      { label: "Komodin", slug: "komodin", icon: LampDesk },
      { label: "Masa", slug: "masa", icon: Table },
      { label: "Sandalye", slug: "sandalye", icon: Sparkles },
    ],
  },
  {
    title: "AKSESUARLAR",
    accentColor: "border-[#9B6B9E]",
    items: [
      { label: "Orta Sehpa", slug: "orta-sehpa", icon: Table },
      { label: "Kitaplık", slug: "kitaplik", icon: BookOpen },
      { label: "Ayna & Tablo", slug: "ayna-tablo", icon: Frame },
      { label: "Halı", slug: "hali", icon: Layers },
    ],
  },
];

export function Navbar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [productsMenuOpen, setProductsMenuOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [userDisplayName, setUserDisplayName] = useState<string | null>(null);

  const { getTotalItems, openCart, syncWithSupabase } = useCartStore();
  const totalItems = getTotalItems();

  useEffect(() => {
    const extractDisplayName = (
      user: { email?: string; user_metadata?: { full_name?: string } } | null,
    ) => {
      if (!user) return null;
      return (
        user.user_metadata?.full_name || user.email?.split("@")[0] || "Hesabım"
      );
    };

    supabase.auth.getUser().then(({ data }) => {
      setUserDisplayName(extractDisplayName(data.user));
      if (data.user) {
        syncWithSupabase();
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUserDisplayName(extractDisplayName(session?.user ?? null));
        if (session?.user) {
          syncWithSupabase();
        }
      },
    );

    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 250);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      authListener.subscription.unsubscribe();
    };
  }, [syncWithSupabase]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUserDisplayName(null);
    router.push("/");
    router.refresh();
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setProductsMenuOpen(false);
    if (!query.trim()) {
      router.push("/products");
      return;
    }
    router.push(`/products?search=${encodeURIComponent(query.trim())}`);
  };

  return (
    <>
      <header
        onMouseLeave={() => setProductsMenuOpen(false)}
        className="sticky top-0 z-50 w-full border-b border-[#E8E2D9] bg-[#FAF8F5]/95 backdrop-blur-md"
      >
        {/* Üst Koyu Şerit */}
        <div className="bg-[#1C1B19] text-[#FAF8F5]">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-1.5 text-[11px] lg:px-8">
            <span className="hidden tracking-wide text-[#D8B98A] sm:inline">
              ARVENHOME — Özel Tasarım & 3D İnceleme Desteği
            </span>
            <div className="ml-auto flex items-center gap-5">
              <Link
                href="/about"
                className="transition-colors hover:text-[#D8B98A]"
              >
                HAKKIMIZDA
              </Link>
              <Link
                href="/contact"
                className="transition-colors hover:text-[#D8B98A]"
              >
                İLETİŞİM
              </Link>
            </div>
          </div>
        </div>

        {/* Ana Menü Satırı */}
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-6 lg:px-8">
          {/* Sol: Logo & Ana Menü Linkleri */}
          <div className="flex items-center gap-7">
            <Link
              href="/"
              className="shrink-0 text-xl font-semibold tracking-[0.16em] text-[#1C1B19] uppercase outline-none"
            >
              arven<span className="font-light text-[#8C6D46]">home</span>
            </Link>

            <nav className="hidden items-center gap-5 text-xs font-semibold tracking-wider text-[#2E2B26] uppercase lg:flex">
              <div
                onMouseEnter={() => setProductsMenuOpen(true)}
                className="relative py-5"
              >
                <Link
                  href="/products"
                  className={`inline-flex items-center gap-1 outline-none transition-colors focus:outline-none ${
                    productsMenuOpen ? "text-[#8C6D46]" : "hover:text-[#8C6D46]"
                  }`}
                >
                  <span>ÜRÜNLER</span>
                </Link>
              </div>

              <Link
                href="/collections"
                onMouseEnter={() => setProductsMenuOpen(false)}
                className="outline-none transition-colors hover:text-[#8C6D46]"
              >
                KOLEKSİYON
              </Link>

              <Link
                href="/stores"
                onMouseEnter={() => setProductsMenuOpen(false)}
                className="outline-none transition-colors hover:text-[#8C6D46]"
              >
                MAĞAZALAR
              </Link>

              <Link
                href="/about"
                onMouseEnter={() => setProductsMenuOpen(false)}
                className="outline-none transition-colors hover:text-[#8C6D46]"
              >
                HAKKIMIZDA
              </Link>

              <Link
                href="/deals"
                onMouseEnter={() => setProductsMenuOpen(false)}
                className="font-bold italic text-[#8C6D46] outline-none transition-colors hover:text-[#1C1B19]"
              >
                FIRSAT ÜRÜNLERİ
              </Link>
            </nav>
          </div>

          {/* Orta/Sağ: Arama Kutusu & Kullanıcı/Sepet */}
          <div className="flex items-center gap-3 sm:gap-4">
            <form
              onSubmit={handleSearch}
              className="relative hidden w-56 sm:block xl:w-64"
            >
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Aradığınız ürün..."
                className="h-9 w-full rounded-full border border-[#E3DDD3] bg-white pr-9 pl-4 text-xs text-[#1C1B19] placeholder-[#9A9389] transition-all outline-none focus:border-[#8C6D46]"
              />
              <button
                type="submit"
                aria-label="Ara"
                className="absolute top-1/2 right-3 -translate-y-1/2 text-[#5C564E] hover:text-[#1C1B19]"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>

            <span className="hidden text-xs font-semibold text-[#4A453E] md:inline">
              TR
            </span>

            {userDisplayName ? (
              <div className="flex items-center gap-1.5">
                <Link
                  href="/account"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E3DDD3] bg-white px-3 py-1.5 text-xs font-medium text-[#1C1B19] transition-colors hover:border-[#8C6D46] hover:text-[#8C6D46]"
                  title="Hesap Bilgilerim"
                >
                  <User className="h-3.5 w-3.5 text-[#8C6D46]" />
                  <span className="hidden max-w-[120px] truncate sm:inline">
                    {userDisplayName}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#2E2B26] transition-colors hover:bg-[#EFEAE2] hover:text-red-700"
                  title="Çıkış Yap"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#2E2B26] transition-colors hover:bg-[#EFEAE2]"
                title="Giriş Yap / Üye Ol"
              >
                <User className="h-4 w-4" />
              </Link>
            )}

            <button
              type="button"
              onClick={openCart}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#1C1B19] text-[#FAF8F5] transition-colors hover:bg-[#33312E]"
              title="Sepetim"
            >
              <ShoppingBag className="h-4 w-4 text-[#D8B98A]" />
              <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D8B98A] px-1 text-[10px] font-bold text-[#1C1B19]">
                {mounted ? totalItems : 0}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E2DBD0] text-[#1C1B19] lg:hidden"
              aria-label="Menüyü Aç/Kapat"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* ÜRÜNLER Üzerine Gelince Açılan 3 Sütunlu Mega Menü (Yumuşak Geçişli) */}
        <div
          className={`absolute top-full left-0 hidden w-full border-t border-b border-[#E8E2D9] bg-white shadow-xl transition-all duration-300 ease-out lg:block ${
            productsMenuOpen
              ? "pointer-events-auto visible translate-y-0 opacity-100"
              : "pointer-events-none invisible -translate-y-2 opacity-0"
          }`}
        >
          <div className="mx-auto grid max-w-6xl grid-cols-3 gap-10 px-8 py-8">
            {MEGA_MENU_COLUMNS.map((col) => (
              <div key={col.title}>
                <h3
                  className={`inline-block border-b-2 pb-1.5 text-xs font-bold tracking-[0.14em] text-[#1C1B19] uppercase ${col.accentColor}`}
                >
                  {col.title}
                </h3>

                <ul className="mt-4 space-y-3">
                  {col.items.map((item) => {
                    const IconComponent = item.icon;
                    return (
                      <li key={item.slug}>
                        <Link
                          href={`/products?category=${item.slug}`}
                          onClick={() => setProductsMenuOpen(false)}
                          className="group flex items-center gap-3 text-sm text-[#4A453E] transition-colors hover:text-[#1C1B19]"
                        >
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FAF8F5] text-[#6E685F] transition-colors group-hover:bg-[#F3EFEA] group-hover:text-[#8C6D46]">
                            <IconComponent className="h-4 w-4" />
                          </span>
                          <span className="group-hover:underline group-hover:underline-offset-4">
                            {item.label}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Mobil Menü (Yumuşak Açılıp Kapanma) */}
        <div
          className={`overflow-hidden border-[#E8E2D9] bg-[#FAF8F5] transition-all duration-300 ease-out lg:hidden ${
            mobileMenuOpen
              ? "max-h-[82vh] overflow-y-auto border-t opacity-100"
              : "max-h-0 border-t-0 opacity-0"
          }`}
        >
          <div className="px-6 py-4">
            <form onSubmit={handleSearch} className="relative mb-4">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Aradığınız ürün..."
                className="h-10 w-full rounded-full border border-[#E3DDD3] bg-white pr-10 pl-4 text-xs text-[#1C1B19] outline-none focus:border-[#8C6D46]"
              />
              <Search className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[#8C857B]" />
            </form>

            <div className="space-y-3 text-xs font-semibold tracking-wider text-[#1C1B19] uppercase">
              <div>
                <button
                  type="button"
                  onClick={() => setMobileProductsOpen((prev) => !prev)}
                  className="flex w-full items-center justify-between py-2"
                >
                  <span>ÜRÜNLER</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-300 ${
                      mobileProductsOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <div
                  className={`grid transition-all duration-300 ease-out ${
                    mobileProductsOpen
                      ? "mt-2 grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="space-y-4 rounded-2xl bg-white p-4 font-normal normal-case">
                      {MEGA_MENU_COLUMNS.map((col) => (
                        <div key={col.title}>
                          <p className="mb-2 text-[11px] font-bold tracking-wider text-[#8C6D46] uppercase">
                            {col.title}
                          </p>
                          <div className="flex flex-col gap-2 pl-1 text-xs text-[#4A453E]">
                            {col.items.map((item) => (
                              <Link
                                key={item.slug}
                                href={`/products?category=${item.slug}`}
                                onClick={() => setMobileMenuOpen(false)}
                              >
                                {item.label}
                              </Link>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <Link
                href="/collections"
                onClick={() => setMobileMenuOpen(false)}
                className="block border-t border-[#ECE6DD] py-2.5"
              >
                KOLEKSİYON
              </Link>
              <Link
                href="/stores"
                onClick={() => setMobileMenuOpen(false)}
                className="block border-t border-[#ECE6DD] py-2.5"
              >
                MAĞAZALAR
              </Link>
              <Link
                href="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="block border-t border-[#ECE6DD] py-2.5"
              >
                HAKKIMIZDA
              </Link>
              <Link
                href="/deals"
                onClick={() => setMobileMenuOpen(false)}
                className="block border-t border-[#ECE6DD] py-2.5 italic text-[#8C6D46]"
              >
                FIRSAT ÜRÜNLERİ
              </Link>
              {userDisplayName ? (
                <>
                  <Link
                    href="/account"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block border-t border-[#ECE6DD] py-2.5 text-[#8C6D46]"
                  >
                    HESABIM ({userDisplayName})
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handleLogout();
                    }}
                    className="block w-full border-t border-[#ECE6DD] py-2.5 text-left text-red-700"
                  >
                    ÇIKIŞ YAP
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block border-t border-[#ECE6DD] py-2.5 text-[#8C6D46]"
                >
                  GİRİŞ YAP / ÜYE OL
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Yukarı Çıkma Butonu */}
      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Yukarı Çık"
          className="fixed right-6 bottom-6 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-[#D8B98A]/50 bg-[#1C1B19] text-[#FAF8F5] shadow-lg transition-all hover:-translate-y-0.5 hover:bg-[#8C6D46]"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}
    </>
  );
}

export default Navbar;
