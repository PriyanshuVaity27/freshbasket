import React, { createContext, useContext, useReducer, useEffect } from "react";
import { Product } from "@/contexts/CartContext";

export interface PantryItem {
  product: Product;
  lastPurchased: Date;
  frequency: number; // days between purchases
  isEssential: boolean;
  reminderSent: boolean;
}

export interface PantryReminder {
  id: string;
  product: Product;
  message: string;
  daysOverdue: number;
  priority: 'low' | 'medium' | 'high';
  createdAt: Date;
}

interface PantryState {
  pantryItems: PantryItem[];
  reminders: PantryReminder[];
}

type PantryAction =
  | { type: "UPDATE_PANTRY_ITEM"; payload: { product: Product; isEssential?: boolean } }
  | { type: "MARK_REMINDER_SENT"; payload: number }
  | { type: "DISMISS_REMINDER"; payload: string }
  | { type: "GENERATE_REMINDERS" };

const initialState: PantryState = {
  pantryItems: [],
  reminders: [],
};

const PantryContext = createContext<{
  state: PantryState;
  updatePantryItem: (product: Product, isEssential?: boolean) => void;
  generateReminders: () => void;
  dismissReminder: (id: string) => void;
  getActiveReminders: () => PantryReminder[];
}>({
  state: initialState,
  updatePantryItem: () => null,
  generateReminders: () => null,
  dismissReminder: () => null,
  getActiveReminders: () => [],
});

const pantryReducer = (state: PantryState, action: PantryAction): PantryState => {
  switch (action.type) {
    case "UPDATE_PANTRY_ITEM": {
      const { product, isEssential = false } = action.payload;
      const existingIndex = state.pantryItems.findIndex(
        (item) => item.product.id === product.id
      );

      if (existingIndex !== -1) {
        const existingItem = state.pantryItems[existingIndex];
        const daysSinceLastPurchase = Math.floor(
          (new Date().getTime() - existingItem.lastPurchased.getTime()) / (1000 * 60 * 60 * 24)
        );
        
        // Update frequency based on purchase pattern
        const newFrequency = existingItem.frequency > 0 
          ? Math.round((existingItem.frequency + daysSinceLastPurchase) / 2)
          : daysSinceLastPurchase || 7; // Default to 7 days if no pattern

        const updatedItems = [...state.pantryItems];
        updatedItems[existingIndex] = {
          ...existingItem,
          lastPurchased: new Date(),
          frequency: newFrequency,
          isEssential: isEssential || existingItem.isEssential,
          reminderSent: false,
        };
        
        return { ...state, pantryItems: updatedItems };
      } else {
        const newItem: PantryItem = {
          product,
          lastPurchased: new Date(),
          frequency: getDefaultFrequency(product.category),
          isEssential: isEssential || isEssentialProduct(product),
          reminderSent: false,
        };
        
        return {
          ...state,
          pantryItems: [...state.pantryItems, newItem],
        };
      }
    }
    case "MARK_REMINDER_SENT": {
      const updatedItems = state.pantryItems.map((item) =>
        item.product.id === action.payload
          ? { ...item, reminderSent: true }
          : item
      );
      return { ...state, pantryItems: updatedItems };
    }
    case "DISMISS_REMINDER":
      return {
        ...state,
        reminders: state.reminders.filter((reminder) => reminder.id !== action.payload),
      };
    case "GENERATE_REMINDERS": {
      const now = new Date();
      const newReminders: PantryReminder[] = [];

      state.pantryItems.forEach((item) => {
        if (!item.reminderSent && item.isEssential) {
          const daysSinceLastPurchase = Math.floor(
            (now.getTime() - item.lastPurchased.getTime()) / (1000 * 60 * 60 * 24)
          );
          
          if (daysSinceLastPurchase >= item.frequency) {
            const daysOverdue = daysSinceLastPurchase - item.frequency;
            const priority = daysOverdue > 7 ? 'high' : daysOverdue > 3 ? 'medium' : 'low';
            
            newReminders.push({
              id: `${item.product.id}-${now.getTime()}`,
              product: item.product,
              message: `Time to restock ${item.product.name}`,
              daysOverdue,
              priority,
              createdAt: now,
            });
          }
        }
      });

      return {
        ...state,
        reminders: [...state.reminders, ...newReminders],
      };
    }
    default:
      return state;
  }
};

const getDefaultFrequency = (category: string): number => {
  const frequencies: { [key: string]: number } = {
    "Dairy & Eggs": 7,
    "Fruits & Vegetables": 5,
    "Bakery": 3,
    "Meat & Seafood": 7,
    "Beverages": 10,
    "Snacks": 14,
  };
  return frequencies[category] || 7;
};

const isEssentialProduct = (product: Product): boolean => {
  const essentialKeywords = ['milk', 'bread', 'eggs', 'rice', 'oil', 'flour', 'sugar', 'salt'];
  return essentialKeywords.some(keyword => 
    product.name.toLowerCase().includes(keyword)
  );
};

export const PantryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(pantryReducer, initialState, (initialState) => {
    try {
      const savedPantry = localStorage.getItem("pantry");
      if (savedPantry) {
        const parsed = JSON.parse(savedPantry);
        return {
          ...parsed,
          pantryItems: parsed.pantryItems.map((item: any) => ({
            ...item,
            lastPurchased: new Date(item.lastPurchased),
          })),
          reminders: parsed.reminders.map((reminder: any) => ({
            ...reminder,
            createdAt: new Date(reminder.createdAt),
          })),
        };
      }
      return initialState;
    } catch (error) {
      console.error("Error loading pantry from localStorage:", error);
      return initialState;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("pantry", JSON.stringify(state));
    } catch (error) {
      console.error("Error saving pantry to localStorage:", error);
    }
  }, [state]);

  // Generate reminders periodically
  useEffect(() => {
    const interval = setInterval(() => {
      dispatch({ type: "GENERATE_REMINDERS" });
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, []);

  const updatePantryItem = (product: Product, isEssential?: boolean) => {
    dispatch({ type: "UPDATE_PANTRY_ITEM", payload: { product, isEssential } });
  };

  const generateReminders = () => {
    dispatch({ type: "GENERATE_REMINDERS" });
  };

  const dismissReminder = (id: string) => {
    dispatch({ type: "DISMISS_REMINDER", payload: id });
  };

  const getActiveReminders = () => {
    return state.reminders.filter(reminder => {
      const hoursSinceCreated = (new Date().getTime() - reminder.createdAt.getTime()) / (1000 * 60 * 60);
      return hoursSinceCreated < 24; // Show reminders for 24 hours
    });
  };

  return (
    <PantryContext.Provider
      value={{
        state,
        updatePantryItem,
        generateReminders,
        dismissReminder,
        getActiveReminders,
      }}
    >
      {children}
    </PantryContext.Provider>
  );
};

export const usePantry = () => useContext(PantryContext);