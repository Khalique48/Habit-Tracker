# Habit Tracker Application

A comprehensive habit tracking application built with React.js, Redux Toolkit, and Node.js. This application allows users to create, manage, and track their daily habits with beautiful data visualizations and analytics.

## 🚀 Features

### Core Features
- **Habit Management**: Create, edit, and delete habits with categories and colors
- **Daily Progress Tracking**: Mark habits as completed for each day
- **Calendar View**: Visual calendar showing habit completion status
- **Analytics Dashboard**: Comprehensive charts and statistics
- **Responsive Design**: Works seamlessly on mobile, tablet, and desktop
- **Data Persistence**: Backend API with JSON file storage
- **Filtering & Sorting**: Advanced filtering by category and sorting options

### Advanced Features
- **Streak Tracking**: Automatic calculation of habit streaks
- **Data Visualization**: Interactive charts using Chart.js
- **Real-time Updates**: Live data updates across all views
- **Data Validation**: Server-side validation for habits and progress
- **Clean Architecture**: Well-organized, modular codebase

## 🛠 Technologies Used

### Frontend
- **React.js 18** with TypeScript
- **Redux Toolkit** for state management
- **Chart.js & React-Chart.js-2** for data visualization
- **Tailwind CSS** for responsive styling
- **Lucide React** for icons
- **date-fns** for date manipulation

### Backend
- **Node.js** with Express.js
- **JSON file storage** for data persistence
- **CORS, Helmet, Morgan** for security and logging
- **Data validation** middleware



## 📁 Project Structure

```
habit-tracker-app/
├── src/
│   ├── components/
│   │   ├── Layout/
│   │   │   └── Header.tsx
│   │   ├── Habits/
│   │   │   ├── HabitList.tsx
│   │   │   ├── HabitCard.tsx
│   │   │   └── HabitForm.tsx
│   │   ├── Calendar/
│   │   │   └── CalendarView.tsx
│   │   └── Analytics/
│   │       └── AnalyticsView.tsx
│   ├── store/
│   │   ├── store.ts
│   │   └── habitSlice.ts
│   ├── hooks/
│   │   ├── useAppDispatch.ts
│   │   └── useAppSelector.ts
│   ├── App.tsx
│   └── main.tsx
├── server/
│   ├── index.js
│   └── data/
│       └── habits.json
└── package.json
```

## 🗄 Database Schema

The application uses JSON file storage with the following structure:

### Habits
```typescript
interface Habit {
  id: string;           // Unique identifier
  name: string;         // Habit name (required, non-empty)
  description?: string; // Optional description
  category: string;     // Category (required)
  color: string;        // Display color
  frequency: 'daily' | 'weekly' | 'monthly';
  targetCount?: number; // Optional target
  createdAt: string;    // ISO timestamp
  streak: number;       // Current streak count
}
```

### Progress
```typescript
interface Progress {
  id: string;        // Unique identifier
  habitId: string;   // Reference to habit
  date: string;      // Date in YYYY-MM-DD format
  completed: boolean; // Completion status
  notes?: string;    // Optional notes
  timestamp: string; // ISO timestamp
}
```

### Data Validation Rules
- Habit names cannot be empty
- Categories are required
- Progress cannot be marked for future dates
- All API endpoints validate input data
- Duplicate progress entries are updated, not duplicated



### Alternative Setup

To run frontend and backend separately:

```bash
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm run client
```

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## 🎯 Usage Guide

### Creating Habits
1. Click "Add Habit" button
2. Fill in habit details (name, category, color, etc.)
3. Click "Create Habit"

### Tracking Progress
1. In the Habits view, click the circle/checkmark button to mark habits as complete
2. Use the Calendar view to see and modify historical progress
3. View the Analytics dashboard for comprehensive statistics

### Viewing Analytics
- **Daily Completion Rate**: Line chart showing completion trends
- **Category Distribution**: Pie chart of habit categories
- **Habit Performance**: Bar chart comparing individual habits
- **Performance Table**: Detailed statistics for each habit

## 🔧 API Endpoints

### Habits
- `GET /api/habits` - Fetch all habits
- `POST /api/habits` - Create a new habit
- `PUT /api/habits/:id` - Update a habit
- `DELETE /api/habits/:id` - Delete a habit

### Progress
- `GET /api/progress` - Fetch all progress records
- `POST /api/progress` - Save progress (create or update)

## 🎨 Design System

### Colors
- **Primary**: #3B82F6 (Blue)
- **Success**: #10B981 (Emerald)
- **Warning**: #F59E0B (Amber)
- **Error**: #EF4444 (Red)
- **Neutral**: Various gray shades


## 🔮 Future Enhancements

- User authentication and multi-user support
- Push notifications and reminders
- Data export/import functionality
- Habit templates and suggestions
- Social features and habit sharing
- Mobile app development
- Cloud deployment and database integration

## 📝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

