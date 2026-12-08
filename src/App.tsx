import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HashRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import LoginPage from "./pages/LoginPage";
import CaseListPage from "./pages/CaseListPage";
import CampaignListPage from "./pages/CampaignListPage";
import CampaignWorkspacePage from "./pages/CampaignWorkspacePage";
import CreateCasePage from "./pages/CreateCasePage";
import CaseWorkspacePage from "./pages/CaseWorkspacePage";
import ReviewApprovalPage from "./pages/ReviewApprovalPage";
import AuditTrailPage from "./pages/AuditTrailPage";
import AdminPage from "./pages/AdminPage";
import ExecutiveViewPage from "./pages/ExecutiveViewPage";
import KnowledgePage from "./pages/KnowledgePage";
import KnowledgeSyncPage from "./pages/KnowledgeSyncPage";
import QuestionBankPage from "./pages/QuestionBankPage";

import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <div role="status" className="fixed bottom-2 right-2 z-[9999] rounded border border-amber-300 bg-amber-50 px-3 py-1 text-xs text-amber-900 pointer-events-none">UI PREVIEW · No live database · Do not enter confidential data</div>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/cases" element={<CaseListPage />} />
          <Route path="/campaign" element={<CampaignListPage />} />
          <Route path="/campaign/:campaignId" element={<CampaignWorkspacePage />} />
          <Route path="/cases/new" element={<CreateCasePage />} />
          <Route path="/cases/:caseId" element={<CaseWorkspacePage />} />

          <Route path="/question-bank" element={<QuestionBankPage />} />
          <Route path="/review" element={<ReviewApprovalPage />} />
          <Route path="/audit-trail" element={<AuditTrailPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/executive" element={<ExecutiveViewPage />} />
          <Route path="/knowledge" element={<KnowledgePage />} />
          <Route path="/knowledge/sync-history" element={<KnowledgeSyncPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </HashRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
