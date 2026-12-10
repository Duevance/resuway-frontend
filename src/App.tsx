import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ToastProvider } from "./components/kit";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { AuthProvider } from "./contexts/AuthContext";
import AppShell from "./layouts/AppShell";
import Landing from "./pages/Landing";
import NotFound from "./pages/NotFound";
import { Login, Signup, Forgot, ResetPassword, VerifyEmail } from "./pages/auth/AuthPages";
import Dashboard from "./pages/app/Dashboard";
import Tracker from "./pages/app/Tracker";
import JobMatch from "./pages/app/JobMatch";
import Profile from "./pages/app/Profile";
import { ResumesPage, ResumeEditor } from "./pages/app/Resumes";
import { ApplicationsPage, ApplicationWorkspace } from "./pages/app/Applications";
import { CoverLettersPage, CoverLetterEditor } from "./pages/app/CoverLetters";
import { InterviewHub, PrepEditor, MockSessionPage } from "./pages/app/Interview";
import Career from "./pages/app/Career";
import LinkedIn from "./pages/app/LinkedIn";
import Onboarding from "./pages/onboarding/Onboarding";
import PortfolioBuilder from "./pages/app/Portfolio";
import Settings from "./pages/app/Settings";
import Billing from "./pages/app/Billing";
import PublicPortfolioPage from "./pages/public/PublicPortfolio";
import { PricingPage, AboutPage, ContactPage, LegalPage, ResourcesPage, GuidePage } from "./pages/public/PublicPages";

export default function App() {
 return <ErrorBoundary><ToastProvider><AuthProvider><BrowserRouter><Routes>
  <Route path="/" element={<Landing/>}/><Route path="/login" element={<Login/>}/><Route path="/signup" element={<Signup/>}/><Route path="/forgot-password" element={<Forgot/>}/><Route path="/reset-password" element={<ResetPassword/>}/><Route path="/verify-email" element={<VerifyEmail/>}/>
  <Route path="/onboarding" element={<Onboarding/>}/><Route path="/p/:slug" element={<PublicPortfolioPage/>}/>
  <Route path="/pricing" element={<PricingPage/>}/><Route path="/about" element={<AboutPage/>}/><Route path="/contact" element={<ContactPage/>}/><Route path="/resources" element={<ResourcesPage/>}/><Route path="/resources/:slug" element={<GuidePage/>}/>
  <Route path="/terms" element={<LegalPage doc="terms"/>}/><Route path="/privacy" element={<LegalPage doc="privacy"/>}/><Route path="/responsible-ai" element={<LegalPage doc="responsible-ai"/>}/>
  <Route path="/app" element={<AppShell/>}><Route index element={<Dashboard/>}/><Route path="profile" element={<Profile/>}/><Route path="resumes" element={<ResumesPage/>}/><Route path="resumes/:id" element={<ResumeEditor/>}/><Route path="applications" element={<ApplicationsPage/>}/><Route path="applications/:id" element={<ApplicationWorkspace/>}/><Route path="job-match" element={<JobMatch/>}/><Route path="tracker" element={<Tracker/>}/><Route path="cover-letters" element={<CoverLettersPage/>}/><Route path="cover-letters/:id" element={<CoverLetterEditor/>}/><Route path="interview" element={<InterviewHub/>}/><Route path="interview/prep/:id" element={<PrepEditor/>}/><Route path="interview/mock/:id" element={<MockSessionPage/>}/><Route path="career" element={<Career/>}/><Route path="linkedin" element={<LinkedIn/>}/><Route path="portfolio" element={<PortfolioBuilder/>}/><Route path="settings" element={<Settings/>}/><Route path="settings/billing" element={<Billing/>}/><Route path="*" element={<NotFound/>}/></Route>
  <Route path="*" element={<NotFound/>}/>
 </Routes></BrowserRouter></AuthProvider></ToastProvider></ErrorBoundary>;
}
