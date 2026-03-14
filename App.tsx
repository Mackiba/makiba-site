import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Public pages
import Home from "./pages/Home";
import Marketplace from "./pages/Marketplace";
import RFQ from "./pages/RFQ";
import RFQDraft from "./pages/RFQDraft";
import RFQMatchResults from "./pages/RFQMatchResults";
import Suppliers from "./pages/Suppliers";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import NotFound from "./pages/NotFound";
import RFQDashboard from "./pages/RFQDashboard";

// Auth pages
import Login from "./pages/Login";
import VerifyOtp from "./pages/VerifyOtp";
import SelectRole from "./pages/SelectRole";

// Buyer dashboard pages
import BuyerDashboard from "./pages/dashboard/buyer/BuyerDashboard";
import BuyerRFQList from "./pages/dashboard/buyer/BuyerRFQList";
import NewRFQ from "./pages/dashboard/buyer/NewRFQ";
import BuyerRFQDetail from "./pages/dashboard/buyer/BuyerRFQDetail";
import RFQMatches from "./pages/dashboard/buyer/RFQMatches";

// Supplier dashboard pages
import SupplierDashboard from "./pages/dashboard/supplier/SupplierDashboard";
import SupplierProfile from "./pages/dashboard/supplier/SupplierProfile";
import SupplierRFQFeed from "./pages/dashboard/supplier/SupplierRFQFeed";
import SupplierRFQDetail from "./pages/dashboard/supplier/SupplierRFQDetail";
import SupplierQuoteList from "./pages/dashboard/supplier/SupplierQuoteList";
import SupplierMatchedRFQs from "./pages/dashboard/supplier/SupplierMatchedRFQs";
import SupplierDistributedRFQs from "./pages/dashboard/supplier/SupplierDistributedRFQs";

import EquipmentMarketplace from "./pages/EquipmentMarketplace";
import IndustrialComponents from "./pages/IndustrialComponents";
import BrowseCategories from "./pages/BrowseCategories";
import AISearch from "./pages/AISearch";
import Copilot from "./pages/Copilot";
import BuyerWorkspace from "./pages/BuyerWorkspace";
import SupplierCRM from "./pages/SupplierCRM";
import ProcurementPipeline from "./pages/ProcurementPipeline";
import ProjectDetail from "./pages/ProjectDetail";
import SupplierPortal from "./pages/SupplierPortal";
import AdminConsole from "./pages/AdminConsole";

// Route guards
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { GuestRoute } from "./components/auth/GuestRoute";
import { RoleRoute } from "./components/auth/RoleRoute";

// Role-gated pages
import AccessDenied from "./pages/AccessDenied";
import UserManagement from "./pages/UserManagement";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Home />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/rfq" element={<RFQ />} />
          <Route path="/rfq/draft" element={<RFQDraft />} />
          <Route path="/rfq/results/:rfqId" element={<RFQMatchResults />} />
          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/rfq-dashboard" element={<RFQDashboard />} />
          <Route path="/equipment" element={<EquipmentMarketplace />} />
          <Route path="/components" element={<IndustrialComponents />} />
          <Route path="/categories" element={<BrowseCategories />} />
          <Route path="/search" element={<AISearch />} />
          <Route path="/copilot" element={<Copilot />} />

          {/* Access denied page */}
          <Route path="/access-denied" element={<AccessDenied />} />

          {/* Buyer-only routes */}
          <Route
            path="/buyer-workspace"
            element={
              <RoleRoute allowedRoles={["BUYER", "ADMIN"]}>
                <BuyerWorkspace />
              </RoleRoute>
            }
          />
          <Route
            path="/procurement-pipeline"
            element={
              <RoleRoute allowedRoles={["BUYER", "ADMIN"]}>
                <ProcurementPipeline />
              </RoleRoute>
            }
          />
          <Route
            path="/projects/:id"
            element={
              <RoleRoute allowedRoles={["BUYER", "ADMIN"]}>
                <ProjectDetail />
              </RoleRoute>
            }
          />

          {/* Supplier-only routes */}
          <Route
            path="/supplier-portal"
            element={
              <RoleRoute allowedRoles={["SUPPLIER", "ADMIN"]}>
                <SupplierPortal />
              </RoleRoute>
            }
          />

          {/* Operator + Admin only routes */}
          <Route
            path="/admin"
            element={
              <RoleRoute allowedRoles={["OPERATOR", "ADMIN"]}>
                <AdminConsole />
              </RoleRoute>
            }
          />
          <Route
            path="/supplier-crm"
            element={
              <RoleRoute allowedRoles={["OPERATOR", "ADMIN"]}>
                <SupplierCRM />
              </RoleRoute>
            }
          />

          {/* Admin-only routes */}
          <Route
            path="/user-management"
            element={
              <RoleRoute allowedRoles={["ADMIN"]}>
                <UserManagement />
              </RoleRoute>
            }
          />

          {/* Auth routes (guest only) */}
          <Route
            path="/login"
            element={
              <GuestRoute>
                <Login />
              </GuestRoute>
            }
          />
          <Route
            path="/verify-otp"
            element={
              <GuestRoute>
                <VerifyOtp />
              </GuestRoute>
            }
          />

          {/* Role selection (protected) */}
          <Route
            path="/select-role"
            element={
              <ProtectedRoute>
                <SelectRole />
              </ProtectedRoute>
            }
          />

          {/* Buyer dashboard routes (protected) */}
          <Route
            path="/dashboard/buyer"
            element={
              <ProtectedRoute>
                <BuyerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/buyer/rfqs"
            element={
              <ProtectedRoute>
                <BuyerRFQList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/buyer/rfqs/new"
            element={
              <ProtectedRoute>
                <NewRFQ />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/buyer/rfqs/:id/matches"
            element={
              <ProtectedRoute>
                <RFQMatches />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/buyer/rfqs/:id"
            element={
              <ProtectedRoute>
                <BuyerRFQDetail />
              </ProtectedRoute>
            }
          />

          {/* Supplier dashboard routes (protected) */}
          <Route
            path="/dashboard/supplier"
            element={
              <ProtectedRoute>
                <SupplierDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/supplier/profile"
            element={
              <ProtectedRoute>
                <SupplierProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/supplier/rfqs"
            element={
              <ProtectedRoute>
                <SupplierRFQFeed />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/supplier/rfqs/:id"
            element={
              <ProtectedRoute>
                <SupplierRFQDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/supplier/quotes"
            element={
              <ProtectedRoute>
                <SupplierQuoteList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/supplier/matched-rfqs"
            element={
              <ProtectedRoute>
                <SupplierMatchedRFQs />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/supplier/distributed-rfqs"
            element={
              <ProtectedRoute>
                <SupplierDistributedRFQs />
              </ProtectedRoute>
            }
          />

          {/* Catch-all */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
