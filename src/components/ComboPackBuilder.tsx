import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Plus, Minus, Package, Trash2, Save } from "lucide-react";
import { useComboPack } from "@/contexts/ComboPackContext";
import { useCart } from "@/contexts/CartContext";

interface ComboPackBuilderProps {
  isOpen: boolean;
  onClose: () => void;
}

const ComboPackBuilder: React.FC<ComboPackBuilderProps> = ({ isOpen, onClose }) => {
  const { state, updateCurrentPackQuantity, removeFromCurrentPack, saveComboPackWithName, clearCurrentPack, calculatePackPrice } = useComboPack();
  const { addToCart } = useCart();
  const [packName, setPackName] = useState("");

  const { original, discounted, discount } = calculatePackPrice(state.currentPack);

  const handleSave = () => {
    if (packName.trim() && state.currentPack.length > 0) {
      saveComboPackWithName(packName.trim());
      setPackName("");
      onClose();
    }
  };

  const handleAddToCart = () => {
    if (state.currentPack.length > 0) {
      // Create a virtual combo pack product
      const comboProduct = {
        id: Date.now(),
        name: packName || "Custom Combo Pack",
        category: "Combo Pack",
        price: discounted,
        image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?q=80&w=1170&auto=format&fit=crop",
        description: `Combo pack containing: ${state.currentPack.map(item => `${item.quantity}x ${item.product.name}`).join(", ")}`,
        unit: "1 pack",
      };
      
      addToCart(comboProduct);
      clearCurrentPack();
      setPackName("");
      onClose();
    }
  };

  const handleClose = () => {
    setPackName("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Package className="mr-2 h-5 w-5 text-grocery-primary" />
            Create Your Combo Pack
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {state.currentPack.length === 0 ? (
            <div className="text-center py-8">
              <Package className="mx-auto h-12 w-12 text-gray-300 mb-4" />
              <p className="text-gray-500">Your combo pack is empty</p>
              <p className="text-sm text-gray-400">Add products from the shop to create your custom pack</p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                <h3 className="font-medium">Items in your pack:</h3>
                {state.currentPack.map((item) => (
                  <div key={item.product.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-12 h-12 object-cover rounded"
                    />
                    <div className="flex-grow">
                      <h4 className="font-medium">{item.product.name}</h4>
                      <p className="text-sm text-gray-500">${item.product.price.toFixed(2)} each</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8"
                        onClick={() => updateCurrentPackQuantity(item.product.id, item.quantity - 1)}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-8 text-center">{item.quantity}</span>
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8"
                        onClick={() => updateCurrentPackQuantity(item.product.id, item.quantity + 1)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-red-500 hover:text-red-600"
                      onClick={() => removeFromCurrentPack(item.product.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <Separator />

              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Original Price:</span>
                  <span className="line-through text-gray-500">${original.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Combo Discount:</span>
                  <span className="text-grocery-primary">-${discount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg">
                  <span>Your Price:</span>
                  <span className="text-grocery-primary">${discounted.toFixed(2)}</span>
                </div>
                <Badge variant="secondary" className="w-fit">
                  You save ${discount.toFixed(2)}!
                </Badge>
              </div>

              <div className="space-y-3">
                <Input
                  placeholder="Name your combo pack (optional)"
                  value={packName}
                  onChange={(e) => setPackName(e.target.value)}
                />
                <div className="flex space-x-2">
                  <Button
                    onClick={handleSave}
                    className="flex-1 bg-grocery-primary hover:bg-grocery-dark"
                    disabled={state.currentPack.length === 0}
                  >
                    <Save className="mr-2 h-4 w-4" />
                    Save Pack
                  </Button>
                  <Button
                    onClick={handleAddToCart}
                    variant="outline"
                    className="flex-1"
                    disabled={state.currentPack.length === 0}
                  >
                    Add to Cart
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ComboPackBuilder;