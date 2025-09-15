import React, { createContext, useContext, useReducer, useEffect } from "react";
import { Product } from "@/contexts/CartContext";
import { toast } from "sonner";

export interface ComboPackItem {
  product: Product;
  quantity: number;
}

export interface ComboPack {
  id: string;
  name: string;
  items: ComboPackItem[];
  originalPrice: number;
  discountedPrice: number;
  discount: number;
  createdAt: Date;
}

interface ComboPackState {
  comboPacks: ComboPack[];
  currentPack: ComboPackItem[];
  isCreating: boolean;
}

type ComboPackAction =
  | { type: "ADD_TO_CURRENT_PACK"; payload: { product: Product; quantity: number } }
  | { type: "REMOVE_FROM_CURRENT_PACK"; payload: number }
  | { type: "UPDATE_CURRENT_PACK_QUANTITY"; payload: { productId: number; quantity: number } }
  | { type: "SAVE_COMBO_PACK"; payload: { name: string } }
  | { type: "DELETE_COMBO_PACK"; payload: string }
  | { type: "CLEAR_CURRENT_PACK" }
  | { type: "SET_CREATING"; payload: boolean };

const initialState: ComboPackState = {
  comboPacks: [],
  currentPack: [],
  isCreating: false,
};

const ComboPackContext = createContext<{
  state: ComboPackState;
  addToCurrentPack: (product: Product, quantity?: number) => void;
  removeFromCurrentPack: (productId: number) => void;
  updateCurrentPackQuantity: (productId: number, quantity: number) => void;
  saveComboPackWithName: (name: string) => void;
  deleteComboPackById: (id: string) => void;
  clearCurrentPack: () => void;
  setCreating: (creating: boolean) => void;
  calculatePackPrice: (items: ComboPackItem[]) => { original: number; discounted: number; discount: number };
}>({
  state: initialState,
  addToCurrentPack: () => null,
  removeFromCurrentPack: () => null,
  updateCurrentPackQuantity: () => null,
  saveComboPackWithName: () => null,
  deleteComboPackById: () => null,
  clearCurrentPack: () => null,
  setCreating: () => null,
  calculatePackPrice: () => ({ original: 0, discounted: 0, discount: 0 }),
});

const comboPackReducer = (state: ComboPackState, action: ComboPackAction): ComboPackState => {
  switch (action.type) {
    case "ADD_TO_CURRENT_PACK": {
      const existingIndex = state.currentPack.findIndex(
        (item) => item.product.id === action.payload.product.id
      );
      
      if (existingIndex !== -1) {
        const updatedPack = [...state.currentPack];
        updatedPack[existingIndex] = {
          ...updatedPack[existingIndex],
          quantity: updatedPack[existingIndex].quantity + action.payload.quantity,
        };
        return { ...state, currentPack: updatedPack };
      } else {
        return {
          ...state,
          currentPack: [...state.currentPack, action.payload],
        };
      }
    }
    case "REMOVE_FROM_CURRENT_PACK":
      return {
        ...state,
        currentPack: state.currentPack.filter((item) => item.product.id !== action.payload),
      };
    case "UPDATE_CURRENT_PACK_QUANTITY": {
      const { productId, quantity } = action.payload;
      if (quantity <= 0) {
        return {
          ...state,
          currentPack: state.currentPack.filter((item) => item.product.id !== productId),
        };
      }
      return {
        ...state,
        currentPack: state.currentPack.map((item) =>
          item.product.id === productId ? { ...item, quantity } : item
        ),
      };
    }
    case "SAVE_COMBO_PACK": {
      if (state.currentPack.length === 0) return state;
      
      const originalPrice = state.currentPack.reduce(
        (total, item) => total + item.product.price * item.quantity,
        0
      );
      const discount = Math.min(originalPrice * 0.1, 5); // 10% discount, max $5
      const discountedPrice = originalPrice - discount;
      
      const newPack: ComboPack = {
        id: Date.now().toString(),
        name: action.payload.name,
        items: [...state.currentPack],
        originalPrice,
        discountedPrice,
        discount,
        createdAt: new Date(),
      };
      
      return {
        ...state,
        comboPacks: [...state.comboPacks, newPack],
        currentPack: [],
        isCreating: false,
      };
    }
    case "DELETE_COMBO_PACK":
      return {
        ...state,
        comboPacks: state.comboPacks.filter((pack) => pack.id !== action.payload),
      };
    case "CLEAR_CURRENT_PACK":
      return { ...state, currentPack: [], isCreating: false };
    case "SET_CREATING":
      return { ...state, isCreating: action.payload };
    default:
      return state;
  }
};

export const ComboPackProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(comboPackReducer, initialState, (initialState) => {
    try {
      const savedPacks = localStorage.getItem("comboPacks");
      return savedPacks
        ? { ...JSON.parse(savedPacks), isCreating: initialState.isCreating }
        : initialState;
    } catch (error) {
      console.error("Error loading combo packs from localStorage:", error);
      return initialState;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("comboPacks", JSON.stringify({
        comboPacks: state.comboPacks,
        currentPack: state.currentPack,
      }));
    } catch (error) {
      console.error("Error saving combo packs to localStorage:", error);
    }
  }, [state.comboPacks, state.currentPack]);

  const addToCurrentPack = (product: Product, quantity: number = 1) => {
    dispatch({ type: "ADD_TO_CURRENT_PACK", payload: { product, quantity } });
    toast.success(`${product.name} added to combo pack!`);
  };

  const removeFromCurrentPack = (productId: number) => {
    dispatch({ type: "REMOVE_FROM_CURRENT_PACK", payload: productId });
    toast.info("Item removed from combo pack");
  };

  const updateCurrentPackQuantity = (productId: number, quantity: number) => {
    dispatch({ type: "UPDATE_CURRENT_PACK_QUANTITY", payload: { productId, quantity } });
  };

  const saveComboPackWithName = (name: string) => {
    dispatch({ type: "SAVE_COMBO_PACK", payload: { name } });
    toast.success(`Combo pack "${name}" created successfully!`);
  };

  const deleteComboPackById = (id: string) => {
    dispatch({ type: "DELETE_COMBO_PACK", payload: id });
    toast.info("Combo pack deleted");
  };

  const clearCurrentPack = () => {
    dispatch({ type: "CLEAR_CURRENT_PACK" });
  };

  const setCreating = (creating: boolean) => {
    dispatch({ type: "SET_CREATING", payload: creating });
  };

  const calculatePackPrice = (items: ComboPackItem[]) => {
    const original = items.reduce((total, item) => total + item.product.price * item.quantity, 0);
    const discount = Math.min(original * 0.1, 5); // 10% discount, max $5
    const discounted = original - discount;
    return { original, discounted, discount };
  };

  return (
    <ComboPackContext.Provider
      value={{
        state,
        addToCurrentPack,
        removeFromCurrentPack,
        updateCurrentPackQuantity,
        saveComboPackWithName,
        deleteComboPackById,
        clearCurrentPack,
        setCreating,
        calculatePackPrice,
      }}
    >
      {children}
    </ComboPackContext.Provider>
  );
};

export const useComboPack = () => useContext(ComboPackContext);