@@ .. @@
import React, { createContext, useContext, useReducer, useEffect } from "react";
import { toast } from "sonner";
+import { useBudget } from "@/contexts/BudgetContext";
+import { usePantry } from "@/contexts/PantryContext";

export interface Product {
@@ .. @@
export const CartProvider: React.FC<{ children: React.ReactNode }> = ({
   children,
 }) => {
+  const budgetContext = React.useContext(React.createContext<any>(null));
+  const pantryContext = React.useContext(React.createContext<any>(null));
+
   // Load cart from localStorage
   const [state, dispatch] = useReducer(
@@ .. @@
   const addToCart = (product: Product) => {
     dispatch({ type: "ADD_ITEM", payload: product });
     toast.success(`${product.name} added to cart!`);
+    
+    // Update pantry tracking
+    if (pantryContext?.updatePantryItem) {
+      pantryContext.updatePantryItem(product);
+    }
   };

   const removeFromCart = (id: number) => {
@@ .. @@
   const clearCart = () => {
     dispatch({ type: "CLEAR_CART" });
+    
+    // Add spending to budget when cart is cleared (simulating purchase)
+    if (budgetContext?.addSpending && totalPrice > 0) {
+      budgetContext.addSpending(totalPrice, "Grocery Purchase", "Groceries");
+    }
+    
     toast.info("Cart cleared");
   };