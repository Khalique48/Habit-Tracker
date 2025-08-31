import React, { useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { store } from './store/store';
import { useAppDispatch } from './hooks/useAppDispatch';
import { fetchHabits, fetchProgress } from './store/habitSlice';
import { Header } from './components/Layout/Header';
import { HabitList } from './components/Habits/HabitList';
import { CalendarView } from './components/Calendar/CalendarView';
import { AnalyticsView } from './components/Analytics/AnalyticsView';

const AppContent: React.FC = () => {
  const dispatch = useAppDispatch();
  const [currentView, setCurrentView] = useState<'habits' | 'calendar' | 'analytics'>('habits');

  useEffect(() => {
    dispatch(fetchHabits());
    dispatch(fetchProgress());
  }, [dispatch]);

  const renderCurrentView = () => {
    switch (currentView) {
      case 'calendar':
        return <CalendarView />;
      case 'analytics':
        return <AnalyticsView />;
      default:
        return <HabitList />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header currentView={currentView} onViewChange={setCurrentView} />
      <main>
        {renderCurrentView()}
      </main>
    </div>
  );
};

function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}

export default App;