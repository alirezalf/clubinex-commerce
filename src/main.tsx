import "@vly-ai/integrations";
import { Toaster } from "@/components/ui/sonner";
import { RequireAuth } from "@/components/RequireAuth";
import { VlyToolbar } from "../vly-toolbar-readonly.tsx";
import { InstrumentationProvider } from "@/instrumentation.tsx";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { ConvexReactClient } from "convex/react";
import { StrictMode, useEffect, lazy, Suspense } from "react";
import { loadSavedTheme } from "@/config/themes";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes, useLocation } from "react-router";
import "./index.css";
import "./types/global.d.ts";

const Landing = lazy(() => import("./pages/Landing.tsx"));
const AuthPage = lazy(() => import("./pages/Auth.tsx"));
const Dashboard = lazy(() => import("./pages/Dashboard.tsx"));
const NotFound = lazy(() => import("./pages/NotFound.tsx"));
const StoreProductsPage = lazy(() => import("./pages/StoreProductsPage.tsx"));
const StoreProductDetailPage = lazy(() => import("./pages/StoreProductDetailPage.tsx"));
const AdminLayout = lazy(() => import("./modules/shared/layout/AdminLayout.tsx"));
const ProductListPage = lazy(() => import("./modules/products/pages/ProductListPage.tsx"));
const ProductDetailPage = lazy(() => import("./modules/products/pages/ProductDetailPage.tsx"));
const ProductFormPage = lazy(() => import("./modules/products/pages/ProductFormPage.tsx"));
const CartPage = lazy(() => import("./modules/cart/pages/CartPage.tsx"));
const CheckoutPage = lazy(() => import("./modules/cart/pages/CheckoutPage.tsx"));
const OrderListPage = lazy(() => import("./modules/orders/pages/OrderListPage.tsx"));
const UserListPage = lazy(() => import("./modules/users/pages/UserListPage.tsx"));
const UserProfilePage = lazy(() => import("./modules/users/pages/UserProfilePage.tsx"));
const CategoryListPage = lazy(() => import("./modules/categories/pages/CategoryListPage.tsx"));
const DiscountListPage = lazy(() => import("./modules/discounts/pages/DiscountListPage.tsx"));
const TicketListPage = lazy(() => import("./modules/tickets/pages/TicketListPage.tsx"));
const NotificationListPage = lazy(() => import("./modules/notifications/pages/NotificationListPage.tsx"));
const SettingsPage = lazy(() => import("./modules/settings/pages/SettingsPage.tsx"));
const RoleListPage = lazy(() => import("./modules/roles/pages/RoleListPage.tsx"));
const ShippingListPage = lazy(() => import("./modules/shipping/pages/ShippingListPage.tsx"));
const ReportsPage = lazy(() => import("./modules/reports/pages/ReportsPage.tsx"));
const TemplateListPage = lazy(() => import("./modules/templates/pages/TemplateListPage.tsx"));
const BrandListPage = lazy(() => import("./modules/brands/pages/BrandListPage.tsx"));
const BookingListPage = lazy(() => import("./modules/bookings/pages/BookingListPage.tsx"));
const ChatPage = lazy(() => import("./modules/chat/pages/ChatPage.tsx"));
const FeaturesPage = lazy(() => import("./modules/products/pages/FeaturesPage.tsx"));

function RouteLoading() {
  return <div className="min-h-screen flex items-center justify-center"><div className="animate-pulse text-muted-foreground">Loading...</div></div>;
}

const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL as string);

// Apply saved theme on startup
loadSavedTheme();

function RouteSyncer() {
  const location = useLocation();
  useEffect(() => { window.parent.postMessage({ type: "iframe-route-change", path: location.pathname }, "*"); }, [location.pathname]);
  useEffect(() => {
    function handleMessage(event: MessageEvent) { if (event.data?.type === "navigate") { if (event.data.direction === "back") window.history.back(); if (event.data.direction === "forward") window.history.forward(); } }
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);
  return null;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <VlyToolbar />
    <InstrumentationProvider>
      <ConvexAuthProvider client={convex}>
        <BrowserRouter>
          <RouteSyncer />
          <Suspense fallback={<RouteLoading />}>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/auth" element={<AuthPage redirectAfterAuth="/dashboard" />} />
              <Route path="/products" element={<StoreProductsPage />} />
              <Route path="/products/:slug" element={<StoreProductDetailPage />} />
              <Route path="/dashboard" element={<RequireAuth><AdminLayout /></RequireAuth>}>
                <Route index element={<Dashboard />} />
                <Route path="products" element={<ProductListPage />} />
                <Route path="products/new" element={<ProductFormPage />} />
                <Route path="products/:slug" element={<ProductDetailPage />} />
                <Route path="categories" element={<CategoryListPage />} />
                <Route path="features" element={<FeaturesPage />} />
                <Route path="brands" element={<BrandListPage />} />
                <Route path="orders" element={<OrderListPage />} />
                <Route path="cart" element={<CartPage />} />
                <Route path="checkout" element={<CheckoutPage />} />
                <Route path="bookings" element={<BookingListPage />} />
                <Route path="users" element={<UserListPage />} />
                <Route path="profile" element={<UserProfilePage />} />
                <Route path="discounts" element={<DiscountListPage />} />
                <Route path="shipping" element={<ShippingListPage />} />
                <Route path="tickets" element={<TicketListPage />} />
                <Route path="chat" element={<ChatPage />} />
                <Route path="notifications" element={<NotificationListPage />} />
                <Route path="reports" element={<ReportsPage />} />
                <Route path="roles" element={<RoleListPage />} />
                <Route path="templates" element={<TemplateListPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
        <Toaster />
      </ConvexAuthProvider>
    </InstrumentationProvider>
  </StrictMode>
);
