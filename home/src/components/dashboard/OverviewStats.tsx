import React, { useState, useEffect } from "react";
import { 
  Users, 
  Stethoscope, 
  Clock, 
  Award, 
  TrendingUp, 
  Scale, 
  Building2, 
  CheckCircle2,
  Sparkles
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiClient } from "@/lib/api-client";

interface OverviewStatsProps {
  userRole: "student" | "instructor";
  onOpenNewEncounter: () => void;
}

export function OverviewStats({ userRole, onOpenNewEncounter }: OverviewStatsProps) {
  const [stats, setStats] = useState<any>({
    total_encounters: 0,
    total_hours: 0,
    pending_reviews: 0,
    approved_encounters: 0,
    cleared_epas: "0 / 0",
    epa_completion_pct: 0,
    kappa_score: 0.0,
    reliability_status: "No Data"
  });

  useEffect(() => {
    async function loadStats() {
      try {
        const liveStats = await apiClient.getDashboardStats();
        if (liveStats) {
          setStats(liveStats);
        }
      } catch (err) {
        console.warn("Error loading dashboard stats from API:", err);
      }
    }
    loadStats();
  }, []);

  return (
    <div className="space-y-6">
      {/* Top Banner Contextual Welcome */}
      <div className="rounded-2xl bg-card border border-border/80 p-6 backdrop-blur-xl relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge className="bg-primary/10 text-primary border border-primary/20 text-xs px-2.5 py-0.5">
                <Sparkles className="w-3 h-3 mr-1" /> Active Term 2026-2027
              </Badge>
              <Badge className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 text-xs px-2.5 py-0.5">
                Cohort 3 Clinicals
              </Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              {userRole === "student" ? "Welcome, Student Log Portal (Cohort 3-B)" : "Faculty Calibration & Evaluation Hub"}
            </h1>
            <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
              Track simulation lab assessments, dEF clinical encounters across rotation sites, Entrustable Professional Activities (EPAs), and inter-rater reliability calibration.
            </p>
          </div>

          {userRole === "student" && (
            <div className="flex items-center gap-3">
              <button
                onClick={onOpenNewEncounter}
                className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs sm:text-sm shadow-md shadow-primary/20 transition-all flex items-center gap-2 shrink-0"
              >
                <Stethoscope className="w-4 h-4" />
                <span>+ Log Encounter / Lab</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* KPI Cards Grid */}
      {(() => {
        const totalEncounters = stats.total_encounters ?? stats.total_cohort_encounters ?? 0;
        const totalHours = stats.total_hours ?? stats.total_cohort_hours ?? 0;
        const approvedEncounters = stats.approved_encounters ?? stats.total_approved_encounters ?? 0;
        const kappaScore = stats.kappa_score ?? stats.personal_kappa_score ?? stats.cohort_kappa_score ?? 0.0;

        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Clinical Encounters */}
            <Card className="glass-card border-border/80 relative overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {userRole === "instructor" ? "Total Cohort Encounters" : "Total dEF Encounters"}
                </CardTitle>
                <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <Stethoscope className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-black tracking-tight text-foreground">
                  {totalEncounters}
                </div>
                <div className="flex items-center gap-1.5 mt-2 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>{approvedEncounters} Approved Encounters</span>
                </div>
                <p className="text-[11px] text-muted-foreground mt-1">Swinomish & Community sites</p>
              </CardContent>
            </Card>

            {/* Card 2: Inter-rater Reliability Cohen's Kappa */}
            <Card className="glass-card border-border/80 relative overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Inter-rater Reliability ($\kappa$)
                </CardTitle>
                <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <Scale className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black tracking-tight text-primary">{kappaScore}</span>
                  <Badge className="bg-primary/10 text-primary text-[10px] border-primary/20">
                    {stats.reliability_status}
                  </Badge>
                </div>
                <p className="text-[11px] text-muted-foreground mt-2">
                  {userRole === "instructor" ? "Cohort-wide Faculty Calibration (Cohen's Kappa)" : "Personal Self-Eval vs Faculty Score (Cohen's Kappa)"}
                </p>
              </CardContent>
            </Card>

            {/* Card 3: Preclinical Lab Hours */}
            <Card className="glass-card border-border/80 relative overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Clinical & Lab Hours
                </CardTitle>
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                  <Clock className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-black tracking-tight text-foreground">
                  {totalHours} hrs
                </div>
                <div className="w-full bg-muted/60 h-2 rounded-full mt-3 overflow-hidden">
                  <div 
                    className="bg-emerald-600 dark:bg-emerald-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${Math.min(100, Math.round((totalHours / 80) * 100))}%` }} 
                  />
                </div>
                <p className="text-[11px] text-muted-foreground mt-1.5">Simulation Laboratory target: 80 hrs</p>
              </CardContent>
            </Card>

            {/* Card 4: EPA Competency Progression */}
            <Card className="glass-card border-border/80 relative overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  CODA EPA Competency Rate
                </CardTitle>
                <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-700 dark:text-purple-400 flex items-center justify-center">
                  <Award className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-black tracking-tight text-foreground">
                  {stats.epa_completion_pct || 0}%
                </div>
                <div className="flex items-center gap-1 mt-2 text-xs text-purple-700 dark:text-purple-400 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{stats.cleared_epas} EPAs Cleared</span>
                </div>
                <p className="text-[11px] text-muted-foreground mt-1">Ready for pre-graduation preceptorship</p>
              </CardContent>
            </Card>
          </div>
        );
      })()}
    </div>
  );
}
