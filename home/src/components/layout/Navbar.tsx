"use client";

import React, { useState } from "react";
import { 
  Activity, 
  BookOpen, 
  CheckCircle2, 
  ShieldCheck, 
  Users, 
  Award, 
  Sliders, 
  Sun, 
  Moon, 
  Sparkles,
  FileSpreadsheet,
  Stethoscope
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userRole: "student" | "instructor" | "admin";
  setUserRole: (role: "student" | "instructor" | "admin") => void;
  currentUser?: { name: string; role: "student" | "instructor" | "admin"; email: string } | null;
  onLogout?: () => void;
}

export function Navbar({ activeTab, setActiveTab, userRole, setUserRole, currentUser, onLogout }: NavbarProps) {
  const [isDark, setIsDark] = useState(true);

  const toggleDarkMode = () => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.remove("dark");
      setIsDark(false);
    } else {
      root.classList.add("dark");
      setIsDark(true);
    }
  };

  const navItems = [
    { id: "overview", label: "Dashboard Overview", icon: Activity },
    { id: "encounters", label: "dEF Encounters & Labs", icon: Stethoscope },
    { id: "competencies", label: "EPA & Competencies", icon: Award },
    { id: "calibration", label: "Inter-rater Calibration", icon: Sliders },
    { id: "reports", label: "CODA Reports", icon: FileSpreadsheet },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-xl">
      {/* Top Banner for Institutional Context & Accessibility */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-cyan-950 text-slate-200 px-4 py-1.5 text-xs flex justify-between items-center border-b border-indigo-500/20">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-indigo-500/20 text-indigo-300 border-indigo-500/30 text-[10px] uppercase font-mono tracking-wider">
            SVC RFP #2026-110
          </Badge>
          <span className="hidden sm:inline text-slate-300">
            Skagit Valley College — Dental Therapy Program Tracker Enhancement
          </span>
        </div>
        <div className="flex items-center gap-3 text-slate-300">
          <span className="flex items-center gap-1 text-[11px] text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5" /> Section 508 Compliant
          </span>
          <span className="text-slate-600">|</span>
          <span className="text-[11px]">FERPA & HIPAA Secure</span>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        {/* Brand / Logo */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab("overview")}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 ring-1 ring-white/20">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="font-bold text-base tracking-tight flex items-center gap-1.5">
              <span>Dental Tracker Pro</span>
              <span className="text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 px-1.5 py-0.5 rounded font-mono">
                v2.0
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground hidden sm:block">
              Simulation Lab & Clinical Encounter Assessment Engine
            </p>
          </div>
        </div>

        {/* Navigation Tabs (Desktop) */}
        <nav className="hidden lg:flex items-center gap-1 bg-muted/50 p-1 rounded-xl border border-border/50" aria-label="Main Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-md shadow-indigo-500/15 font-semibold"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* User Role Switcher & Settings */}
        <div className="flex items-center gap-3">
          {/* Role Switcher Pill */}
          <div className="flex items-center bg-muted/60 p-1 rounded-lg border border-border/60 text-xs">
            <span className="text-[11px] font-medium text-muted-foreground px-2 hidden sm:inline">Role:</span>
            <button
              onClick={() => setUserRole("student")}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all ${
                userRole === "student"
                  ? "bg-indigo-600 text-white shadow-sm font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Student
            </button>
            <button
              onClick={() => setUserRole("instructor")}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all ${
                userRole === "instructor"
                  ? "bg-cyan-600 text-white shadow-sm font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Faculty
            </button>
            <button
              onClick={() => setUserRole("admin")}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all ${
                userRole === "admin"
                  ? "bg-purple-600 text-white shadow-sm font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Admin
            </button>
          </div>

          {/* Theme Toggle & Logout */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={toggleDarkMode}
              className="w-9 h-9 rounded-lg border-border/60"
              aria-label="Toggle Dark Mode"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
            </Button>

            {onLogout && (
              <Button
                variant="outline"
                size="sm"
                onClick={onLogout}
                className="h-9 px-3 text-xs text-rose-400 border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-300"
              >
                Log Out
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Sub-nav for mobile screens */}
      <div className="flex lg:hidden overflow-x-auto gap-1 p-2 bg-muted/30 border-t border-border/40 scrollbar-none">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${
                isActive
                  ? "bg-primary text-primary-foreground font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
