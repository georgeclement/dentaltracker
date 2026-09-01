"use client";

import React, { useState } from "react";
import { X, Check, Save, UserCheck, Stethoscope, MessageSquare, Award, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EncounterItem } from "./EncounterDetailModal";
import { apiClient } from "@/lib/api-client";

interface FacultyEvaluationModalProps {
  encounter: EncounterItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSaveEvaluation: (updated: EncounterItem) => void;
}

export function FacultyEvaluationModal({ encounter, isOpen, onClose, onSaveEvaluation }: FacultyEvaluationModalProps) {
  const [facultyRating, setFacultyRating] = useState("4 (Proficient)");
  const [codaCriteriaMatch, setCodaCriteriaMatch] = useState("Acceptable");
  const [facultyNotes, setFacultyNotes] = useState("Good cavity prep ergonomics. Ensure matrix band is tightened properly on mesial surface.");
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  if (!isOpen || !encounter) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const updatedItem: EncounterItem = {
      ...encounter,
      instructorEval: facultyRating,
      status: "Approved",
      reflection: `${encounter.reflection || ""} | Faculty Feedback: ${facultyNotes}`
    };

    try {
      const numericId = (encounter as any).raw_id || parseInt(encounter.id.replace(/\D/g, "")) || 1;
      await apiClient.evaluateEncounter(numericId, {
        instructor_rating: facultyRating,
        coda_criteria_match: codaCriteriaMatch,
        faculty_notes: facultyNotes
      });
      setIsSaved(true);
      setTimeout(() => {
        onSaveEvaluation(updatedItem);
        setIsSaved(false);
        onClose();
      }, 500);
    } catch (err: any) {
      setError(err.message || "Failed to submit faculty evaluation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto no-scrollbar">
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto no-scrollbar bg-card border border-border rounded-2xl shadow-2xl my-auto">
        <div className="bg-gradient-to-r from-cyan-950 via-slate-900 to-indigo-950 p-6 text-white border-b border-border/50 flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge className="bg-cyan-500/20 text-cyan-300 border-cyan-500/30 font-mono text-xs">
                Faculty Evaluation Flow
              </Badge>
              <Badge variant="outline" className="text-xs">
                {encounter.id}
              </Badge>
            </div>
            <h2 className="text-xl font-bold tracking-tight">Faculty Clinical Debrief & Grade</h2>
            <p className="text-xs text-slate-300 mt-1">
              Review student self-assessment and submit official faculty rating for Cohen's Kappa calculation.
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs text-foreground">
          {error && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <div className="p-3 bg-muted/40 rounded-xl border border-border/50 space-y-1">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-indigo-700 dark:text-indigo-300">{encounter.cdt}</span>
              <span className="text-muted-foreground">{encounter.site}</span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Student Self-Rating: <strong className="text-indigo-700 dark:text-indigo-400">{encounter.studentEval}</strong>
            </p>
          </div>

          <div>
            <label className="block font-medium mb-1 text-cyan-700 dark:text-cyan-400">Official Faculty Evaluation (Dreyfus 1-5 Scale)</label>
            <select
              value={facultyRating}
              onChange={(e) => setFacultyRating(e.target.value)}
              className="w-full bg-background border border-border rounded-lg p-2.5 text-xs font-semibold text-foreground focus:ring-2 focus:ring-primary focus:outline-none [&>option]:bg-background [&>option]:text-foreground"
            >
              <option value="1 (Novice)">1 - Novice (Requires direct supervision)</option>
              <option value="2 (Advanced Beginner)">2 - Advanced Beginner (Needs guidance)</option>
              <option value="3 (Competent)">3 - Competent (Meets standard independently)</option>
              <option value="4 (Proficient)">4 - Proficient (Exceeds standard)</option>
              <option value="5 (Expert)">5 - Expert (Mastery level)</option>
            </select>
          </div>

          <div>
            <label className="block font-medium mb-1 text-muted-foreground">CODA Procedure Rubric Criterion</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCodaCriteriaMatch("Acceptable")}
                className={`p-2 rounded-lg text-xs font-semibold border transition-all ${
                  codaCriteriaMatch === "Acceptable"
                    ? "bg-emerald-500/20 border-emerald-500 text-emerald-700 dark:text-emerald-300"
                    : "bg-background border-border text-muted-foreground"
                }`}
              >
                Acceptable Standard
              </button>
              <button
                type="button"
                onClick={() => setCodaCriteriaMatch("Unacceptable")}
                className={`p-2 rounded-lg text-xs font-semibold border transition-all ${
                  codaCriteriaMatch === "Unacceptable"
                    ? "bg-rose-500/20 border-rose-500 text-rose-700 dark:text-rose-300"
                    : "bg-background border-border text-muted-foreground"
                }`}
              >
                Unacceptable (Requires Remediation)
              </button>
            </div>
          </div>

          <div>
            <label className="block font-medium mb-1 text-muted-foreground">Faculty Clinical Feedback & Coaching Notes</label>
            <textarea
              rows={3}
              value={facultyNotes}
              onChange={(e) => setFacultyNotes(e.target.value)}
              className="w-full bg-muted/50 border border-border rounded-lg p-2.5 text-xs text-foreground"
              placeholder="Provide constructive feedback for student coaching plan..."
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/50">
            <Button type="button" variant="outline" onClick={onClose} className="h-9 px-4 text-xs">
              Cancel
            </Button>
            <Button type="submit" className="h-9 px-5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs gap-1.5 shadow-md shadow-cyan-500/20">
              {isSaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />} Submit Faculty Grade
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
