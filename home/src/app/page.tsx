"use client";

import React, { useState, useEffect } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { LoginPage } from "@/components/auth/LoginPage";
import { OverviewStats } from "@/components/dashboard/OverviewStats";
import { InterraterCard } from "@/components/dashboard/InterraterCard";
import { EncounterFormModal } from "@/components/encounters/EncounterFormModal";
import { EncounterDetailModal, EncounterItem } from "@/components/encounters/EncounterDetailModal";
import { FacultyEvaluationModal } from "@/components/encounters/FacultyEvaluationModal";
import { PreclinicalLabModal } from "@/components/labs/PreclinicalLabModal";
import { EPAMatrix } from "@/components/competencies/EPAMatrix";
import { EPACreateEditModal } from "@/components/competencies/EPACreateEditModal";
import { CoachingPlanModal } from "@/components/coaching/CoachingPlanModal";
import { BatchTestModal } from "@/components/batches/BatchTestModal";
import { BatchManagementView } from "@/components/batches/BatchManagementView";
import { StudentManagementView } from "@/components/students/StudentManagementView";
import { CalibrationTable } from "@/components/calibration/CalibrationTable";
import { CODAReportExport } from "@/components/reports/CODAReportExport";
import { apiClient, getAccessToken, clearAccessToken } from "@/lib/api-client";
import { 
  Stethoscope, 
  Plus, 
  Clock, 
  MapPin, 
  Microscope,
  Eye,
  Edit3,
  Award
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loadingSession, setLoadingSession] = useState(true);
  const [currentUser, setCurrentUser] = useState<{ name: string; role: "student" | "instructor"; email: string }>({
    name: "",
    role: "student",
    email: ""
  });

  const [activeTab, setActiveTab] = useState("overview");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Restore tab preference on page reload
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedTab = localStorage.getItem("activeTab") || window.location.hash.replace("#", "");
      if (savedTab && tabTitles[savedTab]) {
        setActiveTab(savedTab);
      }
    }
  }, []);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      localStorage.setItem("activeTab", tab);
      window.location.hash = tab;
    }
  };

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPreclinicalLabOpen, setIsPreclinicalLabOpen] = useState(false);
  const [selectedEncounter, setSelectedEncounter] = useState<EncounterItem | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isFacultyEvalOpen, setIsFacultyEvalOpen] = useState(false);
  const [isCreateEpaOpen, setIsCreateEpaOpen] = useState(false);
  const [selectedEpaToEdit, setSelectedEpaToEdit] = useState<any | null>(null);
  const [isCoachingPlanOpen, setIsCoachingPlanOpen] = useState(false);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);

  // Search query
  const [searchQuery, setSearchQuery] = useState("");

  const tabTitles: Record<string, string> = {
    overview: "Dashboard Overview",
    encounters: "Clinical Encounters & Simulation Labs",
    competencies: "Entrustable Professional Activities (EPAs)",
    batches: "Student Batches & Multi-Batch Tests",
    students: "Student Roster & Directory Management",
    calibration: "Inter-rater Reliability & Calibration Engine",
    reports: "CODA Accreditation Reports & Exports"
  };

  // Dynamic encounter ledger loaded directly from API
  const [encounters, setEncounters] = useState<EncounterItem[]>([]);

  // Check authentication session on mount (Route Protection)
  useEffect(() => {
    async function restoreSession() {
      const token = getAccessToken();
      if (!token) {
        setIsAuthenticated(false);
        setLoadingSession(false);
        return;
      }

      try {
        const user = await apiClient.getMe();
        setCurrentUser({
          name: user.full_name || user.email,
          role: user.role,
          email: user.email
        });
        setIsAuthenticated(true);

        await loadEncountersFromAPI();
      } catch (err) {
        console.warn("Session restore failed:", err);
        clearAccessToken();
        setIsAuthenticated(false);
      } finally {
        setLoadingSession(false);
      }
    }
    restoreSession();
  }, []);

  const loadEncountersFromAPI = async () => {
    try {
      const liveData = await apiClient.getEncounters();
      if (liveData) {
        const mapped: EncounterItem[] = liveData.map((item: any) => ({
          id: item.encounter_code || `ENC-${item.id}`,
          raw_id: item.id,
          date: item.date || "",
          site: item.site || "",
          cdt: item.cdt_code || "",
          type: item.encounter_type || "",
          duration: `${item.duration_mins || 0} mins`,
          asa: item.asa_classification || "",
          studentEval: item.student_rating || "",
          instructorEval: item.instructor_rating || "Pending Review",
          status: item.status || "Pending Calibration",
          reflection: item.reflection || "",
          test_id: item.test_id,
          test_title: item.test_title
        }));
        setEncounters(mapped);
      }
    } catch (e) {
      console.warn("Failed to load live encounters list:", e);
    }
  };

  const handleLoginSuccess = async (user: { name: string; role: "student" | "instructor"; email: string }) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
    await loadEncountersFromAPI();
  };

  const handleLogout = () => {
    apiClient.logout();
    setIsAuthenticated(false);
  };

  // CRUD Handlers connected directly with API client
  const handleAddEncounter = async () => {
    const newEncData = {
      date: new Date().toISOString().split("T")[0],
      site: "Swinomish Dental Clinic",
      cdt_code: "D2391 - Resin Composite 1 Surface",
      encounter_type: "Live Patient",
      duration_mins: 45,
      asa_classification: "ASA II",
      student_rating: "4 (Proficient)",
      reflection: "New clinical encounter logged via Dental Tracker form."
    };

    try {
      await apiClient.createEncounter(newEncData);
      await loadEncountersFromAPI();
    } catch (e) {
      console.warn("API create encounter failed:", e);
    }
  };

  const handleAddPreclinicalLab = async (newLab: EncounterItem) => {
    await loadEncountersFromAPI();
  };

  const handleUpdateEncounter = async (updated: EncounterItem) => {
    try {
      const numericId = (updated as any).raw_id || parseInt(updated.id.replace(/\D/g, "")) || 1;
      await apiClient.updateEncounter(numericId, {
        site: updated.site,
        cdt_code: updated.cdt,
        student_rating: updated.studentEval,
        instructor_rating: currentUser.role === "instructor" ? updated.instructorEval : undefined,
        reflection: updated.reflection
      });
      await loadEncountersFromAPI();
    } catch (err) {
      console.warn("API update encounter failed:", err);
      setEncounters(encounters.map(item => item.id === updated.id ? updated : item));
    }
  };

  const handleDeleteEncounter = async (id: string) => {
    try {
      const targetItem = encounters.find(i => i.id === id);
      const numericId = (targetItem as any)?.raw_id || parseInt(id.replace(/\D/g, "")) || 1;
      await apiClient.deleteEncounter(numericId);
      await loadEncountersFromAPI();
    } catch (err) {
      console.warn("API delete encounter failed:", err);
      setEncounters(encounters.filter(item => item.id !== id));
    }
  };

  const filteredEncounters = encounters.filter(enc => 
    enc.cdt.toLowerCase().includes(searchQuery.toLowerCase()) ||
    enc.site.toLowerCase().includes(searchQuery.toLowerCase()) ||
    enc.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loadingSession) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400 font-mono">Restoring session token...</p>
        </div>
      </div>
    );
  }

  // Route protection: Render LoginPage if unauthenticated
  if (!isAuthenticated) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background font-sans transition-colors duration-200">
      {/* Left Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenNewEncounter={() => setIsModalOpen(true)}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Header
          activeTabTitle={tabTitles[activeTab] || "Dental Tracker"}
          currentUser={currentUser}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        />

        <main className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto w-full flex-1">
          {/* Tab 1: Overview Dashboard */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <OverviewStats
                userRole={currentUser.role}
                onOpenNewEncounter={() => setIsModalOpen(true)}
              />

              <InterraterCard />

              <div className="glass-card border-border/60 rounded-2xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold flex items-center gap-2">
                      <Clock className="w-4 h-4 text-indigo-400" />
                      <span>Recent Clinical & Simulation Lab Encounters</span>
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Click any row to view full evaluation details, submit faculty grades, or edit entries.
                    </p>
                  </div>

                  {currentUser.role === "student" && (
                    <div className="flex items-center gap-2 self-start sm:self-auto">
                      <Button
                        size="sm"
                        onClick={() => setIsPreclinicalLabOpen(true)}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs gap-1.5 shadow-sm"
                      >
                        <Microscope className="w-4 h-4" /> Log Sim Lab
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => setIsModalOpen(true)}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs gap-1.5 shadow-sm"
                      >
                        <Plus className="w-4 h-4" /> Log Patient Encounter
                      </Button>
                    </div>
                  )}
                </div>

                <div className="overflow-x-auto rounded-xl border border-border/50 bg-background/50">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-muted/60 text-muted-foreground uppercase tracking-wider font-semibold border-b border-border/50">
                      <tr>
                        <th className="px-4 py-2.5">ID & Date</th>
                        <th className="px-4 py-2.5">Clinical Site</th>
                        <th className="px-4 py-2.5">CDT Code & Procedure</th>
                        <th className="px-4 py-2.5">Type & Duration</th>
                        <th className="px-4 py-2.5">Student Rating</th>
                        <th className="px-4 py-2.5">Faculty Rating</th>
                        <th className="px-4 py-2.5">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/40">
                      {filteredEncounters.map((row) => (
                        <tr 
                          key={row.id}
                          className="hover:bg-muted/40 transition-colors"
                        >
                          <td className="px-4 py-3 cursor-pointer" onClick={() => { setSelectedEncounter(row); setIsDetailOpen(true); }}>
                            <div className="font-mono font-bold text-indigo-700 dark:text-indigo-400">{row.id}</div>
                            <div className="text-[10px] text-muted-foreground">{row.date}</div>
                          </td>
                          <td className="px-4 py-3 font-medium text-foreground cursor-pointer" onClick={() => { setSelectedEncounter(row); setIsDetailOpen(true); }}>
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-cyan-700 dark:text-cyan-400 shrink-0" />
                              {row.site}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-medium text-indigo-700 dark:text-indigo-300 cursor-pointer" onClick={() => { setSelectedEncounter(row); setIsDetailOpen(true); }}>
                            <div>{row.cdt}</div>
                            {row.test_title && (
                              <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-sans">
                                🎯 Exam: {row.test_title}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground cursor-pointer" onClick={() => { setSelectedEncounter(row); setIsDetailOpen(true); }}>
                            <div>{row.type}</div>
                            <div className="text-[10px] text-muted-foreground">{row.duration} ({row.asa})</div>
                          </td>
                          <td className="px-4 py-3 font-semibold text-indigo-700 dark:text-indigo-300 cursor-pointer" onClick={() => { setSelectedEncounter(row); setIsDetailOpen(true); }}>
                            {row.studentEval}
                          </td>
                          <td className="px-4 py-3 font-semibold text-cyan-700 dark:text-cyan-400 cursor-pointer" onClick={() => { setSelectedEncounter(row); setIsDetailOpen(true); }}>
                            {row.instructorEval}
                          </td>
                          <td className="px-4 py-3 flex items-center gap-2">
                            <button
                              onClick={() => { setSelectedEncounter(row); setIsDetailOpen(true); }}
                              className="text-xs text-indigo-700 dark:text-indigo-400 hover:underline font-medium flex items-center gap-1"
                            >
                              <Eye className="w-3.5 h-3.5" /> Details
                            </button>

                            {currentUser.role !== "student" && (
                              <button
                                onClick={() => { setSelectedEncounter(row); setIsFacultyEvalOpen(true); }}
                                className="text-xs text-cyan-800 dark:text-cyan-300 font-medium flex items-center gap-1 bg-cyan-50 dark:bg-cyan-500/10 px-2 py-1 rounded border border-cyan-300 dark:border-cyan-500/20"
                              >
                                <Award className="w-3.5 h-3.5" /> Grade
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: dEF Encounters & Labs */}
          {activeTab === "encounters" && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-card border border-border">
                <div>
                  <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
                    <Stethoscope className="w-5 h-5 text-indigo-400" />
                    <span>Clinical Encounters & Preclinical Lab Log</span>
                  </h2>
                  <p className="text-xs text-muted-foreground mt-1">
                    Filter, manage, grade, and edit student encounter records across Swinomish Dental Clinic and rotation sites.
                  </p>
                </div>

                {currentUser.role === "student" && (
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={() => setIsPreclinicalLabOpen(true)}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs gap-1.5"
                    >
                      <Microscope className="w-4 h-4" /> Log Sim Lab
                    </Button>
                    <Button
                      onClick={() => setIsModalOpen(true)}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs gap-1.5"
                    >
                      <Plus className="w-4 h-4" /> Log Patient Encounter
                    </Button>
                  </div>
                )}
              </div>

              <div className="glass-card border-border/60 rounded-2xl p-5">
                <div className="overflow-x-auto rounded-xl border border-border/50 bg-background/50">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-muted/60 text-muted-foreground uppercase tracking-wider font-semibold border-b border-border/50">
                      <tr>
                        <th className="px-4 py-2.5">ID & Date</th>
                        <th className="px-4 py-2.5">Clinical Site</th>
                        <th className="px-4 py-2.5">CDT Code</th>
                        <th className="px-4 py-2.5">Type & ASA</th>
                        <th className="px-4 py-2.5">Student Rating</th>
                        <th className="px-4 py-2.5">Faculty Rating</th>
                        <th className="px-4 py-2.5">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/40">
                      {filteredEncounters.map((row) => (
                        <tr 
                          key={row.id}
                          className="hover:bg-muted/40 transition-colors"
                        >
                          <td className="px-4 py-3 font-mono font-bold text-indigo-400">{row.id}</td>
                          <td className="px-4 py-3 font-medium text-foreground">{row.site}</td>
                          <td className="px-4 py-3 text-indigo-300 font-medium">{row.cdt}</td>
                          <td className="px-4 py-3 text-muted-foreground">{row.type} ({row.asa})</td>
                          <td className="px-4 py-3 font-semibold text-indigo-300">{row.studentEval}</td>
                          <td className="px-4 py-3 font-semibold text-cyan-300">{row.instructorEval}</td>
                          <td className="px-4 py-3 flex items-center gap-2">
                            <button
                              onClick={() => { setSelectedEncounter(row); setIsDetailOpen(true); }}
                              className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
                            >
                              <Edit3 className="w-3.5 h-3.5" /> Details
                            </button>

                            {currentUser.role !== "student" && (
                              <button
                                onClick={() => { setSelectedEncounter(row); setIsFacultyEvalOpen(true); }}
                                className="text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1 bg-cyan-500/10 px-2 py-1 rounded border border-cyan-500/20"
                              >
                                <Award className="w-3.5 h-3.5" /> Grade
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: EPA & Competencies */}
          {activeTab === "competencies" && (
            <EPAMatrix
              onOpenCreateEpa={() => { setSelectedEpaToEdit(null); setIsCreateEpaOpen(true); }}
              onEditEpa={(epa) => { setSelectedEpaToEdit(epa); setIsCreateEpaOpen(true); }}
              onOpenCoachingPlan={() => setIsCoachingPlanOpen(true)}
              userRole={currentUser.role}
            />
          )}

          {/* Tab: Batches & Practical Tests */}
          {activeTab === "batches" && (
            <BatchManagementView userRole={currentUser.role} />
          )}

          {/* Tab: Student Directory & Management */}
          {activeTab === "students" && <StudentManagementView />}

          {/* Tab 4: Inter-rater Calibration */}
          {activeTab === "calibration" && (
            <div className="space-y-6">
              <InterraterCard />
              <CalibrationTable />
            </div>
          )}

          {/* Tab 5: CODA Reports */}
          {activeTab === "reports" && <CODAReportExport />}
        </main>
      </div>

      {/* Modals for All Workflows */}
      <EncounterFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmitSuccess={handleAddEncounter}
        userRole={currentUser.role}
      />

      <PreclinicalLabModal
        isOpen={isPreclinicalLabOpen}
        onClose={() => setIsPreclinicalLabOpen(false)}
        onSaveLab={handleAddPreclinicalLab}
      />

      <EncounterDetailModal
        encounter={selectedEncounter}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        onUpdate={handleUpdateEncounter}
        onDelete={handleDeleteEncounter}
        userRole={currentUser.role}
      />

      <FacultyEvaluationModal
        encounter={selectedEncounter}
        isOpen={isFacultyEvalOpen}
        onClose={() => setIsFacultyEvalOpen(false)}
        onSaveEvaluation={handleUpdateEncounter}
      />

      <EPACreateEditModal
        isOpen={isCreateEpaOpen}
        onClose={() => { setIsCreateEpaOpen(false); setSelectedEpaToEdit(null); }}
        onSaveEPA={() => {
          setIsCreateEpaOpen(false);
          setSelectedEpaToEdit(null);
        }}
        editingEpa={selectedEpaToEdit}
      />

      <CoachingPlanModal
        isOpen={isCoachingPlanOpen}
        onClose={() => setIsCoachingPlanOpen(false)}

      />

      <BatchTestModal
        isOpen={isBatchModalOpen}
        onClose={() => setIsBatchModalOpen(false)}
        userRole={currentUser.role}
      />
    </div>
  );
}
