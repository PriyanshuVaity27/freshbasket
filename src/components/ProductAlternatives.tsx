import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, ShoppingCart } from "lucide-react";
import { Product, useCart } from "@/contexts/CartContext";

interface ProductAlternativesProps {
  isOpen: boolean;
  onClose: () => void;
  outOfStockProduct: Product | null;
  alternatives: Product[];
}

const ProductAlternatives: React.FC<ProductAlternativesProps> = ({
  isOpen,
  onClose,
  outOfStockProduct,
  alternatives,
}) => {
  const { addToCart } = useCart();

  const handleAddAlternative = (product: Product) => {
    addToCart(product);
    onClose();
  };

  if (!outOfStockProduct) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <AlertTriangle className="mr-2 h-5 w-5 text-orange-500" />
            Product Unavailable
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="flex items-center space-x-4 p-4 bg-orange-50 rounded-lg border border-orange-200">
            <img
              src={outOfStockProduct.image}
              alt={outOfStockProduct.name}
              className="w-16 h-16 object-cover rounded"
            />
            <div className="flex-grow">
              <h3 className="font-medium">{outOfStockProduct.name}</h3>
              <Badge variant="destructive" className="mt-1">Out of Stock</Badge>
            </div>
          </div>

          {alternatives.length > 0 ? (
            <div className="space-y-4">
              <h3 className="font-medium text-lg">Suggested Alternatives:</h3>
              <div className="grid gap-4">
                {alternatives.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center space-x-4 p-4 border rounded-lg hover:border-grocery-primary transition-colors"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-16 h-16 object-cover rounded"
                    />
                    <div className="flex-grow">
                      <h4 className="font-medium">{product.name}</h4>
                      <p className="text-sm text-gray-500">{product.unit}</p>
                      <p className="text-lg font-bold text-grocery-primary">
                        ${product.price.toFixed(2)}
                      </p>
                    </div>
                    <Button
                      onClick={() => handleAddAlternative(product)}
                      className="bg-grocery-primary hover:bg-grocery-dark"
                    >
                      <ShoppingCart className="mr-2 h-4 w-4" />
                      Add to Cart
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">No alternatives available at the moment.</p>
              <p className="text-sm text-gray-400">Please check back later or browse other products.</p>
            </div>
          )}

          <div className="flex justify-end">
            <Button variant="outline" onClick={onClose}>
              Continue Shopping
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProductAlternatives;