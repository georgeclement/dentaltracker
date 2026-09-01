"use client";

import React, { useState, useEffect } from "react";
import { X, Check, Save, Trash2, Edit3, ShieldCheck, MapPin, Clock, UserCheck, Stethoscope, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { apiClient } from "@/lib/api-client";

export interface EncounterItem {
  id: string;
  date: string;
  site: string;
  cdt: string;
  type: string;
  duration: string;
  asa: string;
  studentEval: string;
  instructorEval: string;
  status: string;
  reflection?: string;
  test_id?: number;
  test_title?: string;
}

interface EncounterDetailModalProps {
  encounter: EncounterItem | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (updatedEncounter: EncounterItem) => void;
  onDelete: (id: string) => void;
  userRole: "student" | "instructor";
}

export function EncounterDetailModal({
  encounter,
  isOpen,
  onClose,
  onUpdate,
  onDelete,
  userRole
}: EncounterDetailModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [site, setSite] = useState("");
  const [cdt, setCdt] = useState("");
  const [studentEval, setStudentEval] = useState("");
  const [instructorEval, setInstructorEval] = useState("");
  const [reflection, setReflection] = useState("");
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    if (encounter) {
      setSite(encounter.site);
      setCdt(encounter.cdt);
      setStudentEval(encounter.studentEval);
      setInstructorEval(encounter.instructorEval);
      setReflection(encounter.reflection || "Patient procedure executed under faculty supervision.");
      setIsEditing(false);
      setError("");
    }
  }, [encounter]);

  if (!isOpen || !encounter) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const updated: EncounterItem = {
      ...encounter,
      site,
      cdt,
      studentEval,
      instructorEval,
      reflection,
      status: instructorEval.includes("Pending") ? "Pending Calibration" : "Approved"
    };

    try {
      const numericId = (encounter as any).raw_id || parseInt(encounter.id.replace(/\D/g, "")) || 1;
      await apiClient.updateEncounter(numericId, {
        site,
        cdt_code: cdt,
        student_rating: studentEval,
        instructor_rating: userRole === "instructor" ? instructorEval : undefined,
        reflection
      });
      onUpdate(updated);
      setIsSaved(true);
      setTimeout(() => {
        setIsSaved(false);
        setIsEditing(false);
        onClose();
      }, 500);
    } catch (err: any) {
      setError(err.message || "Failed to update encounter on backend server.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (confirm(`Are you sure you want to delete encounter ${encounter.id}?`)) {
      try {
        const numericId = (encounter as any).raw_id || parseInt(encounter.id.replace(/\D/g, "")) || 1;
        await apiClient.deleteEncounter(numericId);
        onDelete(encounter.id);
        onClose();
      } catch (err: any) {
        setError(err.message || "Failed to delete encounter on backend server.");
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto no-scrollbar">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto no-scrollbar bg-card border border-border rounded-2xl shadow-2xl my-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-cyan-950 p-6 text-white border-b border-border/50 flex justify-between items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <Badge className="bg-indigo-500/20 text-indigo-300 border-indigo-500/30 font-mono text-xs">
                {encounter.id}
              </Badge>
              <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 text-xs">
                {encounter.status}
              </Badge>
              {encounter.test_title && (
                <Badge className="bg-cyan-500/20 text-cyan-300 border-cyan-500/30 text-xs">
                  🎯 Exam: {encounter.test_title}
                </Badge>
              )}
            </div>
            <h2 className="text-xl font-bold tracking-tight">Clinical Encounter Details & Edit</h2>
            <p className="text-xs text-slate-300 mt-1">
              Logged on {encounter.date} • {encounter.type}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
            aria-label="Close Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {!isEditing ? (
          <div className="p-6 space-y-5 text-xs text-foreground">
            {error && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-muted/30 p-4 rounded-xl border border-border/50">
              <div>
                <span className="text-muted-foreground block text-[11px]">Clinical Site</span>
                <span className="font-semibold text-foreground flex items-center gap-1.5 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-cyan-700 dark:text-cyan-400" /> {encounter.site}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground block text-[11px]">Duration & ASA Score</span>
                <span className="font-semibold text-foreground flex items-center gap-1.5 mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-indigo-700 dark:text-indigo-400" /> {encounter.duration} ({encounter.asa})
                </span>
              </div>
            </div>

            <div>
              <span className="text-muted-foreground block text-[11px]">CDT Code & Procedure Description</span>
              <div className="font-semibold text-indigo-700 dark:text-indigo-300 text-sm mt-0.5">{encounter.cdt}</div>
            </div>

            {/* Evaluation Scores comparison */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-background p-4 rounded-xl border border-border/60">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-indigo-700 dark:text-indigo-400">Student Self-Assessment</span>
                <div className="text-sm font-bold text-foreground">{encounter.studentEval}</div>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-semibold text-cyan-700 dark:text-cyan-400">Faculty / Instructor Rating</span>
                <div className="text-sm font-bold text-foreground">{encounter.instructorEval}</div>
              </div>
            </div>

            <div>
              <span className="text-muted-foreground block text-[11px]">Reflection & Debrief Notes</span>
              <p className="p-3 bg-muted/40 rounded-lg text-foreground mt-1 italic">
                "{reflection}"
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-border/50">
              {userRole === "instructor" && (
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={handleDelete}
                  className="h-9 px-3 text-xs gap-1.5"
                >
                  <Trash2 className="w-4 h-4" /> Delete Record
                </Button>
              )}
              <div className="flex items-center gap-2 ml-auto">
                <Button type="button" variant="outline" onClick={onClose} className="h-9 px-4 text-xs">
                  Close
                </Button>
                <Button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="h-9 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs gap-1.5"
                >
                  <Edit3 className="w-4 h-4" /> Edit Record
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="p-6 space-y-4 text-xs text-foreground">
            <div>
              <label className="block font-medium mb-1 text-muted-foreground">Clinical Site</label>
              <select
                value={site}
                onChange={(e) => setSite(e.target.value)}
                className="w-full bg-muted/50 border border-border rounded-lg p-2.5 text-xs text-foreground focus:ring-2 focus:ring-primary focus:outline-none [&>option]:bg-background [&>option]:text-foreground"
              >
                <option value="Swinomish Dental Clinic">Swinomish Dental Clinic</option>
                <option value="SVC Simulation Laboratory">SVC Simulation Laboratory</option>
                <option value="Preceptorship Site A - Mount Vernon">Preceptorship Site A - Mount Vernon</option>
                <option value="Community Rotation - Anacortes">Community Rotation - Anacortes</option>
              </select>
            </div>

            <div>
              <label className="block font-medium mb-1 text-muted-foreground">CDT Code</label>
              <Input
                value={cdt}
                onChange={(e) => setCdt(e.target.value)}
                className="bg-muted/50 border-border text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium mb-1 text-indigo-700 dark:text-indigo-400">Student Self-Rating</label>
                <select
                  value={studentEval}
                  onChange={(e) => setStudentEval(e.target.value)}
                  className="w-full bg-background border border-border rounded-lg p-2 text-xs text-foreground focus:ring-2 focus:ring-primary focus:outline-none [&>option]:bg-background [&>option]:text-foreground"
                >
                  <option value="1 (Novice)">1 (Novice)</option>
                  <option value="2 (Advanced Beginner)">2 (Advanced Beginner)</option>
                  <option value="3 (Competent)">3 (Competent)</option>
                  <option value="4 (Proficient)">4 (Proficient)</option>
                  <option value="5 (Expert)">5 (Expert)</option>
                </select>
              </div>

              <div>
                <label className="block font-medium mb-1 text-cyan-700 dark:text-cyan-400">Faculty Rating</label>
                <select
                  value={instructorEval}
                  onChange={(e) => setInstructorEval(e.target.value)}
                  disabled={userRole === "student"}
                  className="w-full bg-background border border-border rounded-lg p-2 text-xs text-foreground focus:ring-2 focus:ring-primary focus:outline-none [&>option]:bg-background [&>option]:text-foreground"
                >
                  <option value="1 (Novice)">1 (Novice)</option>
                  <option value="2 (Advanced Beginner)">2 (Advanced Beginner)</option>
                  <option value="3 (Competent)">3 (Competent)</option>
                  <option value="4 (Proficient)">4 (Proficient)</option>
                  <option value="5 (Expert)">5 (Expert)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-medium mb-1 text-muted-foreground">Reflection Notes</label>
              <textarea
                rows={3}
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                className="w-full bg-muted/50 border border-border rounded-lg p-2.5 text-xs text-foreground"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/50">
              <Button type="button" variant="outline" onClick={() => setIsEditing(false)} className="h-9 px-4 text-xs">
                Cancel
              </Button>
              <Button type="submit" className="h-9 px-5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs gap-1.5">
                {isSaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />} Save Changes
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
