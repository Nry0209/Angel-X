import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { PublicLayout } from "@/components/PublicLayout";
import { AuthLayout } from "@/components/AuthLayout";
import { DashboardLayout } from "@/components/DashboardLayout";
import { ProtectedRoute, GuestRoute, StatusRoute } from "@/routes/ProtectedRoute";
import { startupNav, investorNav, adminNav } from "@/config/nav";
import { Landing } from "@/pages/Landing";
import { PublicEventDetail } from "@/pages/PublicEventDetail";
import { Login } from "@/pages/Login";
import { ForgotPassword } from "@/pages/ForgotPassword";
import { ResetPassword } from "@/pages/ResetPassword";
import { StartupSignup } from "@/pages/StartupSignup";
import { InvestorSignup } from "@/pages/InvestorSignup";
import { ApplicationStatus } from "@/pages/ApplicationStatus";
import { PrivacyPolicy, TermsOfUse } from "@/pages/LegalPage";
import { NotFound } from "@/pages/NotFound";
import { StartupDashboard } from "@/pages/StartupDashboard";
import { StartupProfile } from "@/pages/StartupProfile";
import { StartupCohort } from "@/pages/StartupCohort";
import { StartupEvents } from "@/pages/StartupEvents";
import { StartupInvestments } from "@/pages/StartupInvestments";
import { InvestmentOpportunities } from "@/pages/InvestmentOpportunities";
import { StartupDocuments } from "@/pages/StartupDocuments";
import { StartupPitches } from "@/pages/StartupPitches";
import { StartupEvaluationStatus } from "@/pages/StartupEvaluationStatus";
import { StartupInquiries } from "@/pages/StartupInquiries";
import { StartupNotifications } from "@/pages/StartupNotifications";
import { StartupSettings } from "@/pages/StartupSettings";
import { StartupIntroductions } from "@/pages/StartupIntroductions";
import { InvestorDashboard } from "@/pages/InvestorDashboard";
import { InvestorProfile } from "@/pages/InvestorProfile";
import { StartupDirectory } from "@/pages/StartupDirectory";
import { StartupDetail } from "@/pages/StartupDetail";
import { InvestorEvents } from "@/pages/InvestorEvents";
import { InvestmentHistory } from "@/pages/InvestmentHistory";
import { InvestorDocuments } from "@/pages/InvestorDocuments";
import { InvestorConnections } from "@/pages/InvestorConnections";
import { InvestorInquiries } from "@/pages/InvestorInquiries";
import { InvestorNotifications } from "@/pages/InvestorNotifications";
import { InvestorSettings } from "@/pages/InvestorSettings";
import { AdminDashboard } from "@/pages/AdminDashboard";
import { AdminApplications } from "@/pages/AdminApplications";
import { AdminStartups } from "@/pages/AdminStartups";
import { AdminInvestors } from "@/pages/AdminInvestors";
import { AdminCohorts } from "@/pages/AdminCohorts";
import { AdminCohortDetail } from "@/pages/AdminCohortDetail";
import { AdminEvents } from "@/pages/AdminEvents";
import { AdminConnections } from "@/pages/AdminConnections";
import { AdminEvaluations } from "@/pages/AdminEvaluations";
import { AdminPitchSubmissions } from "@/pages/AdminPitchSubmissions";
import { AdminOpportunities } from "@/pages/AdminOpportunities";
import { AdminInquiries } from "@/pages/AdminInquiries";
import { AdminInvestments } from "@/pages/AdminInvestments";
import { AdminDocuments } from "@/pages/AdminDocuments";
import { AdminNotifications } from "@/pages/AdminNotifications";
import { AdminReports } from "@/pages/AdminReports";
import { AdminActivityPage } from "@/pages/AdminActivityPage";
import { AdminSettings } from "@/pages/AdminSettings";
function App() {
    return (<BrowserRouter>
      <Toaster position="top-right" toastOptions={{ duration: 3500 }}/>
      <Routes>
        {/* Public marketing site */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Landing />}/>
          <Route path="/events/:id" element={<PublicEventDetail />}/>
          <Route path="/privacy" element={<PrivacyPolicy />}/>
          <Route path="/terms" element={<TermsOfUse />}/>
        </Route>

        {/* Guest-only auth pages */}
        <Route element={<GuestRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />}/>
            <Route path="/signup/startup" element={<StartupSignup />}/>
            <Route path="/signup/investor" element={<InvestorSignup />}/>
            <Route path="/forgot-password" element={<ForgotPassword />}/>
            <Route path="/reset-password/:token" element={<ResetPassword />}/>
          </Route>
        </Route>

        {/* Pending / rejected / suspended accounts */}
        <Route element={<StatusRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/application-status" element={<ApplicationStatus />}/>
          </Route>
        </Route>

        {/* Startup dashboard */}
        <Route element={<ProtectedRoute allowedRoles={["STARTUP"]}/>}>
          <Route path="/startup" element={<DashboardLayout navItems={startupNav} roleLabel="Startup" basePath="/startup"/>}>
            <Route index element={<StartupDashboard />}/>
            <Route path="profile" element={<StartupProfile />}/>
            <Route path="cohort" element={<StartupCohort />}/>
            <Route path="events" element={<StartupEvents />}/>
            <Route path="investments" element={<StartupInvestments />}/>
            <Route path="opportunities" element={<InvestmentOpportunities role="STARTUP"/>}/>
            <Route path="documents" element={<StartupDocuments />}/>
            <Route path="pitches" element={<StartupPitches />}/>
            <Route path="evaluation" element={<StartupEvaluationStatus />}/>
            <Route path="inquiries" element={<StartupInquiries />}/>
            <Route path="introductions" element={<StartupIntroductions />}/>
            <Route path="notifications" element={<StartupNotifications />}/>
            <Route path="settings" element={<StartupSettings />}/>
          </Route>
        </Route>

        {/* Investor dashboard */}
        <Route element={<ProtectedRoute allowedRoles={["INVESTOR"]}/>}>
          <Route path="/investor" element={<DashboardLayout navItems={investorNav} roleLabel="Investor" basePath="/investor"/>}>
            <Route index element={<InvestorDashboard />}/>
            <Route path="profile" element={<InvestorProfile />}/>
            <Route path="startups" element={<StartupDirectory />}/>
            <Route path="startups/:id" element={<StartupDetail />}/>
            <Route path="events" element={<InvestorEvents />}/>
            <Route path="investments" element={<InvestmentHistory />}/>
            <Route path="opportunities" element={<InvestmentOpportunities role="INVESTOR"/>}/>
            <Route path="documents" element={<InvestorDocuments />}/>
            <Route path="connections" element={<InvestorConnections />}/>
            <Route path="inquiries" element={<InvestorInquiries />}/>
            <Route path="notifications" element={<InvestorNotifications />}/>
            <Route path="settings" element={<InvestorSettings />}/>
          </Route>
        </Route>

        {/* Admin dashboard */}
        <Route element={<ProtectedRoute allowedRoles={["TRACE ADMIN"]}/>}>
          <Route path="/admin" element={<DashboardLayout navItems={adminNav} roleLabel="TRACE Admin" basePath="/admin"/>}>
            <Route index element={<AdminDashboard />}/>
            <Route path="applications" element={<AdminApplications />}/>
            <Route path="startups" element={<AdminStartups />}/>
            <Route path="investors" element={<AdminInvestors />}/>
            <Route path="cohorts" element={<AdminCohorts />}/>
            <Route path="cohorts/:id" element={<AdminCohortDetail />}/>
            <Route path="events" element={<AdminEvents />}/>
            <Route path="connections" element={<AdminConnections />}/>
            <Route path="evaluations" element={<AdminEvaluations />}/>
            <Route path="pitches" element={<AdminPitchSubmissions />}/>
            <Route path="inquiries" element={<AdminInquiries />}/>
            <Route path="investments" element={<AdminInvestments />}/>
            <Route path="opportunities" element={<AdminOpportunities />}/>
            <Route path="documents" element={<AdminDocuments />}/>
            <Route path="notifications" element={<AdminNotifications />}/>
            <Route path="reports" element={<AdminReports />}/>
            <Route path="activity" element={<AdminActivityPage />}/>
            <Route path="settings" element={<AdminSettings />}/>
          </Route>
        </Route>

        <Route path="/404" element={<NotFound />}/>
        <Route path="*" element={<Navigate to="/404" replace/>}/>
      </Routes>
    </BrowserRouter>);
}
export default App;
