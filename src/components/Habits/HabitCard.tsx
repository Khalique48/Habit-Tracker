import React, { useState } from 'react';
import { CheckCircle2, Circle, Edit2, Trash2, Flame, Calendar } from 'lucide-react';
import { format, isToday } from 'date-fns';
import { useAppSelector } from '../../hooks/useAppSelector';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { saveProgress, deleteHabit, type Habit } from '../../store/habitSlice';

interface HabitCardProps {
  habit: Habit;
  onEdit: () => void;
}

export const HabitCard: React.FC<HabitCardProps> = ({ habit, onEdit }) => {
  const dispatch = useAppDispatch();
  const progress = useAppSelector(state => state.habits.progress);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  const today = format(new Date(), 'yyyy-MM-dd');
  const todayProgress = progress.find(p => p.habitId === habit.id && p.date === today);
  const isCompleted = todayProgress?.completed || false;

  const handleToggleComplete = async () => {
    try {
      await dispatch(saveProgress({
        habitId: habit.id,
        date: today,
        completed: !isCompleted,
        notes: todayProgress?.notes || '',
      })).unwrap();
    } catch (error) {
      console.error('Failed to save progress:', error);
    }
  };

  const handleDelete = async () => {
    try {
      await dispatch(deleteHabit(habit.id)).unwrap();
      setShowDeleteConfirm(false);
    } catch (error) {
      console.error('Failed to delete habit:', error);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: habit.color }}
            />
            <h3 className="font-semibold text-gray-900">{habit.name}</h3>
          </div>
          {habit.description && (
            <p className="text-sm text-gray-600 mb-2">{habit.description}</p>
          )}
          <span className="inline-block px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
            {habit.category}
          </span>
        </div>

        <div className="flex items-center space-x-1 ml-3">
          <button
            onClick={onEdit}
            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={handleToggleComplete}
          className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
            isCompleted
              ? 'bg-green-100 text-green-700 hover:bg-green-200'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {isCompleted ? (
            <CheckCircle2 className="w-4 h-4" />
          ) : (
            <Circle className="w-4 h-4" />
          )}
          <span className="text-sm font-medium">
            {isCompleted ? 'Completed' : 'Mark as done'}
          </span>
        </button>

        <div className="flex items-center space-x-3">
          {habit.streak > 0 && (
            <div className="flex items-center space-x-1 text-orange-600">
              <Flame className="w-4 h-4" />
              <span className="text-sm font-medium">{habit.streak}</span>
            </div>
          )}
          
          <div className="flex items-center space-x-1 text-gray-500">
            <Calendar className="w-4 h-4" />
            <span className="text-sm">
              {format(new Date(habit.createdAt), 'MMM d')}
            </span>
          </div>
        </div>
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Habit</h3>
            <p className="text-gray-600 mb-4">
              Are you sure you want to delete "{habit.name}"? This action cannot be undone.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};