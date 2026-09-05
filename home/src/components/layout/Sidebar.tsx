"use client";

import React from "react";
import { 
  Activity, 
  Stethoscope, 
  Award, 
  Sliders, 
  FileSpreadsheet, 
  ShieldCheck, 
  LogOut, 
  Plus, 
  CheckCircle2,
  X,
  UserCheck,
  Layers,
  Users
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: { name: string; role: "student" | "instructor"; email: string };
  onLogout: () => void;
  onOpenNewEncounter: () => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export function Sidebar({ 
  activeTab, 
  setActiveTab, 
  currentUser, 
  onLogout,
  onOpenNewEncounter,
  isOpenMobile,
  onCloseMobile
}: SidebarProps) {
  // Role-based Navigation Tabs
  const getNavItems = () => {
    const role = currentUser.role;
    
    if (role === "student") {
      return [
        { id: "overview", label: "My Student Dashboard", icon: Activity, badge: null },
        { id: "encounters", label: "My Clinical & Lab Logs", icon: Stethoscope, badge: null },
        { id: "competencies", label: "My EPA Progress Matrix", icon: Award, badge: null },
        { id: "batches", label: "Batches & Tests", icon: Layers, badge: "2 Batches" },
      ];
    } else {
      // Faculty Instructor Role
      return [
        { id: "overview", label: "Faculty Grading Dashboard", icon: Activity, badge: "Pending" },
        { id: "encounters", label: "Encounter Evaluation Queue", icon: Stethoscope, badge: null },
        { id: "competencies", label: "EPA & Student Coaching", icon: Award, badge: null },
        { id: "batches", label: "Batches & Practical Tests", icon: Layers, badge: "2 Batches" },
        { id: "students", label: "Student Directory", icon: Users, badge: "Roster" },
        { id: "calibration", label: "Inter-rater Calibration", icon: Sliders, badge: "κ Engine" },
        { id: "reports", label: "CODA Accreditation Reports", icon: FileSpreadsheet, badge: "CSV" },
      ];
    }
  };

  const navItems = getNavItems();

  const sidebarContent = (
    <div className="w-64 bg-card border-r border-border/60 flex flex-col justify-between h-full sticky top-0 z-30 transition-all no-scrollbar overflow-y-auto">
      {/* Top Branding Section */}
      <div className="p-4 space-y-4">
        {/* Logo & Mobile Close */}
        <div className="flex items-center justify-between px-2 py-1">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-primary-foreground shadow-md shadow-primary/20 ring-1 ring-white/20 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm tracking-tight text-foreground flex items-center gap-1.5 truncate">
                <span>Dental Tracker</span>
                <span className="text-[9px] bg-primary/10 text-primary border border-primary/20 px-1 py-0.2 rounded font-mono shrink-0">
                  v2.0
                </span>
              </div>
              <p className="text-[10px] text-muted-foreground truncate">
                Skagit Valley College
              </p>
            </div>
          </div>

          {/* Close button on mobile */}
          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="lg:hidden text-muted-foreground hover:text-foreground p-1 rounded-lg"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Action Button - Only for Students */}
        {currentUser.role === "student" && (
          <Button
            onClick={() => {
              onOpenNewEncounter();
              if (onCloseMobile) onCloseMobile();
            }}
            className="w-full h-10 bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-xs gap-2 shadow-md shadow-primary/20 rounded-xl"
          >
            <Plus className="w-4 h-4" />
            <span>Log Encounter / Lab</span>
          </Button>
        )}

        {/* Navigation Menu */}
        <nav className="space-y-1 pt-2" aria-label="Sidebar Navigation">
          <p className="px-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            Main Menu
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (onCloseMobile) onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/15 font-semibold"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-primary-foreground" : "text-primary/70"}`} />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                    isActive ? "bg-white/20 text-white" : "bg-muted text-muted-foreground border border-border/50"
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile & Institutional Footer */}
      <div className="p-4 border-t border-border/50 space-y-3 bg-muted/20">
        <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-card border border-border/60">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary font-bold flex items-center justify-center text-xs shrink-0 border border-primary/20">
              {currentUser.name.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-foreground truncate">{currentUser.name}</p>
              <span className="text-[10px] capitalize text-primary font-medium block truncate">
                Role: {currentUser.role}
              </span>
            </div>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={onLogout}
            className="w-7 h-7 text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10 shrink-0"
            title="Log Out"
          >
            <LogOut className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block h-screen sticky top-0 shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isOpenMobile && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity"
            onClick={onCloseMobile}
          />
          {/* Slide-out drawer */}
          <div className="relative z-50 h-full max-w-xs w-full shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
