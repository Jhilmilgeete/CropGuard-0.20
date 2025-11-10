"use client";

import Link from "next/link";
import {
  Leaf,
  Mail,
  Phone,
  MapPin,
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  Heart,
  Shield,
  Zap,
} from "lucide-react";
import { useLanguage } from "./language-provider";

export function Footer() {
  const currentYear = new Date().getFullYear();
  const { t } = useLanguage();

  return (
    <footer className="bg-gradient-to-r from-stone-950 via-amber-950 to-orange-950 text-stone-100 mt-auto">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand Section */}
          <div>
            <Link
              href="/"
              className="flex items-center gap-3 font-bold text-xl text-stone-200 hover:text-white transition-colors duration-200 mb-4"
            >
              <div className="p-2 bg-gradient-to-br from-stone-700 to-amber-900 rounded-lg shadow-md">
                <Leaf size={24} className="text-white" />
              </div>
              <span className="bg-gradient-to-r from-stone-200 to-amber-100 bg-clip-text text-transparent">
                {t("appName")}
              </span>
            </Link>
            <p className="text-stone-300 text-sm leading-relaxed mb-4">
              AI-powered crop disease detection for smarter farming and better
              harvests.
            </p>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-xs text-stone-400">
                <Shield size={12} className="text-stone-400" />
                <span>Trusted</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-stone-400">
                <Zap size={12} className="text-amber-500" />
                <span>AI Powered</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-stone-200 mb-4">
              {t("quickAccess")}
            </h3>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/detect"
                  className="text-stone-300 hover:text-white transition-colors duration-200 text-sm"
                >
                  {t("detect")}
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard"
                  className="text-stone-300 hover:text-white transition-colors duration-200 text-sm"
                >
                  {t("dashboard")}
                </Link>
              </li>
              <li>
                <Link
                  href="/weather"
                  className="text-stone-300 hover:text-white transition-colors duration-200 text-sm"
                >
                  {t("weatherInsights")}
                </Link>
              </li>
              <li>
                <Link
                  href="/fertilizer"
                  className="text-stone-300 hover:text-white transition-colors duration-200 text-sm"
                >
                  {t("fertilizerGuide")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-stone-200 mb-4">
              {t("contactUs")}
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Mail size={14} className="text-stone-400" />
                <a
                  href="mailto:support@cropguardai.com"
                  className="text-stone-300 hover:text-white transition-colors duration-200 text-sm"
                >
                  support@cropguardai.com
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={14} className="text-stone-400" />
                <a
                  href="tel:+1234567890"
                  className="text-stone-300 hover:text-white transition-colors duration-200 text-sm"
                >
                  +1 (234) 567-8900
                </a>
              </div>
              <div className="flex items-center gap-2">
                <MapPin size={14} className="text-stone-400" />
                <span className="text-stone-300 text-sm">
                  AgTech Park, Innovation District
                </span>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-3 mt-6">
              <a
                href="#"
                className="p-2 bg-stone-800/50 hover:bg-stone-700/70 rounded-lg transition-all duration-200"
                aria-label="Facebook"
              >
                <Facebook
                  size={16}
                  className="text-stone-300 hover:text-white"
                />
              </a>
              <a
                href="#"
                className="p-2 bg-stone-800/50 hover:bg-stone-700/70 rounded-lg transition-all duration-200"
                aria-label="Twitter"
              >
                <Twitter
                  size={16}
                  className="text-stone-300 hover:text-white"
                />
              </a>
              <a
                href="#"
                className="p-2 bg-stone-800/50 hover:bg-stone-700/70 rounded-lg transition-all duration-200"
                aria-label="Instagram"
              >
                <Instagram
                  size={16}
                  className="text-stone-300 hover:text-white"
                />
              </a>
              <a
                href="#"
                className="p-2 bg-stone-800/50 hover:bg-stone-700/70 rounded-lg transition-all duration-200"
                aria-label="LinkedIn"
              >
                <Linkedin
                  size={16}
                  className="text-stone-300 hover:text-white"
                />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-stone-700/50 bg-stone-950/50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-stone-300 text-sm">
              <span>
                © {currentYear} {t("appName")}. {t("allRightsReserved")}.
              </span>
              <span className="hidden md:inline">•</span>
              <span className="flex items-center gap-1">
                {t("madeWithLove")}{" "}
                <Heart size={12} className="text-red-400" fill="currentColor" />
              </span>
            </div>

            <div className="flex items-center gap-4 text-stone-400 text-sm">
              <Link
                href="/privacy"
                className="hover:text-white transition-colors duration-200"
              >
                {t("privacy")}
              </Link>
              <Link
                href="/terms"
                className="hover:text-white transition-colors duration-200"
              >
                {t("terms")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
