@@ .. @@
import React from "react";
import { Button } from "@/components/ui/button";
-import { ShoppingCart, Plus, Minus } from "lucide-react";
+import { ShoppingCart, Plus, Minus, Package, AlertTriangle } from "lucide-react";
import { Product, useCart } from "@/contexts/CartContext";
+import { useComboPack } from "@/contexts/ComboPackContext";
import { Badge } from "@/components/ui/badge";
+import { isProductInStock, getProductAlternatives } from "@/data/stockData";
+import ProductAlternatives from "@/components/ProductAlternatives";

interface ProductCardProps {
  product: Product;
  featured?: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, featured = false }) => {
-  const { addToCart, state, updateQuantity } = useCart();
+  const { addToCart, state, updateQuantity } = useCart();
+  const { addToCurrentPack, state: comboState } = useComboPack();
+  const [showAlternatives, setShowAlternatives] = React.useState(false);
   
   const cartItem = state.items.find(item => item.id === product.id);
   const quantity = cartItem?.quantity || 0;
+  const inStock = isProductInStock(product.id);
+  const alternatives = getProductAlternatives(product.id);
+
+  const handleAddToCart = () => {
+    if (!inStock) {
+      setShowAlternatives(true);
+    } else {
+      addToCart(product);
+    }
+  };
+
+  const handleAddToPack = () => {
+    if (!inStock) {
+      setShowAlternatives(true);
+    } else {
+      addToCurrentPack(product);
+    }
+  };

   return (
-    <div className={`product-card h-full flex flex-col bg-white border border-gray-200 ${featured ? 'shadow-md' : ''}`}>
+    <>
+      <div className={`product-card h-full flex flex-col bg-white border border-gray-200 ${featured ? 'shadow-md' : ''} ${!inStock ? 'opacity-75' : ''}`}>
       <div className="relative">
         <img
           src={product.image}
           alt={product.name}
           className="w-full h-48 object-cover"
         />
+        {!inStock && (
+          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
+            <Badge variant="destructive" className="text-white">
+              <AlertTriangle className="mr-1 h-3 w-3" />
+              Out of Stock
+            </Badge>
+          </div>
+        )}
         {featured && (
           <Badge className="absolute top-2 left-2 bg-grocery-accent">
             Featured
           </Badge>
         )}
       </div>
       
       <div className="flex flex-col flex-grow p-4">
         <div className="mb-1">
           <span className="text-xs text-gray-500">{product.category}</span>
         </div>
         <h3 className="font-medium mb-1 line-clamp-2 flex-grow">{product.name}</h3>
         <p className="text-xs text-gray-500 mb-2">{product.unit}</p>
         
-        <div className="flex justify-between items-center">
+        <div className="space-y-2">
+          <div className="flex justify-between items-center">
           <span className="text-lg font-bold">${product.price.toFixed(2)}</span>
-          
-          {quantity === 0 ? (
+          </div>
+          
+          {!inStock ? (
             <Button 
-              size="sm" 
-              onClick={() => addToCart(product)}
-              className="bg-grocery-primary hover:bg-grocery-dark"
+              size="sm"
+              variant="outline"
+              onClick={() => setShowAlternatives(true)}
+              className="w-full"
             >
-              <ShoppingCart className="h-4 w-4 mr-1" />
-              Add
+              <AlertTriangle className="h-4 w-4 mr-1" />
+              View Alternatives
             </Button>
-          ) : (
-            <div className="flex items-center space-x-2">
+          ) : quantity === 0 ? (
+            <div className="space-y-2">
               <Button 
-                size="icon" 
-                variant="outline" 
-                className="h-8 w-8 rounded-full border-gray-300"
-                onClick={() => updateQuantity(product.id, quantity - 1)}
+                size="sm" 
+                onClick={handleAddToCart}
+                className="bg-grocery-primary hover:bg-grocery-dark w-full"
               >
-                <Minus className="h-3 w-3" />
+                <ShoppingCart className="h-4 w-4 mr-1" />
+                Add to Cart
               </Button>
-              <span className="w-4 text-center">{quantity}</span>
-              <Button 
-                size="icon" 
-                className="h-8 w-8 rounded-full bg-grocery-primary hover:bg-grocery-dark"
-                onClick={() => addToCart(product)}
+              {comboState.isCreating && (
+                <Button
+                  size="sm"
+                  variant="outline"
+                  onClick={handleAddToPack}
+                  className="w-full"
+                >
+                  <Package className="h-4 w-4 mr-1" />
+                  Add to Pack
+                </Button>
+              )}
+            </div>
+          ) : (
+            <div className="space-y-2">
+              <div className="flex items-center justify-center space-x-2">
+                <Button 
+                  size="icon" 
+                  variant="outline" 
+                  className="h-8 w-8 rounded-full border-gray-300"
+                  onClick={() => updateQuantity(product.id, quantity - 1)}
+                >
+                  <Minus className="h-3 w-3" />
+                </Button>
+                <span className="w-8 text-center">{quantity}</span>
+                <Button 
+                  size="icon" 
+                  className="h-8 w-8 rounded-full bg-grocery-primary hover:bg-grocery-dark"
+                  onClick={() => addToCart(product)}
+                >
+                  <Plus className="h-3 w-3" />
+                </Button>
+              </div>
+              {comboState.isCreating && (
+                <Button
+                  size="sm"
+                  variant="outline"
+                  onClick={handleAddToPack}
+                  className="w-full"
+                >
+                  <Package className="h-4 w-4 mr-1" />
+                  Add to Pack
+                </Button>
+              )}
+            </div>
+          )}
+        </div>
+      </div>
+    </div>
+    
+    <ProductAlternatives
+      isOpen={showAlternatives}
+      onClose={() => setShowAlternatives(false)}
+      outOfStockProduct={product}
+      alternatives={alternatives}
+    />
+  </>
+  );
+};
+
+export default ProductCard;