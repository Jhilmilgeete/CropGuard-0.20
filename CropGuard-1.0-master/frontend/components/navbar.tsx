"use client";
import Link from "next/link";
import { useState } from "react";
import {
  Menu,
  X,
  Camera,
  Cloud,
  FlaskConical,
  Languages,
  User,
  LogOut,
  Settings,
  LayoutDashboard,
  ChevronDown,
  Leaf,
} from "lucide-react";
import { useLanguage } from "./language-provider";
import { useAuth } from "./auth-provider";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();
  const { user, isAuthenticated, logout } = useAuth();

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    window.location.href = "/";
  };

  const NavLinks = () => (
    <nav className="flex flex-col md:flex-row md:items-center gap-2 md:gap-3 lg:gap-4">
      <Link
        className="min-w-[110px] max-w-[160px] flex-1 text-center bg-gradient-to-r from-green-700 to-emerald-800 hover:from-green-600 hover:to-emerald-700 text-white font-semibold px-3 py-2 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2 group border-0"
        href="/"
      >
        <Leaf
          size={18}
          className="group-hover:scale-110 transition-transform duration-300"
        />
        {t("home")}
      </Link>
      {isAuthenticated && (
        <Link
          className="min-w-[110px] max-w-[160px] flex-1 text-center bg-amber-900/60 backdrop-blur-sm border border-amber-800/60 hover:bg-amber-800/70 text-amber-100 hover:text-white font-semibold px-3 py-2 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2 group"
          href="/dashboard"
        >
          <LayoutDashboard
            size={18}
            className="group-hover:scale-110 transition-transform duration-300"
          />
          {t("dashboard")}
        </Link>
      )}
      <Link
        className="min-w-[110px] max-w-[160px] flex-1 text-center bg-gradient-to-r from-amber-900 to-yellow-900 hover:from-amber-800 hover:to-yellow-800 text-amber-100 hover:text-white font-semibold px-3 py-2 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2 group border-0"
        href="/detect"
      >
        <Camera
          size={18}
          className="group-hover:scale-110 transition-transform duration-300"
        />
        {t("detect")}
      </Link>
      <Link
        className="min-w-[110px] max-w-[160px] flex-1 text-center bg-gradient-to-r from-green-900 to-lime-800 hover:from-green-800 hover:to-lime-700 text-lime-100 hover:text-white font-semibold px-3 py-2 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2 group border-0"
        href="/crop-recommendation"
      >
        <FlaskConical
          size={18}
          className="group-hover:scale-110 transition-transform duration-300"
          style={{
            minWidth: 18,
            minHeight: 18,
            maxWidth: 18,
            maxHeight: 18,
            display: "inline-block",
            verticalAlign: "middle",
          }}
        />
        <span
          style={{
            whiteSpace: "nowrap",
            lineHeight: "1.5",
            display: "inline-block",
            verticalAlign: "middle",
          }}
        >
          {t("cropRecommendation")}
        </span>
      </Link>
      <Link
        className="min-w-[110px] max-w-[160px] flex-1 text-center bg-gradient-to-r from-yellow-900 to-amber-800 hover:from-yellow-800 hover:to-amber-700 text-amber-100 hover:text-white font-semibold px-3 py-2 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2 group border-0"
        href="/weather"
      >
        <Cloud
          size={18}
          className="group-hover:scale-110 transition-transform duration-300"
        />
        {t("weather")}
      </Link>
      <Link
        className="min-w-[110px] max-w-[160px] flex-1 text-center bg-gradient-to-r from-amber-800 to-orange-900 hover:from-amber-700 hover:to-orange-800 text-amber-100 hover:text-white font-semibold px-3 py-2 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2 group border-0"
        href="/fertilizer"
      >
        <FlaskConical
          size={18}
          className="group-hover:scale-110 transition-transform duration-300"
        />
        {t("fertilizers")}
      </Link>
    </nav>
  );

  return (
    <header className="sticky top-0 z-50 bg-gradient-to-r from-stone-950 via-amber-950 to-orange-950 shadow-xl border-b-2 border-stone-700/50 backdrop-blur-md">
      <div className="max-w-full px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo - Left Edge */}
          <Link
            href="/"
            aria-label="Home"
            className="flex items-center gap-3 font-bold text-xl text-stone-200 hover:text-white transition-all duration-300 group"
          >
            <div className="p-2.5 bg-gradient-to-br from-green-600 to-emerald-600 rounded-xl shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-105">
              <Leaf size={24} className="text-white" />
            </div>
            <span className="bg-gradient-to-r from-stone-100 to-amber-100 bg-clip-text text-transparent text-2xl font-extrabold tracking-wide">
              {t("appName")}
            </span>
          </Link>

          {/* Desktop Navigation - Center */}
          <div className="hidden lg:flex flex-1 justify-center">
            <NavLinks />
          </div>

          {/* Right Side Controls */}
          <div className="flex items-center gap-4">
            {/* Language Switcher */}
            <div className="flex items-center bg-stone-900/60 backdrop-blur-sm rounded-xl border border-stone-700/60 shadow-md overflow-hidden">
              <button
                aria-label="Switch to English"
                onClick={() => setLanguage("en")}
                className={`px-4 py-2 text-sm font-semibold transition-all duration-300 ${
                  language === "en"
                    ? "bg-amber-800 text-stone-100 shadow-lg"
                    : "text-stone-300 hover:text-white hover:bg-amber-900/70"
                }`}
              >
                {t("english")}
              </button>
              <button
                aria-label="Switch to Hindi"
                onClick={() => setLanguage("hi")}
                className={`px-4 py-2 text-sm font-semibold transition-all duration-300 ${
                  language === "hi"
                    ? "bg-amber-800 text-stone-100 shadow-lg"
                    : "text-stone-300 hover:text-white hover:bg-amber-900/70"
                }`}
              >
                {t("hindi")}
              </button>
            </div>

            {/* User Authentication */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-stone-900/60 backdrop-blur-sm border border-stone-700/60 hover:bg-stone-800/70 transition-all duration-300 shadow-md hover:shadow-lg group"
                >
                  <div className="w-9 h-9 bg-gradient-to-br from-green-600 to-emerald-600 text-white rounded-xl flex items-center justify-center shadow-md group-hover:shadow-lg transition-all duration-300">
                    <User size={18} />
                  </div>
                  <span className="hidden md:block font-semibold text-sm text-stone-200 group-hover:text-white">
                    {user?.username}
                  </span>
                  <ChevronDown
                    size={16}
                    className={`text-stone-300 group-hover:text-white transition-all duration-300 ${
                      userDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-3 w-64 bg-white rounded-2xl shadow-2xl border border-amber-200 py-3 z-50 backdrop-blur-sm overflow-hidden">
                    <div className="px-6 py-4 bg-gradient-to-r from-amber-50 to-yellow-50 border-b border-amber-100">
                      <p className="text-lg font-bold text-amber-900">
                        {user?.username}
                      </p>
                      <p className="text-sm text-amber-700">{user?.email}</p>
                    </div>

                    <div className="py-2">
                      <Link
                        href="/dashboard"
                        className="flex items-center gap-4 px-6 py-3 text-amber-800 hover:bg-gradient-to-r hover:from-amber-50 hover:to-yellow-50 transition-all duration-200 group"
                        onClick={() => setUserDropdownOpen(false)}
                      >
                        <LayoutDashboard
                          size={18}
                          className="text-amber-600 group-hover:scale-110 transition-transform duration-200"
                        />
                        <span className="font-medium">{t("dashboard")}</span>
                      </Link>

                      <Link
                        href="/settings"
                        className="flex items-center gap-4 px-6 py-3 text-amber-800 hover:bg-gradient-to-r hover:from-amber-50 hover:to-yellow-50 transition-all duration-200 group"
                        onClick={() => setUserDropdownOpen(false)}
                      >
                        <Settings
                          size={18}
                          className="text-green-600 group-hover:scale-110 transition-transform duration-200"
                        />
                        <span className="font-medium">{t("settings")}</span>
                      </Link>

                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-4 w-full px-6 py-3 text-red-600 hover:bg-red-50 transition-all duration-200 group"
                      >
                        <LogOut
                          size={18}
                          className="group-hover:scale-110 transition-transform duration-200"
                        />
                        <span className="font-medium">{t("logout")}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Button
                variant="default"
                asChild
                className="bg-gradient-to-r from-amber-800 to-yellow-900 hover:from-amber-700 hover:to-yellow-800 text-amber-100 hover:text-white font-semibold px-6 py-2.5 shadow-lg hover:shadow-xl transition-all duration-300 border-0 rounded-xl"
              >
                <Link href="/register">{t("loginRegister")}</Link>
              </Button>
            )}

            {/* Mobile Menu Toggle */}
            <button
              className="lg:hidden p-3 rounded-xl hover:bg-stone-800/60 transition-all duration-300 text-stone-300 hover:text-white border border-stone-700/50"
              aria-label="Toggle Menu"
              onClick={() => setOpen(!open)}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {open && (
          <div className="lg:hidden mt-6 pt-6 border-t border-stone-700/50">
            <div className="flex flex-col space-y-4 text-stone-200">
              <NavLinks />

              <div className="pt-4 mt-4 border-t border-stone-700/50">
                <div className="flex items-center gap-3 text-stone-300 mb-4">
                  <Languages size={18} />
                  <span className="text-sm font-medium">{t("language")}:</span>
                  <span className="font-semibold text-stone-400">
                    {language === "hi" ? t("hindi") : t("english")}
                  </span>
                </div>

                {isAuthenticated && (
                  <div className="bg-stone-900/40 backdrop-blur-sm rounded-xl p-4 border border-stone-700/50">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-gradient-to-br from-green-600 to-emerald-600 text-white rounded-xl flex items-center justify-center shadow-md">
                        <User size={20} />
                      </div>
                      <div>
                        <p className="font-semibold text-stone-200">
                          {user?.username}
                        </p>
                        <p className="text-xs text-stone-400">{user?.email}</p>
                      </div>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 text-red-400 hover:text-red-300 transition-colors duration-200 font-medium"
                    >
                      <LogOut size={16} />
                      {t("logout")}
                    </button>
                  </div>
                )}

                {!isAuthenticated && (
                  <div className="mt-4">
                    <Button
                      variant="default"
                      asChild
                      className="w-full bg-gradient-to-r from-amber-800 to-yellow-900 hover:from-amber-700 hover:to-yellow-800 text-amber-100 hover:text-white font-semibold shadow-lg transition-all duration-300 border-0 rounded-xl"
                    >
                      <Link href="/register">{t("loginRegister")}</Link>
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
