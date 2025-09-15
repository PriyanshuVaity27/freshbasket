@@ .. @@
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CartProvider } from "@/contexts/CartContext";
+import { ComboPackProvider } from "@/contexts/ComboPackContext";
+import { BudgetProvider } from "@/contexts/BudgetContext";
+import { PantryProvider } from "@/contexts/PantryContext";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import SignIn from "./pages/SignIn";
import Shop from "./pages/Shop";
import Checkout from "./pages/Checkout";
import Deals from "./pages/Deals";
import CategoryPage from "./pages/CategoryPage";
import SearchResults from "./pages/SearchResults";
import Contact from "./pages/Contact";
+import Dashboard from "./pages/Dashboard";
+import ComboPacksPage from "./pages/ComboPacksPage";

const queryClient = new QueryClient();

const App = () => (
   <QueryClientProvider client={queryClient}>
     <TooltipProvider>
-      <CartProvider>
-        <Toaster />
-        <Sonner />
-        <BrowserRouter>
-          <Routes>
-            <Route path="/" element={<Index />} />
-            <Route path="/signin" element={<SignIn />} />
-            <Route path="/shop" element={<Shop />} />
-            <Route path="/checkout" element={<Checkout />} />
-            <Route path="/deals" element={<Deals />} />
-            <Route path="/category/:categoryName" element={<CategoryPage />} />
-            <Route path="/search" element={<SearchResults />} />
-            <Route path="/contact" element={<Contact />} />
-            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
-            <Route path="*" element={<NotFound />} />
-          </Routes>
-        </BrowserRouter>
-      </CartProvider>
+      <BudgetProvider>
+        <PantryProvider>
+          <ComboPackProvider>
+            <CartProvider>
+              <Toaster />
+              <Sonner />
+              <BrowserRouter>
+                <Routes>
+                  <Route path="/" element={<Index />} />
+                  <Route path="/signin" element={<SignIn />} />
+                  <Route path="/shop" element={<Shop />} />
+                  <Route path="/checkout" element={<Checkout />} />
+                  <Route path="/deals" element={<Deals />} />
+                  <Route path="/dashboard" element={<Dashboard />} />
+                  <Route path="/combo-packs" element={<ComboPacksPage />} />
+                  <Route path="/category/:categoryName" element={<CategoryPage />} />
+                  <Route path="/search" element={<SearchResults />} />
+                  <Route path="/contact" element={<Contact />} />
+                  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
+                  <Route path="*" element={<NotFound />} />
+                </Routes>
+              </BrowserRouter>
+            </CartProvider>
+          </ComboPackProvider>
+        </PantryProvider>
+      </BudgetProvider>
     </TooltipProvider>
   </QueryClientProvider>
 );