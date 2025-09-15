import React, { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Cart from "@/components/Cart";
import ComboPackBuilder from "@/components/ComboPackBuilder";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Package, Plus, ShoppingCart, Trash2, Edit } from "lucide-react";
import { useComboPack } from "@/contexts/ComboPackContext";
import { useCart } from "@/contexts/CartContext";

const ComboPacksPage = () => {
  const { state, deleteComboPackById, setCreating } = useComboPack();
  const { addToCart } = useCart();
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);

  const handleCreatePack = () => {
    setCreating(true);
    setIsBuilderOpen(true);
  };

  const handleAddPackToCart = (pack: any) => {
    const comboProduct = {
      id: Date.now(),
      name: pack.name,
      category: "Combo Pack",
      price: pack.discountedPrice,
      image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?q=80&w=1170&auto=format&fit=crop",
      description: `Combo pack containing: ${pack.items.map((item: any) => `${item.quantity}x ${item.product.name}`).join(", ")}`,
      unit: "1 pack",
    };
    
    addToCart(comboProduct);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">My Combo Packs</h1>
            <p className="text-gray-600">Create and manage your custom product bundles</p>
          </div>
          <Button
            onClick={handleCreatePack}
            className="bg-grocery-primary hover:bg-grocery-dark"
          >
            <Plus className="mr-2 h-4 w-4" />
            Create New Pack
          </Button>
        </div>

        {state.comboPacks.length === 0 ? (
          <div className="text-center py-16">
            <Package className="mx-auto h-16 w-16 text-gray-300 mb-6" />
            <h2 className="text-2xl font-bold mb-4">No Combo Packs Yet</h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Create your first combo pack by bundling your favorite products together and save money with automatic discounts!
            </p>
            <Button
              onClick={handleCreatePack}
              className="bg-grocery-primary hover:bg-grocery-dark"
            >
              <Plus className="mr-2 h-4 w-4" />
              Create Your First Pack
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {state.comboPacks.map((pack) => (
              <Card key={pack.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="truncate">{pack.name}</span>
                    <Badge variant="secondary">
                      ${pack.discount.toFixed(2)} saved
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Items ({pack.items.length}):</h4>
                    <div className="space-y-1">
                      {pack.items.slice(0, 3).map((item, index) => (
                        <div key={index} className="flex justify-between text-sm">
                          <span className="truncate">{item.quantity}x {item.product.name}</span>
                          <span>${(item.product.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                      {pack.items.length > 3 && (
                        <div className="text-sm text-gray-500">
                          +{pack.items.length - 3} more items
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t">
                    <div className="flex justify-between text-sm">
                      <span>Original Price:</span>
                      <span className="line-through text-gray-500">
                        ${pack.originalPrice.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between font-bold">
                      <span>Your Price:</span>
                      <span className="text-grocery-primary">
                        ${pack.discountedPrice.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="flex space-x-2 pt-2">
                    <Button
                      onClick={() => handleAddPackToCart(pack)}
                      className="flex-1 bg-grocery-primary hover:bg-grocery-dark"
                      size="sm"
                    >
                      <ShoppingCart className="mr-1 h-3 w-3" />
                      Add to Cart
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => deleteComboPackById(pack.id)}
                      className="text-red-500 hover:text-red-600"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>

                  <div className="text-xs text-gray-500">
                    Created {new Date(pack.createdAt).toLocaleDateString()}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <ComboPackBuilder
          isOpen={isBuilderOpen}
          onClose={() => setIsBuilderOpen(false)}
        />
      </main>
      <Footer />
      <Cart />
    </div>
  );
};

export default ComboPacksPage;