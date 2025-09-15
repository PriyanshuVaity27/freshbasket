import React, { createContext, useContext, useReducer, useEffect } from "react";
import { toast } from "sonner";

export interface BudgetEntry {
  id: string;
  amount: number;
  date: Date;
  description: string;
  category: string;
}

export interface BudgetState {
  monthlyBudget: number;
  currentSpending: number;
  entries: BudgetEntry[];
  currentMonth: string;
}

type BudgetAction =
  | { type: "SET_MONTHLY_BUDGET"; payload: number }
  | { type: "ADD_SPENDING"; payload: { amount: number; description: string; category: string } }
  | { type: "RESET_MONTH" };

const initialState: BudgetState = {
  monthlyBudget: 0,
  currentSpending: 0,
  entries: [],
  currentMonth: new Date().toISOString().slice(0, 7), // YYYY-MM format
};

const BudgetContext = createContext<{
  state: BudgetState;
  setMonthlyBudget: (amount: number) => void;
  addSpending: (amount: number, description: string, category: string) => void;
  getBudgetProgress: () => number;
  getRemainingBudget: () => number;
  getSpendingByCategory: () => { [key: string]: number };
}>({
  state: initialState,
  setMonthlyBudget: () => null,
  addSpending: () => null,
  getBudgetProgress: () => 0,
  getRemainingBudget: () => 0,
  getSpendingByCategory: () => ({}),
});

const budgetReducer = (state: BudgetState, action: BudgetAction): BudgetState => {
  switch (action.type) {
    case "SET_MONTHLY_BUDGET":
      return { ...state, monthlyBudget: action.payload };
    case "ADD_SPENDING": {
      const newEntry: BudgetEntry = {
        id: Date.now().toString(),
        amount: action.payload.amount,
        date: new Date(),
        description: action.payload.description,
        category: action.payload.category,
      };
      return {
        ...state,
        currentSpending: state.currentSpending + action.payload.amount,
        entries: [...state.entries, newEntry],
      };
    }
    case "RESET_MONTH": {
      const currentMonth = new Date().toISOString().slice(0, 7);
      return {
        ...state,
        currentSpending: 0,
        entries: [],
        currentMonth,
      };
    }
    default:
      return state;
  }
};

export const BudgetProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(budgetReducer, initialState, (initialState) => {
    try {
      const savedBudget = localStorage.getItem("budget");
      if (savedBudget) {
        const parsed = JSON.parse(savedBudget);
        const currentMonth = new Date().toISOString().slice(0, 7);
        
        // Reset if it's a new month
        if (parsed.currentMonth !== currentMonth) {
          return {
            ...initialState,
            monthlyBudget: parsed.monthlyBudget,
            currentMonth,
          };
        }
        
        return {
          ...parsed,
          entries: parsed.entries.map((entry: any) => ({
            ...entry,
            date: new Date(entry.date),
          })),
        };
      }
      return initialState;
    } catch (error) {
      console.error("Error loading budget from localStorage:", error);
      return initialState;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("budget", JSON.stringify(state));
    } catch (error) {
      console.error("Error saving budget to localStorage:", error);
    }
  }, [state]);

  const setMonthlyBudget = (amount: number) => {
    dispatch({ type: "SET_MONTHLY_BUDGET", payload: amount });
    toast.success(`Monthly budget set to $${amount.toFixed(2)}`);
  };

  const addSpending = (amount: number, description: string, category: string) => {
    dispatch({ type: "ADD_SPENDING", payload: { amount, description, category } });
  };

  const getBudgetProgress = () => {
    if (state.monthlyBudget === 0) return 0;
    return Math.min((state.currentSpending / state.monthlyBudget) * 100, 100);
  };

  const getRemainingBudget = () => {
    return Math.max(state.monthlyBudget - state.currentSpending, 0);
  };

  const getSpendingByCategory = () => {
    return state.entries.reduce((acc, entry) => {
      acc[entry.category] = (acc[entry.category] || 0) + entry.amount;
      return acc;
    }, {} as { [key: string]: number });
  };

  return (
    <BudgetContext.Provider
      value={{
        state,
        setMonthlyBudget,
        addSpending,
        getBudgetProgress,
        getRemainingBudget,
        getSpendingByCategory,
      }}
    >
      {children}
    </BudgetContext.Provider>
  );
};

export const useBudget = () => useContext(BudgetContext);