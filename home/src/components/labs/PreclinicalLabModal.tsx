"use client";

import React, { useState } from "react";
import { X, Check, Save, Clock, ShieldCheck, Microscope, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { apiClient } from "@/lib/api-client";

interface PreclinicalLabModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveLab: (newLab: any) => void;
}

export function PreclinicalLabModal({ isOpen, onClose, onSaveLab }: PreclinicalLabModalProps) {
  const [labExercise, setLabExercise] = useState("SIM-104: Class II Amalgam Cavity Prep & Rubber Dam");
  const [toothNumber, setToothNumber] = useState("Tooth #19 (MO)");
  const [hoursSpent, setHoursSpent] = useState("3.5");
  const [typodontMaterial, setTypodontMaterial] = useState("Typodont Arch Model B");
  const [selfScore, setSelfScore] = useState("4 (Proficient)");
  const [labNotes, setLabNotes] = useState("Clean pulpal floor depth, smooth cavosurface margins.");
  const [selectedTestId, setSelectedTestId] = useState<string>("");
  const [tests, setTests] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
      loadTests();
    }
  }, [isOpen]);

  async function loadTests() {
    try {
      const list = await apiClient.getTests();
      setTests(list);
      if (list.length > 0) {
        setSelectedTestId(list[0].id.toString());
        setLabExercise(list[0].title);
      }
    } catch (err) {
      console.warn("Failed to load tests for lab modal:", err);
    }
  }

  const handleTestChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedTestId(val);
    if (val === "") {
      setLabExercise("SIM-104: Class II Amalgam Cavity Prep & Rubber Dam");
    } else {
      const found = tests.find(t => t.id.toString() === val);
      if (found) {
        setLabExercise(found.title);
      }
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);

    const testIdNum = selectedTestId ? parseInt(selectedTestId, 10) : undefined;
    const testObj = tests.find(t => t.id.toString() === selectedTestId);
    const testTitle = testObj ? testObj.title : undefined;

    const newLabObj = {
      id: `SIM-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString().split("T")[0],
      site: "SVC Simulation Laboratory",
      cdt: labExercise,
      type: "Typodont (Sim Lab)",
      duration: `${hoursSpent} hrs`,
      asa: "N/A (Simulation)",
      studentEval: selfScore,
      instructorEval: "4 (Proficient)",
      status: "Approved",
      reflection: `Sim Lab Exercise: ${toothNumber} - ${labNotes}`,
      test_id: testIdNum,
      test_title: testTitle
    };

    try {
      const res = await apiClient.createEncounter({
        date: newLabObj.date,
        site: newLabObj.site,
        cdt_code: labExercise,
        encounter_type: "Typodont (Sim Lab)",
        duration_mins: Math.round(parseFloat(hoursSpent) * 60) || 120,
        asa_classification: "N/A (Simulation)",
        student_rating: selfScore,
        reflection: newLabObj.reflection,
        test_id: testIdNum
      });
      if (res && res.encounter_code) {
        newLabObj.id = res.encounter_code;
      }
      onSaveLab(newLabObj);
      onClose();
    } catch (err: any) {
      console.warn("API create lab error, saving locally:", err.message);
      onSaveLab(newLabObj);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto no-scrollbar">
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto no-scrollbar bg-card border border-border rounded-2xl shadow-2xl my-auto">
        <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-indigo-950 p-6 text-white border-b border-border/50 flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 text-xs">
                Skagit Valley College Simulation Lab
              </Badge>
            </div>
            <h2 className="text-xl font-bold tracking-tight">Log Preclinical Laboratory Exercise</h2>
            <p className="text-xs text-slate-300 mt-1">
              Document typodont simulations, hours, and skill assessments in the simulation lab.
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs text-foreground">
          {/* Associated Practical Exam Selector */}
          <div>
            <label className="block font-medium mb-1 text-muted-foreground flex items-center justify-between">
              <span>Associated Practical Exam / Test (Faculty Assigned)</span>
              <span className="text-[10px] text-muted-foreground font-normal">Optional Link</span>
            </label>
            <select
              value={selectedTestId}
              onChange={handleTestChange}
              className="w-full bg-background border border-border rounded-xl p-2.5 text-xs font-semibold text-foreground focus:outline-none focus:ring-1 focus:ring-primary [&>option]:bg-background [&>option]:text-foreground"
            >
              <option value="">-- No Specific Exam (General Lab Practice) --</option>
              {tests.map((t) => (
                <option key={t.id} value={t.id.toString()}>
                  🎯 {t.title} ({t.coda_standard || "CODA Standard"})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-medium mb-1 text-muted-foreground">Preclinical Lab Exercise Title</label>
            <Input
              value={labExercise}
              onChange={(e) => setLabExercise(e.target.value)}
              className="bg-background border-border text-xs text-foreground font-semibold h-10"
              placeholder="e.g. Class II Amalgam Cavity Prep & Rubber Dam"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium mb-1 text-muted-foreground">Tooth Number / Surface</label>
              <Input
                value={toothNumber}
                onChange={(e) => setToothNumber(e.target.value)}
                className="bg-background border-border text-xs h-10 text-foreground"
                placeholder="e.g. Tooth #19 (MO)"
              />
            </div>
            <div>
              <label className="block font-medium mb-1 text-muted-foreground">Lab Hours Spent</label>
              <Input
                type="number"
                step="0.5"
                value={hoursSpent}
                onChange={(e) => setHoursSpent(e.target.value)}
                className="bg-background border-border text-xs h-10 text-foreground"
                placeholder="e.g. 3.5"
              />
            </div>
          </div>

          <div>
            <label className="block font-medium mb-1 text-muted-foreground">Student Self-Rating (Simulation Rubric)</label>
            <select
              value={selfScore}
              onChange={(e) => setSelfScore(e.target.value)}
              className="w-full bg-background border border-border rounded-xl p-2.5 text-xs font-semibold text-foreground focus:outline-none focus:ring-1 focus:ring-primary [&>option]:bg-background [&>option]:text-foreground"
            >
              <option value="1 (Novice)">1 - Novice (Preparation needs refinement)</option>
              <option value="2 (Advanced Beginner)">2 - Advanced Beginner (Minor margin flaws)</option>
              <option value="3 (Competent)">3 - Competent (Satisfies lab rubric)</option>
              <option value="4 (Proficient)">4 - Proficient (Exceeds lab rubric)</option>
              <option value="5 (Expert)">5 - Expert (Mastery level prep)</option>
            </select>
          </div>

          <div>
            <label className="block font-medium mb-1 text-muted-foreground">Lab Notes & Self-Assessment</label>
            <textarea
              rows={3}
              value={labNotes}
              onChange={(e) => setLabNotes(e.target.value)}
              className="w-full bg-background border border-border rounded-xl p-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/50">
            <Button type="button" variant="outline" onClick={onClose} className="h-9 px-4 text-xs">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="h-9 px-5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs gap-1.5 shadow-md shadow-emerald-500/20">
              <Save className="w-4 h-4" /> Save Lab Record
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
