import React, { useState, useMemo } from 'react';
import { Plus, Filter, SortDesc } from 'lucide-react';
import { useAppSelector } from '../../hooks/useAppSelector';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { setFilters, type Habit } from '../../store/habitSlice';
import { HabitCard } from './HabitCard';
import { HabitForm } from './HabitForm';

const CATEGORIES = [
  'all',
  'Health & Fitness',
  'Productivity',
  'Learning',
  'Creativity',
  'Social',
  'Mindfulness',
  'Other'
];

export const HabitList: React.FC = () => {
  const dispatch = useAppDispatch();
  const { habits, filters } = useAppSelector(state => state.habits);
  const [showForm, setShowForm] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | undefined>();

  const filteredAndSortedHabits = useMemo(() => {
    let filtered = habits;

    // Filter by category
    if (filters.category !== 'all') {
      filtered = filtered.filter(habit => habit.category === filters.category);
    }

    // Sort habits
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (filters.sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'created':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case 'streak':
          comparison = a.streak - b.streak;
          break;
      }

      return filters.sortOrder === 'desc' ? -comparison : comparison;
    });

    return filtered;
  }, [habits, filters]);

  const handleEditHabit = (habit: Habit) => {
    setEditingHabit(habit);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingHabit(undefined);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Your Habits</h2>
          <p className="text-gray-600 mt-1">
            {habits.length} habit{habits.length !== 1 ? 's' : ''} tracked
          </p>
        </div>
        
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 shadow-md"
        >
          <Plus className="w-5 h-5" />
          <span>Add Habit</span>
        </button>
      </div>

      {/* Filters and Sorting */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={filters.category}
              onChange={(e) => dispatch(setFilters({ category: e.target.value }))}
              className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {CATEGORIES.map(category => (
                <option key={category} value={category}>
                  {category === 'all' ? 'All Categories' : category}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <SortDesc className="w-4 h-4 text-gray-400" />
            <select
              value={filters.sortBy}
              onChange={(e) => dispatch(setFilters({ sortBy: e.target.value as any }))}
              className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="created">Date Created</option>
              <option value="name">Name</option>
              <option value="streak">Streak</option>
            </select>
          </div>

          <button
            onClick={() => dispatch(setFilters({ 
              sortOrder: filters.sortOrder === 'asc' ? 'desc' : 'asc' 
            }))}
            className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition-colors"
          >
            {filters.sortOrder === 'asc' ? '↑ Ascending' : '↓ Descending'}
          </button>
        </div>
      </div>

      {/* Habits Grid */}
      {filteredAndSortedHabits.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredAndSortedHabits.map(habit => (
            <HabitCard
              key={habit.id}
              habit={habit}
              onEdit={() => handleEditHabit(habit)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="max-w-md mx-auto">
            <div className="mb-4">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
                <Plus className="w-8 h-8 text-gray-400" />
              </div>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {filters.category === 'all' ? 'No habits yet' : 'No habits in this category'}
            </h3>
            <p className="text-gray-500 mb-6">
              {filters.category === 'all' 
                ? 'Create your first habit to start tracking your progress'
                : `No habits found in ${filters.category}. Try a different category or create a new habit.`
              }
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center space-x-2"
            >
              <Plus className="w-5 h-5" />
              <span>Create Your First Habit</span>
            </button>
          </div>
        </div>
      )}

      <HabitForm
        isOpen={showForm}
        onClose={handleCloseForm}
        habit={editingHabit}
      />
    </div>
  );
};