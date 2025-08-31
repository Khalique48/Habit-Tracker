import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, CheckCircle2, Circle } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isFuture } from 'date-fns';
import { useAppSelector } from '../../hooks/useAppSelector';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { saveProgress } from '../../store/habitSlice';

export const CalendarView: React.FC = () => {
  const dispatch = useAppDispatch();
  const { habits, progress } = useAppSelector(state => state.habits);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedHabit, setSelectedHabit] = useState<string>(habits[0]?.id || '');

  const selectedHabitData = habits.find(h => h.id === selectedHabit);
  
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const progressMap = useMemo(() => {
    const map = new Map();
    progress.forEach(p => {
      if (p.habitId === selectedHabit) {
        map.set(p.date, p);
      }
    });
    return map;
  }, [progress, selectedHabit]);

  const previousMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1));
  };

  const toggleDayProgress = async (date: Date) => {
    if (!selectedHabitData || isFuture(date)) return;
    
    const dateStr = format(date, 'yyyy-MM-dd');
    const existingProgress = progressMap.get(dateStr);
    const newCompleted = !existingProgress?.completed;

    try {
      await dispatch(saveProgress({
        habitId: selectedHabit,
        date: dateStr,
        completed: newCompleted,
        notes: existingProgress?.notes || '',
      })).unwrap();
    } catch (error) {
      console.error('Failed to save progress:', error);
    }
  };

  if (habits.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Calendar View</h2>
          <p className="text-gray-500">Create some habits first to view them on the calendar.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">Calendar View</h2>
            <div className="flex items-center space-x-4">
              <select
                value={selectedHabit}
                onChange={(e) => setSelectedHabit(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {habits.map(habit => (
                  <option key={habit.id} value={habit.id}>{habit.name}</option>
                ))}
              </select>
            </div>
          </div>

          {selectedHabitData && (
            <div className="flex items-center space-x-2 mb-4">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: selectedHabitData.color }}
              />
              <span className="font-medium text-gray-900">{selectedHabitData.name}</span>
              <span className="text-gray-500">•</span>
              <span className="text-sm text-gray-600">{selectedHabitData.category}</span>
            </div>
          )}

          <div className="flex items-center justify-between">
            <button
              onClick={previousMonth}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            
            <h3 className="text-lg font-semibold text-gray-900">
              {format(currentDate, 'MMMM yyyy')}
            </h3>
            
            <button
              onClick={nextMonth}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Calendar Header */}
          <div className="grid grid-cols-7 gap-1 mb-4">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 gap-1">
            {daysInMonth.map(date => {
              const dateStr = format(date, 'yyyy-MM-dd');
              const dayProgress = progressMap.get(dateStr);
              const isCompleted = dayProgress?.completed || false;
              const isCurrentMonth = isSameMonth(date, currentDate);
              const isTodayDate = isToday(date);
              const isFutureDate = isFuture(date);

              return (
                <button
                  key={dateStr}
                  onClick={() => toggleDayProgress(date)}
                  disabled={isFutureDate}
                  className={`
                    aspect-square p-2 rounded-lg transition-colors relative flex items-center justify-center
                    ${!isCurrentMonth ? 'text-gray-300' : ''}
                    ${isTodayDate ? 'bg-blue-100 text-blue-900 font-semibold' : ''}
                    ${isCompleted && isCurrentMonth ? 'bg-green-100 text-green-900' : ''}
                    ${!isFutureDate && isCurrentMonth ? 'hover:bg-gray-100' : ''}
                    ${isFutureDate ? 'cursor-not-allowed opacity-50' : ''}
                  `}
                >
                  <span className="text-sm">{format(date, 'd')}</span>
                  
                  {isCurrentMonth && !isFutureDate && (
                    <div className="absolute bottom-1 right-1">
                      {isCompleted ? (
                        <CheckCircle2 className="w-3 h-3 text-green-600" />
                      ) : (
                        <Circle className="w-3 h-3 text-gray-400" />
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};