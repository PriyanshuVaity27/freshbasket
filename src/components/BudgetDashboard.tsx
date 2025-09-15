import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { DollarSign, TrendingUp, TrendingDown, Target, Edit } from "lucide-react";
import { useBudget } from "@/contexts/BudgetContext";

const BudgetDashboard: React.FC = () => {
  const { state, setMonthlyBudget, getBudgetProgress, getRemainingBudget, getSpendingByCategory } = useBudget();
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [newBudget, setNewBudget] = useState(state.monthlyBudget.toString());

  const progress = getBudgetProgress();
  const remaining = getRemainingBudget();
  const spendingByCategory = getSpendingByCategory();

  const handleSaveBudget = () => {
    const amount = parseFloat(newBudget);
    if (amount > 0) {
      setMonthlyBudget(amount);
      setIsEditingBudget(false);
    }
  };

  const categoryData = Object.entries(spendingByCategory).map(([category, amount]) => ({
    name: category,
    value: amount,
    percentage: state.currentSpending > 0 ? ((amount / state.currentSpending) * 100).toFixed(1) : 0,
  }));

  const monthlyData = [
    { month: 'This Month', spent: state.currentSpending, budget: state.monthlyBudget },
  ];

  const COLORS = ['#4CAF50', '#8BC34A', '#FF9800', '#2196F3', '#9C27B0', '#F44336'];

  const getProgressColor = () => {
    if (progress < 50) return "bg-green-500";
    if (progress < 80) return "bg-yellow-500";
    return "bg-red-500";
  };

  const getStatusIcon = () => {
    if (progress < 80) return <TrendingUp className="h-4 w-4 text-green-500" />;
    return <TrendingDown className="h-4 w-4 text-red-500" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Budget Dashboard</h2>
        <div className="text-sm text-gray-500">
          {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </div>
      </div>

      {/* Budget Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Budget</CardTitle>
            <Button
              variant="ghost"
              size="icon"
              className="h-4 w-4"
              onClick={() => setIsEditingBudget(true)}
            >
              <Edit className="h-3 w-3" />
            </Button>
          </CardHeader>
          <CardContent>
            {isEditingBudget ? (
              <div className="flex space-x-2">
                <Input
                  type="number"
                  value={newBudget}
                  onChange={(e) => setNewBudget(e.target.value)}
                  className="h-8"
                />
                <Button size="sm" onClick={handleSaveBudget}>
                  Save
                </Button>
              </div>
            ) : (
              <div className="flex items-center">
                <DollarSign className="h-4 w-4 text-muted-foreground mr-1" />
                <div className="text-2xl font-bold">${state.monthlyBudget.toFixed(2)}</div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Spending</CardTitle>
            {getStatusIcon()}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${state.currentSpending.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              {progress.toFixed(1)}% of budget used
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Remaining Budget</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">${remaining.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              {((remaining / state.monthlyBudget) * 100).toFixed(1)}% remaining
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Budget Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Progress value={progress} className="h-2" />
              <p className="text-xs text-muted-foreground">
                {progress > 100 ? 'Over budget!' : progress > 80 ? 'Close to limit' : 'On track'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Spending by Category */}
        <Card>
          <CardHeader>
            <CardTitle>Spending by Category</CardTitle>
          </CardHeader>
          <CardContent>
            {categoryData.length > 0 ? (
              <div className="space-y-4">
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => [`$${value.toFixed(2)}`, 'Amount']} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2">
                  {categoryData.map((item, index) => (
                    <div key={item.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center">
                        <div
                          className="w-3 h-3 rounded-full mr-2"
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        />
                        <span>{item.name}</span>
                      </div>
                      <div className="text-right">
                        <div>${item.value.toFixed(2)}</div>
                        <div className="text-xs text-gray-500">{item.percentage}%</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                No spending data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Monthly Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value: number) => [`$${value.toFixed(2)}`, '']} />
                <Bar dataKey="budget" fill="#e5e7eb" name="Budget" />
                <Bar dataKey="spent" fill="#4CAF50" name="Spent" />
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span>Budget Progress:</span>
                <span className={progress > 100 ? 'text-red-600 font-medium' : 'text-gray-600'}>
                  {progress.toFixed(1)}%
                </span>
              </div>
              {progress > 100 && (
                <div className="text-sm text-red-600">
                  Over budget by ${(state.currentSpending - state.monthlyBudget).toFixed(2)}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          {state.entries.length > 0 ? (
            <div className="space-y-3">
              {state.entries.slice(-5).reverse().map((entry) => (
                <div key={entry.id} className="flex justify-between items-center py-2 border-b last:border-b-0">
                  <div>
                    <div className="font-medium">{entry.description}</div>
                    <div className="text-sm text-gray-500">
                      {entry.date.toLocaleDateString()} • {entry.category}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">${entry.amount.toFixed(2)}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No transactions yet
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default BudgetDashboard;