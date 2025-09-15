import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, X, ShoppingCart, Clock } from "lucide-react";
import { usePantry } from "@/contexts/PantryContext";
import { useCart } from "@/contexts/CartContext";

const PantryReminders: React.FC = () => {
  const { getActiveReminders, dismissReminder } = usePantry();
  const { addToCart } = useCart();
  const reminders = getActiveReminders();

  const handleAddToCart = (reminder: any) => {
    addToCart(reminder.product);
    dismissReminder(reminder.id);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'secondary';
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'high': return 'Urgent';
      case 'medium': return 'Soon';
      case 'low': return 'Reminder';
      default: return 'Reminder';
    }
  };

  if (reminders.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Bell className="mr-2 h-5 w-5 text-grocery-primary" />
            Pantry Reminders
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Bell className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <p className="text-gray-500">No reminders at the moment</p>
            <p className="text-sm text-gray-400">We'll notify you when it's time to restock essentials</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center">
            <Bell className="mr-2 h-5 w-5 text-grocery-primary" />
            Pantry Reminders
          </div>
          <Badge variant="secondary">{reminders.length}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {reminders.map((reminder) => (
            <div
              key={reminder.id}
              className="flex items-center space-x-4 p-4 border rounded-lg hover:border-grocery-primary transition-colors"
            >
              <img
                src={reminder.product.image}
                alt={reminder.product.name}
                className="w-12 h-12 object-cover rounded"
              />
              <div className="flex-grow">
                <div className="flex items-center space-x-2 mb-1">
                  <h4 className="font-medium">{reminder.product.name}</h4>
                  <Badge variant={getPriorityColor(reminder.priority)}>
                    {getPriorityText(reminder.priority)}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600">{reminder.message}</p>
                <div className="flex items-center text-xs text-gray-500 mt-1">
                  <Clock className="mr-1 h-3 w-3" />
                  {reminder.daysOverdue > 0 
                    ? `${reminder.daysOverdue} days overdue`
                    : 'Time to restock'
                  }
                </div>
              </div>
              <div className="flex space-x-2">
                <Button
                  size="sm"
                  onClick={() => handleAddToCart(reminder)}
                  className="bg-grocery-primary hover:bg-grocery-dark"
                >
                  <ShoppingCart className="mr-1 h-3 w-3" />
                  Add
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => dismissReminder(reminder.id)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default PantryReminders;