"use client";

import React, { useState } from "react";
import { Search, Sun, Moon, ShieldCheck, CheckCircle2, User, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface HeaderProps {
  activeTabTitle: string;
  currentUser: { name: string; role: "student" | "instructor"; email: string };
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onOpenMobileMenu?: () => void;
}

export function Header({ 
  activeTabTitle, 
  currentUser, 
  searchQuery, 
  setSearchQuery,
  onOpenMobileMenu
}: HeaderProps) {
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

  return (
    <header className="h-16 shrink-0 border-b border-border/60 bg-background/80 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20 w-full min-w-0">
      {/* Mobile Hamburger + Title & Institutional Badge */}
      <div className="flex items-center gap-2.5 min-w-0">
        {onOpenMobileMenu && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onOpenMobileMenu}
            className="lg:hidden w-9 h-9 rounded-xl text-muted-foreground hover:text-foreground shrink-0"
            aria-label="Open Navigation Menu"
          >
            <Menu className="w-5 h-5" />
          </Button>
        )}

        <h1 className="text-sm sm:text-base font-bold tracking-tight text-foreground truncate">
          {activeTabTitle}
        </h1>
        <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-[10px] hidden md:inline-flex shrink-0">
          SVC RFP #2026-110
        </Badge>
      </div>

      {/* Right Controls: Search, Theme Toggle, Profile Badge */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">

        {/* Search Bar */}
        <div className="relative hidden sm:block">
          <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search CDT, site..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 bg-muted/40 border-border text-xs h-9 w-36 md:w-56 focus-visible:ring-primary"
          />
        </div>

        {/* Theme Toggle */}
        <Button
          variant="outline"
          size="icon"
          onClick={toggleDarkMode}
          className="w-9 h-9 rounded-xl border-border/60 shrink-0"
          aria-label="Toggle Dark Mode"
        >
          {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-primary" />}
        </Button>

        {/* User Profile Badge */}
        <div className="flex items-center gap-2 pl-2 border-l border-border/50 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center text-xs font-bold shrink-0">
            <User className="w-4 h-4" />
          </div>
          <div className="hidden md:block text-left min-w-0">
            <p className="text-xs font-semibold text-foreground leading-tight truncate">{currentUser.name}</p>
            <span className="text-[10px] text-muted-foreground block capitalize font-medium truncate">
              {currentUser.role === "student" ? "Student (Cohort 3-B)" : "Faculty Evaluator"}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
