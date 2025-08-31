import React, { useMemo } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Bar, Line, Pie } from 'react-chartjs-2';
import { format, subDays, eachDayOfInterval } from 'date-fns';
import { useAppSelector } from '../../hooks/useAppSelector';
import { useAppDispatch } from '../../hooks/useAppDispatch';
import { TrendingUp, Target, Calendar, Award } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend, ArcElement);

export const AnalyticsView: React.FC = () => {
  const { habits, progress } = useAppSelector(state => state.habits);

  const analyticsData = useMemo(() => {
    const today = new Date();
    const last30Days = eachDayOfInterval({
      start: subDays(today, 29),
      end: today,
    });

    // Daily completion rate over last 30 days
    const dailyCompletion = last30Days.map(date => {
      const dateStr = format(date, 'yyyy-MM-dd');
      const totalHabits = habits.length;
      const completedHabits = progress.filter(p => p.date === dateStr && p.completed).length;
      return {
        date: dateStr,
        rate: totalHabits > 0 ? (completedHabits / totalHabits) * 100 : 0,
      };
    });

    // Category breakdown
    const categoryStats = habits.reduce((acc, habit) => {
      const habitProgress = progress.filter(p => p.habitId === habit.id);
      const completions = habitProgress.filter(p => p.completed).length;
      const totalDays = habitProgress.length;
      
      if (!acc[habit.category]) {
        acc[habit.category] = { completions: 0, totalDays: 0, habits: 0 };
      }
      
      acc[habit.category].completions += completions;
      acc[habit.category].totalDays += totalDays;
      acc[habit.category].habits += 1;
      
      return acc;
    }, {} as Record<string, { completions: number; totalDays: number; habits: number }>);

    // Individual habit performance
    const habitPerformance = habits.map(habit => {
      const habitProgress = progress.filter(p => p.habitId === habit.id);
      const completions = habitProgress.filter(p => p.completed).length;
      const totalDays = habitProgress.length;
      const completionRate = totalDays > 0 ? (completions / totalDays) * 100 : 0;
      
      return {
        ...habit,
        completions,
        totalDays,
        completionRate,
      };
    });

    return {
      dailyCompletion,
      categoryStats,
      habitPerformance,
    };
  }, [habits, progress]);

  const totalCompletions = progress.filter(p => p.completed).length;
  const averageStreak = habits.length > 0 
    ? habits.reduce((sum, habit) => sum + habit.streak, 0) / habits.length 
    : 0;

  // Charts data
  const dailyChartData = {
    labels: analyticsData.dailyCompletion.slice(-14).map(d => format(new Date(d.date), 'MMM d')),
    datasets: [
      {
        label: 'Completion Rate (%)',
        data: analyticsData.dailyCompletion.slice(-14).map(d => d.rate),
        borderColor: '#3B82F6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const categoryChartData = {
    labels: Object.keys(analyticsData.categoryStats),
    datasets: [
      {
        data: Object.values(analyticsData.categoryStats).map(stat => stat.completions),
        backgroundColor: [
          '#3B82F6', '#10B981', '#8B5CF6', '#F59E0B',
          '#EF4444', '#06B6D4', '#84CC16', '#F97316',
        ],
      },
    ],
  };

  const habitComparisonData = {
    labels: analyticsData.habitPerformance.slice(0, 5).map(h => h.name),
    datasets: [
      {
        label: 'Completion Rate (%)',
        data: analyticsData.habitPerformance.slice(0, 5).map(h => h.completionRate),
        backgroundColor: analyticsData.habitPerformance.slice(0, 5).map(h => h.color),
      },
    ],
  };

  if (habits.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Analytics</h2>
          <p className="text-gray-500">Create and track habits to see your analytics.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h2 className="text-3xl font-bold text-gray-900 mb-8">Analytics Dashboard</h2>

      {/* Summary Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-2 mb-2">
            <Target className="w-5 h-5 text-blue-600" />
            <span className="text-sm font-medium text-gray-600">Total Habits</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{habits.length}</div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-2 mb-2">
            <TrendingUp className="w-5 h-5 text-green-600" />
            <span className="text-sm font-medium text-gray-600">Total Completions</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{totalCompletions}</div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-2 mb-2">
            <Award className="w-5 h-5 text-orange-600" />
            <span className="text-sm font-medium text-gray-600">Avg. Streak</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{averageStreak.toFixed(1)}</div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-2 mb-2">
            <Calendar className="w-5 h-5 text-purple-600" />
            <span className="text-sm font-medium text-gray-600">Best Streak</span>
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {Math.max(...habits.map(h => h.streak), 0)}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-8 lg:grid-cols-2 mb-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Completion Rate (Last 14 Days)</h3>
          <Line 
            data={dailyChartData} 
            options={{
              responsive: true,
              scales: {
                y: {
                  beginAtZero: true,
                  max: 100,
                  ticks: {
                    callback: (value) => `${value}%`,
                  },
                },
              },
            }} 
          />
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Category Distribution</h3>
          <Pie 
            data={categoryChartData}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  position: 'bottom' as const,
                },
              },
            }}
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Habit Performance Comparison</h3>
        <Bar 
          data={habitComparisonData}
          options={{
            responsive: true,
            scales: {
              y: {
                beginAtZero: true,
                max: 100,
                ticks: {
                  callback: (value) => `${value}%`,
                },
              },
            },
          }}
        />
      </div>

      {/* Habit Performance Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Individual Habit Performance</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left p-4 font-medium text-gray-600">Habit</th>
                <th className="text-left p-4 font-medium text-gray-600">Category</th>
                <th className="text-left p-4 font-medium text-gray-600">Completions</th>
                <th className="text-left p-4 font-medium text-gray-600">Total Days</th>
                <th className="text-left p-4 font-medium text-gray-600">Success Rate</th>
                <th className="text-left p-4 font-medium text-gray-600">Current Streak</th>
              </tr>
            </thead>
            <tbody>
              {analyticsData.habitPerformance.map(habit => (
                <tr key={habit.id} className="border-t border-gray-200">
                  <td className="p-4">
                    <div className="flex items-center space-x-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: habit.color }}
                      />
                      <span className="font-medium text-gray-900">{habit.name}</span>
                    </div>
                  </td>
                  <td className="p-4 text-gray-600">{habit.category}</td>
                  <td className="p-4 text-gray-900">{habit.completions}</td>
                  <td className="p-4 text-gray-900">{habit.totalDays}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-sm font-medium ${
                      habit.completionRate >= 80
                        ? 'bg-green-100 text-green-800'
                        : habit.completionRate >= 60
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {habit.completionRate.toFixed(1)}%
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center space-x-1">
                      {habit.streak > 0 && <span className="text-orange-600">🔥</span>}
                      <span className="font-medium text-gray-900">{habit.streak}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};