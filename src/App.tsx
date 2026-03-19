/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  ChefHat, 
  Plus, 
  CheckCircle2, 
  Circle, 
  Clock, 
  ShoppingCart, 
  Utensils, 
  Timer, 
  Trash2, 
  ChevronRight,
  Search,
  Sparkles,
  ArrowLeft,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getRecipeBreakdown } from './services/gemini';
import { Recipe, Ingredient, Instruction, ShoppingItem } from './types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [view, setView] = useState<'home' | 'recipe' | 'shopping'>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentRecipe, setCurrentRecipe] = useState<Recipe | null>(null);
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);
  const [activeTimer, setActiveTimer] = useState<{ minutes: number; seconds: number; isActive: boolean } | null>(null);

  // Timer logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (activeTimer?.isActive && (activeTimer.minutes > 0 || activeTimer.seconds > 0)) {
      interval = setInterval(() => {
        setActiveTimer(prev => {
          if (!prev) return null;
          if (prev.seconds === 0) {
            if (prev.minutes === 0) return { ...prev, isActive: false };
            return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
          }
          return { ...prev, seconds: prev.seconds - 1 };
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeTimer?.isActive, activeTimer?.minutes, activeTimer?.seconds]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsLoading(true);
    try {
      const data = await getRecipeBreakdown(searchQuery);
      const recipe: Recipe = {
        id: Math.random().toString(36).substr(2, 9),
        ...data,
        instructions: data.instructions.map((inst: any) => ({ ...inst, isCompleted: false }))
      };
      setCurrentRecipe(recipe);
      setView('recipe');
    } catch (error) {
      console.error("Failed to fetch recipe:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleInstruction = (step: number) => {
    if (!currentRecipe) return;
    setCurrentRecipe({
      ...currentRecipe,
      instructions: currentRecipe.instructions.map(inst => 
        inst.step === step ? { ...inst, isCompleted: !inst.isCompleted } : inst
      )
    });
  };

  const addToShoppingList = (ingredient: Ingredient) => {
    const newItem: ShoppingItem = {
      id: Math.random().toString(36).substr(2, 9),
      text: `${ingredient.amount} ${ingredient.unit} ${ingredient.item}`,
      completed: false
    };
    setShoppingList([...shoppingList, newItem]);
  };

  const startTimer = (minutes: number) => {
    setActiveTimer({ minutes, seconds: 0, isActive: true });
  };

  return (
    <div className="min-h-screen max-w-md mx-auto bg-brand-cream shadow-2xl relative overflow-hidden flex flex-col">
      {/* Header */}
      <header className="p-6 flex items-center justify-between border-b border-brand-olive/10 bg-white/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="flex items-center gap-2" onClick={() => setView('home')}>
          <div className="w-10 h-10 bg-brand-olive rounded-full flex items-center justify-center text-white cursor-pointer">
            <ChefHat size={20} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight cursor-pointer">SoloChef</h1>
        </div>
        <button 
          onClick={() => setView('shopping')}
          className="relative p-2 text-brand-olive hover:bg-brand-olive/5 rounded-full transition-colors"
        >
          <ShoppingCart size={24} />
          {shoppingList.length > 0 && (
            <span className="absolute top-0 right-0 w-5 h-5 bg-brand-olive text-white text-[10px] flex items-center justify-center rounded-full border-2 border-brand-cream">
              {shoppingList.length}
            </span>
          )}
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 pb-24">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="space-y-2">
                <h2 className="text-4xl font-light leading-tight">What's for dinner <br /><span className="italic">tonight?</span></h2>
                <p className="text-brand-ink/60">Tell me what you have or what you're craving, and I'll help you cook a perfect solo meal.</p>
              </div>

              <form onSubmit={handleSearch} className="relative">
                <input 
                  type="text" 
                  placeholder="e.g., Quick pasta with what's in my fridge"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-brand-olive/20 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-brand-olive/50 transition-all shadow-sm"
                />
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-olive/40" size={20} />
                <button 
                  type="submit"
                  disabled={isLoading}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-brand-olive text-white p-2 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {isLoading ? <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}><Sparkles size={20} /></motion.div> : <ChevronRight size={20} />}
                </button>
              </form>

              <div className="grid grid-cols-2 gap-4">
                {[
                  { title: 'Quick Pasta', icon: <Utensils size={18} />, query: 'Simple 15-min pasta for one' },
                  { title: 'Healthy Bowl', icon: <Sparkles size={18} />, query: 'Nutritious grain bowl for one' },
                  { title: 'Leftover Magic', icon: <ChefHat size={18} />, query: 'Creative meal using leftovers' },
                  { title: 'Comfort Food', icon: <Timer size={18} />, query: 'Cozy comfort meal for one' },
                ].map((item, i) => (
                  <button 
                    key={i}
                    onClick={() => { setSearchQuery(item.query); }}
                    className="p-4 bg-white border border-brand-olive/10 rounded-2xl text-left space-y-2 hover:border-brand-olive/30 transition-all group"
                  >
                    <div className="text-brand-olive opacity-60 group-hover:opacity-100 transition-opacity">{item.icon}</div>
                    <div className="font-medium">{item.title}</div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {view === 'recipe' && currentRecipe && (
            <motion.div
              key="recipe"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <button 
                onClick={() => setView('home')}
                className="flex items-center gap-2 text-brand-olive/60 hover:text-brand-olive transition-colors"
              >
                <ArrowLeft size={18} />
                <span className="text-sm font-medium uppercase tracking-wider">Back to Search</span>
              </button>

              <div className="space-y-4">
                <h2 className="text-4xl font-bold leading-tight">{currentRecipe.title}</h2>
                <div className="flex gap-4 text-sm text-brand-ink/60 italic">
                  <div className="flex items-center gap-1"><Clock size={14} /> {currentRecipe.cookTime}</div>
                  <div className="flex items-center gap-1"><Utensils size={14} /> {currentRecipe.servings} serving</div>
                </div>
                <p className="text-brand-ink/80 leading-relaxed">{currentRecipe.description}</p>
              </div>

              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-semibold">Ingredients</h3>
                  <span className="text-xs text-brand-olive/60 uppercase tracking-widest">Tap to add to list</span>
                </div>
                <div className="space-y-2">
                  {currentRecipe.ingredients.map((ing, i) => (
                    <button 
                      key={i}
                      onClick={() => addToShoppingList(ing)}
                      className="w-full flex items-center justify-between p-3 bg-white/50 rounded-xl border border-brand-olive/5 hover:bg-white hover:border-brand-olive/20 transition-all text-left"
                    >
                      <span className="font-medium">{ing.item}</span>
                      <span className="text-brand-olive/60 text-sm">{ing.amount} {ing.unit}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                <h3 className="text-2xl font-semibold">Instructions</h3>
                <div className="space-y-6">
                  {currentRecipe.instructions.map((inst, i) => (
                    <div 
                      key={i}
                      className={cn(
                        "relative pl-10 transition-all duration-300",
                        inst.isCompleted ? "opacity-40" : "opacity-100"
                      )}
                    >
                      <button 
                        onClick={() => toggleInstruction(inst.step)}
                        className="absolute left-0 top-0 text-brand-olive"
                      >
                        {inst.isCompleted ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                      </button>
                      <div className="space-y-2">
                        <p className={cn("leading-relaxed", inst.isCompleted && "line-through")}>
                          {inst.text}
                        </p>
                        {inst.timerMinutes && !inst.isCompleted && (
                          <button 
                            onClick={() => startTimer(inst.timerMinutes!)}
                            className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-olive bg-brand-olive/5 px-3 py-1.5 rounded-full hover:bg-brand-olive/10 transition-colors"
                          >
                            <Timer size={14} /> Start {inst.timerMinutes}m Timer
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {currentRecipe.tips.length > 0 && (
                <div className="p-6 bg-brand-olive/5 rounded-3xl space-y-4 border border-brand-olive/10">
                  <h3 className="text-xl font-serif italic">Solo Cooking Tips</h3>
                  <ul className="space-y-3">
                    {currentRecipe.tips.map((tip, i) => (
                      <li key={i} className="flex gap-3 text-sm leading-relaxed">
                        <span className="text-brand-olive font-bold">•</span>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          )}

          {view === 'shopping' && (
            <motion.div
              key="shopping"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-8"
            >
              <div className="flex items-center justify-between">
                <button 
                  onClick={() => setView('home')}
                  className="flex items-center gap-2 text-brand-olive/60 hover:text-brand-olive transition-colors"
                >
                  <ArrowLeft size={18} />
                  <span className="text-sm font-medium uppercase tracking-wider">Back</span>
                </button>
                <button 
                  onClick={() => setShoppingList([])}
                  className="text-xs font-bold uppercase tracking-widest text-red-500/60 hover:text-red-500 transition-colors"
                >
                  Clear All
                </button>
              </div>

              <div className="space-y-2">
                <h2 className="text-4xl font-bold">Shopping List</h2>
                <p className="text-brand-ink/60">Ingredients needed for your solo meals.</p>
              </div>

              {shoppingList.length === 0 ? (
                <div className="py-20 text-center space-y-4">
                  <div className="w-16 h-16 bg-brand-olive/5 rounded-full flex items-center justify-center mx-auto text-brand-olive/20">
                    <ShoppingCart size={32} />
                  </div>
                  <p className="text-brand-ink/40">Your list is empty. Add ingredients from any recipe!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {shoppingList.map((item) => (
                    <div 
                      key={item.id}
                      className="flex items-center justify-between p-4 bg-white rounded-2xl border border-brand-olive/5 group"
                    >
                      <button 
                        onClick={() => setShoppingList(shoppingList.map(i => i.id === item.id ? { ...i, completed: !i.completed } : i))}
                        className="flex items-center gap-3 flex-1 text-left"
                      >
                        <div className="text-brand-olive">
                          {item.completed ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                        </div>
                        <span className={cn("font-medium", item.completed && "line-through opacity-40")}>{item.text}</span>
                      </button>
                      <button 
                        onClick={() => setShoppingList(shoppingList.filter(i => i.id !== item.id))}
                        className="text-red-500/0 group-hover:text-red-500/40 hover:!text-red-500 transition-all p-1"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Floating Timer */}
      <AnimatePresence>
        {activeTimer && (
          <motion.div 
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-3rem)] max-w-sm bg-brand-ink text-white p-4 rounded-3xl shadow-2xl flex items-center justify-between z-50"
          >
            <div className="flex items-center gap-3">
              <div className={cn("p-2 rounded-full", activeTimer.isActive ? "bg-brand-olive animate-pulse" : "bg-white/10")}>
                <Timer size={20} />
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-widest opacity-60 font-bold">Step Timer</div>
                <div className="text-xl font-mono leading-none">
                  {String(activeTimer.minutes).padStart(2, '0')}:{String(activeTimer.seconds).padStart(2, '0')}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setActiveTimer({ ...activeTimer, isActive: !activeTimer.isActive })}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold uppercase transition-colors"
              >
                {activeTimer.isActive ? 'Pause' : 'Resume'}
              </button>
              <button 
                onClick={() => setActiveTimer(null)}
                className="p-2 hover:bg-white/10 rounded-xl transition-colors"
              >
                <X size={20} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Nav (Mobile Style) */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/80 backdrop-blur-md border-t border-brand-olive/10 flex items-center justify-around p-4 z-40">
        <button 
          onClick={() => setView('home')}
          className={cn("p-2 rounded-2xl transition-all", view === 'home' ? "bg-brand-olive text-white shadow-lg shadow-brand-olive/20" : "text-brand-olive/40")}
        >
          <Search size={24} />
        </button>
        <button 
          onClick={() => setView('recipe')}
          disabled={!currentRecipe}
          className={cn("p-2 rounded-2xl transition-all", view === 'recipe' ? "bg-brand-olive text-white shadow-lg shadow-brand-olive/20" : "text-brand-olive/40", !currentRecipe && "opacity-20")}
        >
          <ChefHat size={24} />
        </button>
        <button 
          onClick={() => setView('shopping')}
          className={cn("p-2 rounded-2xl transition-all", view === 'shopping' ? "bg-brand-olive text-white shadow-lg shadow-brand-olive/20" : "text-brand-olive/40")}
        >
          <ShoppingCart size={24} />
        </button>
      </nav>
    </div>
  );
}
