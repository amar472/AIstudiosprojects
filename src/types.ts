export interface Recipe {
  id: string;
  title: string;
  description: string;
  servings: number;
  prepTime: string;
  cookTime: string;
  ingredients: Ingredient[];
  instructions: Instruction[];
  tips: string[];
}

export interface Ingredient {
  item: string;
  amount: string;
  unit: string;
  checked?: boolean;
}

export interface Instruction {
  step: number;
  text: string;
  isCompleted: boolean;
  timerMinutes?: number;
}

export interface ShoppingItem {
  id: string;
  text: string;
  completed: boolean;
}
