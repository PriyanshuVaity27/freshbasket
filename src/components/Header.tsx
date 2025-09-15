@@ .. @@
import {
   ShoppingCart,
   Search,
   Menu,
   X,
   User,
   Home,
   ShoppingBag,
   Tag,
   Phone,
+  BarChart3,
+  Package,
 } from "lucide-react";
@@ .. @@
   const navItems = [
     { label: "Home", icon: Home, href: "/" },
     { label: "Shop", icon: ShoppingBag, href: "/shop" },
+    { label: "Dashboard", icon: BarChart3, href: "/dashboard" },
+    { label: "Combo Packs", icon: Package, href: "/combo-packs" },
     { label: "Deals", icon: Tag, href: "/deals" },
     { label: "Contact", icon: Phone, href: "/contact" },
   ];

export default navItems