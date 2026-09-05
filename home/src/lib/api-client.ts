/**
 * Skagit Valley College Dental Tracker API Client
 * Modular REST client connecting Next.js frontend to FastAPI backend (http://localhost:8000/api/v1)
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api/v1";

// Token storage helpers
export const getAccessToken = (): string | null => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("svc_dental_token");
  }
  return null;
};

export const setAccessToken = (token: string): void => {
  if (typeof window !== "undefined") {
    localStorage.setItem("svc_dental_token", token);
  }
};

export const clearAccessToken = (): void => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("svc_dental_token");
  }
};

// Generic fetch wrapper with Bearer token header
async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAccessToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorDetail = "An error occurred while communicating with the server.";
    try {
      const errorJson = await response.json();
      errorDetail = errorJson.detail || errorDetail;
    } catch (e) {
      // JSON parsing failed
    }
    throw new Error(errorDetail);
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

export const apiClient = {
  // --- AUTH MODULE ---
  async login(email: string, password: string) {
    const data = await request<{
      access_token: string;
      token_type: string;
      user_id: number;
      email: string;
      full_name: string;
      role: "student" | "instructor";
    }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    if (data.access_token) {
      setAccessToken(data.access_token);
    }
    return data;
  },

  async register(userData: { email: string; full_name: string; password: string; role: "student" | "instructor" }) {
    return request("/auth/register", {
      method: "POST",
      body: JSON.stringify(userData),
    });
  },

  async getMe() {
    return request<{
      id: number;
      email: string;
      full_name: string;
      role: "student" | "instructor";
      is_active: boolean;
      two_factor_enabled: boolean;
    }>("/users/me");
  },

  logout() {
    clearAccessToken();
  },

  // --- USER & STUDENT MANAGEMENT MODULE ---
  async getStudents() {
    return request<any[]>("/users?role=student");
  },

  async createStudent(studentData: { full_name: string; email: string; password: string; batch_id?: number }) {
    return request<any>("/users/students", {
      method: "POST",
      body: JSON.stringify(studentData),
    });
  },

  async updateStudent(id: number | string, data: { full_name?: string; email?: string; password?: string; batch_id?: number; is_active?: boolean }) {
    return request<any>(`/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async deleteStudent(id: number | string) {
    return request<any>(`/users/${id}`, {
      method: "DELETE",
    });
  },

  // --- ENCOUNTERS MODULE ---
  async getEncounters(statusFilter?: string) {
    const query = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : "";
    return request<any[]>(`/encounters${query}`);
  },

  async createEncounter(encounterData: any) {
    return request<any>("/encounters", {
      method: "POST",
      body: JSON.stringify(encounterData),
    });
  },

  async evaluateEncounter(encounterId: number | string, evaluationData: { instructor_rating: string; coda_criteria_match?: string; faculty_notes?: string }) {
    return request<any>(`/encounters/${encounterId}/evaluate`, {
      method: "POST",
      body: JSON.stringify(evaluationData),
    });
  },

  async updateEncounter(encounterId: number | string, data: any) {
    return request<any>(`/encounters/${encounterId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async deleteEncounter(encounterId: number | string) {
    return request<any>(`/encounters/${encounterId}`, {
      method: "DELETE",
    });
  },

  // --- COMPETENCIES & COACHING MODULE ---
  async getEPAs() {
    return request<any[]>("/competencies/epas");
  },

  async createEPA(epaData: any) {
    return request<any>("/competencies/epas", {
      method: "POST",
      body: JSON.stringify(epaData),
    });
  },

  async updateEPA(epaId: number | string, epaData: any) {
    return request<any>(`/competencies/epas/${epaId}`, {
      method: "PUT",
      body: JSON.stringify(epaData),
    });
  },

  async getCoachingPlans() {
    return request<any[]>("/competencies/coaching-plans");
  },

  async createCoachingPlan(planData: any) {
    return request<any>("/competencies/coaching-plans", {
      method: "POST",
      body: JSON.stringify(planData),
    });
  },

  // --- CALIBRATION MODULE ---
  async getKappaStats() {
    return request<{
      cohens_kappa: number;
      agreement_level: string;
      total_paired_evaluations: number;
      observed_agreement_po: number;
      expected_agreement_pe: number;
      status: string;
    }>("/calibration/kappa");
  },

  async getDiscrepancies() {
    return request<any[]>("/calibration/discrepancies");
  },

  // --- REPORTS MODULE ---
  async getReports() {
    return request<any[]>("/reports");
  },

  async exportCSV(reportTitle: string = "CODA Standard 2-8 Accreditation Audit") {
    return request<{
      report_title: string;
      generated_at: string;
      csv_data: string;
    }>(`/reports/export-csv?report_title=${encodeURIComponent(reportTitle)}`);
  },

  // --- DASHBOARD MODULE API CLIENT ---
  async getDashboardStats() {
    return request<{
      total_encounters?: number;
      total_cohort_encounters?: number;
      total_hours?: number;
      total_cohort_hours?: number;
      pending_reviews?: number;
      pending_reviews_awaiting_evaluation?: number;
      approved_encounters?: number;
      total_approved_encounters?: number;
      cleared_epas: string;
      epa_completion_pct: number;
      kappa_score?: number;
      personal_kappa_score?: number;
      cohort_kappa_score?: number;
      reliability_status: string;
      user_role?: string;
    }>("/dashboard/me");
  },

  async getStudentDashboard() {
    return request<any>("/dashboard/student");
  },

  async getInstructorDashboard() {
    return request<any>("/dashboard/instructor");
  },

  // --- BATCHES & ASSESSMENTS MODULE ---
  async getBatches() {
    return request<any[]>("/batches");
  },

  async createBatch(batchData: { name: string; code: string; academic_year?: string; description?: string; student_ids?: number[] }) {
    return request<any>("/batches", {
      method: "POST",
      body: JSON.stringify(batchData),
    });
  },

  async getTests() {
    return request<any[]>("/batches/tests");
  },

  async createTest(testData: { title: string; description?: string; coda_standard?: string; due_date?: string; batch_ids: number[] }) {
    return request<any>("/batches/tests", {
      method: "POST",
      body: JSON.stringify(testData),
    });
  },
};
