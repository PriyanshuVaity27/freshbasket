import React from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Cart from "@/components/Cart";
import BudgetDashboard from "@/components/BudgetDashboard";
import PantryReminders from "@/components/PantryReminders";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Package, ShoppingBag, TrendingUp, Bell } from "lucide-react";
import { useComboPack } from "@/contexts/ComboPackContext";
import { useBudget } from "@/contexts/BudgetContext";
import { usePantry } from "@/contexts/PantryContext";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const { state: comboState } = useComboPack();
  const { state: budgetState, getBudgetProgress } = useBudget();
  const { getActiveReminders } = usePantry();
  const navigate = useNavigate();

  const activeReminders = getActiveReminders();
  const budgetProgress = getBudgetProgress();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
          <p className="text-gray-600">Manage your grocery shopping, budget, and pantry</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Combo Packs</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{comboState.comboPacks.length}</div>
              <p className="text-xs text-muted-foreground">Saved packs</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monthly Budget</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${budgetState.monthlyBudget.toFixed(0)}</div>
              <p className="text-xs text-muted-foreground">
                {budgetProgress.toFixed(1)}% used
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current Spending</CardTitle>
              <ShoppingBag className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${budgetState.currentSpending.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">This month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Reminders</CardTitle>
              <Bell className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeReminders.length}</div>
              <p className="text-xs text-muted-foreground">Active alerts</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <BudgetDashboard />
          </div>
          <div className="space-y-6">
            <PantryReminders />
            
            {/* Combo Packs Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Package className="mr-2 h-5 w-5 text-grocery-primary" />
                    My Combo Packs
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate("/combo-packs")}
                  >
                    View All
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {comboState.comboPacks.length > 0 ? (
                  <div className="space-y-3">
                    {comboState.comboPacks.slice(0, 3).map((pack) => (
                      <div key={pack.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div>
                          <h4 className="font-medium">{pack.name}</h4>
                          <p className="text-sm text-gray-500">
                            {pack.items.length} items • ${pack.discountedPrice.toFixed(2)}
                          </p>
                        </div>
                        <Button size="sm" variant="outline">
                          Add to Cart
                        </Button>
                      </div>
                    ))}
                    {comboState.comboPacks.length > 3 && (
                      <p className="text-sm text-gray-500 text-center">
                        +{comboState.comboPacks.length - 3} more packs
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <Package className="mx-auto h-8 w-8 text-gray-300 mb-2" />
                    <p className="text-gray-500 text-sm">No combo packs yet</p>
                    <Button
                      size="sm"
                      className="mt-2"
                      onClick={() => navigate("/shop")}
                    >
                      Create Your First Pack
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
      <Cart />
    </div>
  );
};

export default Dashboard;