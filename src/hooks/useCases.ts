import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export type Case = {
  id: string;
  case_number: string;
  title: string;
  description: string;
  status: "open" | "closed" | "pending" | "archived";
  severity: "Low" | "Medium" | "High" | "Critical";
  created_at: string;
  updated_at: string;
  category?: string;
  ai_status?: string;
  investigation_status?: string;
  reports_count?: number;
};

// Fictional, browser-only demo fixtures. No production data.
const DEFAULT_CASES: Case[] = [
  {
    "id": "demo-001",
    "case_number": "DEMO-001",
    "title": "Near Miss — Interaksi haul truck dan light vehicle",
    "description": "[Site: GMO] CASE SIMULASI — Simulasi kendaraan ringan memasuki jalur angkut saat haul truck mendekat.",
    "category": "Near Miss",
    "severity": "High",
    "status": "open",
    "ai_status": "belum_mulai",
    "investigation_status": "INVESTIGASI",
    "reports_count": 0,
    "created_at": "2026-12-06T08:00:00+07:00",
    "updated_at": "2026-12-06T09:00:00+07:00"
  },
  {
    "id": "demo-002",
    "case_number": "DEMO-002",
    "title": "Cedera tangan saat inspeksi komponen",
    "description": "[Site: GMO] CASE SIMULASI — Simulasi cedera tangan ketika inspeksi komponen peralatan.",
    "category": "Medical Treatment Injury",
    "severity": "Medium",
    "status": "pending",
    "ai_status": "ekstraksi_bukti",
    "investigation_status": "INVESTIGASI",
    "reports_count": 0,
    "created_at": "2026-12-05T08:00:00+07:00",
    "updated_at": "2026-12-05T09:00:00+07:00"
  },
  {
    "id": "demo-003",
    "case_number": "DEMO-003",
    "title": "Tabrakan dua unit haul truck",
    "description": "[Site: GMO] CASE SIMULASI — Simulasi kontak antarunit di persimpangan jalan tambang.",
    "category": "Property Damage",
    "severity": "High",
    "status": "open",
    "ai_status": "analisis_bukti",
    "investigation_status": "INVESTIGASI",
    "reports_count": 0,
    "created_at": "2026-12-04T08:00:00+07:00",
    "updated_at": "2026-12-04T09:00:00+07:00"
  },
  {
    "id": "demo-004",
    "case_number": "DEMO-004",
    "title": "Terpeleset di area workshop",
    "description": "[Site: GMO] CASE SIMULASI — Simulasi pekerja terpeleset di area kerja.",
    "category": "First Aid",
    "severity": "Low",
    "status": "closed",
    "ai_status": "tersubmit",
    "investigation_status": "CLOSED",
    "reports_count": 1,
    "created_at": "2026-12-03T08:00:00+07:00",
    "updated_at": "2026-12-03T09:00:00+07:00"
  },
  {
    "id": "demo-005",
    "case_number": "DEMO-005",
    "title": "Paparan bahaya alat berat",
    "description": "[Site: GMO] CASE SIMULASI — Simulasi pekerja berada di area eksklusi alat berat.",
    "category": "Near Miss",
    "severity": "Critical",
    "status": "open",
    "ai_status": "belum_mulai",
    "investigation_status": "INVESTIGASI",
    "reports_count": 0,
    "created_at": "2026-12-02T08:00:00+07:00",
    "updated_at": "2026-12-02T09:00:00+07:00"
  },
  {
    "id": "demo-006",
    "case_number": "DEMO-006",
    "title": "Kegagalan komponen conveyor",
    "description": "[Site: GMO] CASE SIMULASI — Simulasi penghentian conveyor setelah anomali mekanis.",
    "category": "Property Damage",
    "severity": "High",
    "status": "pending",
    "ai_status": "ekstraksi_bukti",
    "investigation_status": "INVESTIGASI",
    "reports_count": 0,
    "created_at": "2026-12-01T08:00:00+07:00",
    "updated_at": "2026-12-01T09:00:00+07:00"
  }
];
const STORAGE_KEY = "beinvestigasi-pages-demo-cases-v1";
let memoryCases = DEFAULT_CASES;
function readCases(): Case[] {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (value !== null) {
      const data = JSON.parse(value);
      if (Array.isArray(data)) return data;
    }
  } catch {}
  return memoryCases;
}
function saveCases(cases: Case[]) {
  memoryCases = cases;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cases)); } catch {}
}
export function useCases() {
  return useQuery({ queryKey: ["cases"], queryFn: async () => readCases(), retry: false, staleTime: 30000 });
}
export function useCase(id: string) {
  return useQuery({
    queryKey: ["case", id], enabled: !!id, retry: false,
    queryFn: async () => {
      const found = readCases().find(c => c.id === id);
      if (!found) throw new Error("Demo case not found");
      return found;
    },
  });
}
export function useCreateCase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (newCase: Partial<Case>) => {
      const now = new Date().toISOString();
      const c: Case = { title: "Untitled demo", description: "Local simulation only", severity: "Low", status: "open", ...newCase, id: crypto.randomUUID(), case_number: newCase.case_number || "DEMO-" + Date.now(), created_at: now, updated_at: now };
      saveCases([c, ...readCases()]);
      return c;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cases"] }),
  });
}
export function useDeleteCase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => { saveCases(readCases().filter(c => c.id !== id)); return true; },
    onSuccess: (_, id) => { qc.invalidateQueries({ queryKey: ["cases"] }); qc.removeQueries({ queryKey: ["case", id] }); },
  });
}
export function useUpdateCase() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...patch }: { id: string } & Partial<Case>) => {
      const original = readCases().find(c => c.id === id);
      if (!original) throw new Error("Demo case not found");
      const updated = { ...original, ...patch, id, updated_at: new Date().toISOString() };
      saveCases(readCases().map(c => c.id === id ? updated : c));
      return updated;
    },
    onSuccess: (_, variables) => { qc.invalidateQueries({ queryKey: ["cases"] }); qc.invalidateQueries({ queryKey: ["case", variables.id] }); },
  });
}
