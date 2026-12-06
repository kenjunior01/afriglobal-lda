import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import Index from "./pages/Index";
import InstallApp from "./pages/InstallApp";
import TrackingPage from "./pages/TrackingPage";
import AuthPage from "./pages/AuthPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import AdminDashboard from "./pages/AdminDashboard";
import BusinessPage from "./pages/BusinessPage";
import DangerousGoodsPage from "./pages/DangerousGoodsPage";
import NotFound from "./pages/NotFound";
import OAuthConsent from "./pages/OAuthConsent";
import AccountPage from "./pages/AccountPage";
import QuotePage from "./pages/QuotePage";
import ShopperProfilePage from "./pages/ShopperProfilePage";
import ShoppersPage from "./pages/ShoppersPage";
import ShopperDashboard from "./pages/ShopperDashboard";
import DriverDashboard from "./pages/DriverDashboard";
import BlogPage from "./pages/BlogPage";
import BlogPostPage from "./pages/BlogPostPage";
import GuidePage from './pages/GuidePage';
import TermsPage from './pages/TermsPage';

import MarketPage from './pages/MarketPage';
import SellerDashboard from './pages/SellerDashboard';
import { Navigate } from 'react-router-dom';
import DeskPage from './pages/DeskPage';
import ReceiptPage from './pages/ReceiptPage';
import { LanguageProvider } from "@/contexts/LanguageContext";
import ExplorePage from './pages/ExplorePage';
import MessagesPage from './pages/MessagesPage';
import AiPage from './pages/AiPage';
import { ThemeProvider } from 'next-themes';
import AboutPage from './pages/AboutPage';
import { SiteNewsLayout } from './components/PublicNewsRail';

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem storageKey="afriglobal-theme">
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <LanguageProvider>
        <AuthProvider>
          <SiteNewsLayout>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/quem-somos" element={<AboutPage />} />
            <Route path="/about" element={<Navigate to="/quem-somos" replace />} />
            <Route path="/install" element={<InstallApp />} />
            <Route path="/rastrear" element={<TrackingPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/empresas" element={<BusinessPage />} />
            <Route path="/carga-perigosa" element={<DangerousGoodsPage />} />
            <Route path="/cotar" element={<QuotePage />} />
            <Route path="/explorar" element={<ExplorePage />} />
            <Route path="/mensagens" element={<MessagesPage />} />
            <Route path="/mensagens/:conversationId" element={<MessagesPage />} />
            <Route path="/ia" element={<AiPage />} />
            <Route path="/ia/:threadId" element={<AiPage />} />
            <Route path="/compras" element={<ShoppersPage />} />
            <Route path="/compras/shopper/:id" element={<ShopperProfilePage />} />
            <Route path="/compras/painel" element={<ShopperDashboard />} />
            <Route path="/mercado" element={<MarketPage />} />
            <Route path="/mercado/painel" element={<SellerDashboard />} />
            <Route path="/conta" element={<AccountPage />} />
            <Route path="/motorista" element={<DriverDashboard />} />
            <Route path="/guia" element={<GuidePage />} />
            <Route path="/termos" element={<TermsPage />} />
            <Route path="/assistente" element={<Navigate to="/desk" replace />} />
            <Route path="/desk" element={<DeskPage />} />
            <Route path="/recibo/:id" element={<ReceiptPage />} />
            <Route path="/noticias" element={<Navigate to="/blog" replace />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<BlogPostPage />} />
            <Route path="/.lovable/oauth/consent" element={<OAuthConsent />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          </SiteNewsLayout>
        </AuthProvider>
        </LanguageProvider>
      </BrowserRouter>
    </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
