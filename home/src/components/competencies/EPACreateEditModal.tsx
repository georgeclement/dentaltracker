"use client";

import React, { useState } from "react";
import { X, Check, Save, Plus, Award, Layers, BookOpen, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { apiClient } from "@/lib/api-client";

interface EPACreateEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveEPA: (newEpa: any) => void;
  editingEpa?: any | null;
}

export function EPACreateEditModal({ isOpen, onClose, onSaveEPA, editingEpa }: EPACreateEditModalProps) {
  const [domain, setDomain] = useState("Domain 2: Direct Restorative Care");
  const [codaStandard, setCodaStandard] = useState("CODA Standard 2-12");
  const [epaCode, setEpaCode] = useState("EPA 2.4");
  const [epaName, setEpaName] = useState("Complex Multi-Surface Restoration");
  const [criteria, setCriteria] = useState("Cavity margin precision, rubber dam isolation, matrix contact tightness.");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  React.useEffect(() => {
    if (isOpen) {
      if (editingEpa) {
        setDomain(editingEpa.domain || "Domain 2: Direct Restorative Care");
        setCodaStandard(editingEpa.coda_standard || editingEpa.codaStandard || "CODA Standard 2-12");
        setEpaCode(editingEpa.code || editingEpa.id || "EPA 2.4");
        setEpaName(editingEpa.name || editingEpa.title || "");
        setCriteria(editingEpa.rubric_criteria || editingEpa.criteria || "");
      } else {
        setDomain("Domain 1: Health Promotion & Disease Prevention");
        setCodaStandard("CODA Standard 2-8");
        setEpaCode(`EPA ${Math.floor(Math.random() * 5 + 1)}.${Math.floor(Math.random() * 9 + 1)}`);
        setEpaName("");
        setCriteria("");
      }
      setError("");
    }
  }, [isOpen, editingEpa]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const newEpaObj = {
      id: editingEpa?.id || epaCode,
      code: epaCode,
      name: epaName,
      domain,
      codaStandard,
      coda_standard: codaStandard,
      criteria,
      rubric_criteria: criteria,
      target_level: "4 (Proficient)",
      level: "Competent",
      score: 4.0,
      status: "In Progress"
    };

    try {
      if (editingEpa && (editingEpa.raw_id || typeof editingEpa.id === "number")) {
        const epaId = editingEpa.raw_id || editingEpa.id;
        await apiClient.updateEPA(epaId, newEpaObj);
      } else {
        await apiClient.createEPA(newEpaObj);
      }
      onSaveEPA(newEpaObj);
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to save EPA competency rule on backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto no-scrollbar">
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto no-scrollbar bg-card border border-border rounded-2xl shadow-2xl my-auto">
        <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 p-6 text-white border-b border-border/50 flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30 text-xs">
                Admin Competency Management
              </Badge>
            </div>
            <h2 className="text-xl font-bold tracking-tight">
              {editingEpa ? `Edit EPA Rule: ${editingEpa.code || editingEpa.id}` : "Create New EPA Rule & Rubric"}
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              Define Entrustable Professional Activities & CODA mapping without custom coding (RFP Q19).
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
          >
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
          <div>
            <label className="block font-medium mb-1 text-muted-foreground">Domain of Competency</label>
            <select
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="w-full bg-background border border-border rounded-xl p-2.5 text-xs text-foreground focus:ring-2 focus:ring-primary focus:outline-none [&>option]:bg-background [&>option]:text-foreground"
            >
              <option value="Domain 1: Health Promotion & Disease Prevention">Domain 1: Health Promotion & Disease Prevention</option>
              <option value="Domain 2: Direct Restorative Care">Domain 2: Direct Restorative Care</option>
              <option value="Domain 3: Periodontal & Surgical Therapy">Domain 3: Periodontal & Surgical Therapy</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium mb-1 text-muted-foreground">EPA Code / Identifier</label>
              <Input
                value={epaCode}
                onChange={(e) => setEpaCode(e.target.value)}
                className="bg-background border-border text-xs font-mono text-foreground h-10"
                placeholder="e.g. EPA 2.4"
              />
            </div>
            <div>
              <label className="block font-medium mb-1 text-muted-foreground">CODA Standard Reference</label>
              <Input
                value={codaStandard}
                onChange={(e) => setCodaStandard(e.target.value)}
                className="bg-background border-border text-xs text-foreground h-10"
                placeholder="e.g. CODA Standard 2-12"
              />
            </div>
          </div>

          <div>
            <label className="block font-medium mb-1 text-muted-foreground">EPA Competency Title</label>
            <Input
              value={epaName}
              onChange={(e) => setEpaName(e.target.value)}
              className="bg-background border-border text-xs font-semibold text-foreground h-10"
            />
          </div>

          <div>
            <label className="block font-medium mb-1 text-muted-foreground">Evaluation Criteria & Rubric Definition</label>
            <textarea
              rows={3}
              value={criteria}
              onChange={(e) => setCriteria(e.target.value)}
              className="w-full bg-background border border-border rounded-xl p-2.5 text-xs text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
              placeholder="Describe rubric scoring guidance for Acceptable vs Unacceptable..."
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-border/50">
            <Button type="button" variant="outline" onClick={onClose} className="h-9 px-4 text-xs">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="h-9 px-5 bg-purple-600 hover:bg-purple-500 text-white text-xs gap-1.5 shadow-md shadow-purple-500/20">
              <Save className="w-4 h-4" /> Save EPA Standard
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
