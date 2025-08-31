import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

export interface Habit {
  id: string;
  name: string;
  description?: string;
  category: string;
  color: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  targetCount?: number;
  createdAt: string;
  streak: number;
}

export interface Progress {
  id: string;
  habitId: string;
  date: string;
  completed: boolean;
  notes?: string;
  timestamp: string;
}

interface HabitState {
  habits: Habit[];
  progress: Progress[];
  loading: boolean;
  error: string | null;
  filters: {
    category: string;
    sortBy: 'name' | 'created' | 'streak';
    sortOrder: 'asc' | 'desc';
  };
}

const initialState: HabitState = {
  habits: [],
  progress: [],
  loading: false,
  error: null,
  filters: {
    category: 'all',
    sortBy: 'created',
    sortOrder: 'desc',
  },
};

// API URL
const API_URL = 'http://localhost:3001/api';

// Async thunks
export const fetchHabits = createAsyncThunk('habits/fetchHabits', async () => {
  const response = await fetch(`${API_URL}/habits`);
  if (!response.ok) throw new Error('Failed to fetch habits');
  return response.json();
});

export const createHabit = createAsyncThunk(
  'habits/createHabit',
  async (habit: Omit<Habit, 'id' | 'createdAt' | 'streak'>) => {
    const response = await fetch(`${API_URL}/habits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(habit),
    });
    if (!response.ok) throw new Error('Failed to create habit');
    return response.json();
  }
);

export const updateHabit = createAsyncThunk(
  'habits/updateHabit',
  async ({ id, ...habit }: Partial<Habit> & { id: string }) => {
    const response = await fetch(`${API_URL}/habits/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(habit),
    });
    if (!response.ok) throw new Error('Failed to update habit');
    return response.json();
  }
);

export const deleteHabit = createAsyncThunk(
  'habits/deleteHabit',
  async (id: string) => {
    const response = await fetch(`${API_URL}/habits/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete habit');
    return id;
  }
);

export const fetchProgress = createAsyncThunk('habits/fetchProgress', async () => {
  const response = await fetch(`${API_URL}/progress`);
  if (!response.ok) throw new Error('Failed to fetch progress');
  return response.json();
});

export const saveProgress = createAsyncThunk(
  'habits/saveProgress',
  async (progress: Omit<Progress, 'id' | 'timestamp'>) => {
    const response = await fetch(`${API_URL}/progress`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(progress),
    });
    if (!response.ok) throw new Error('Failed to save progress');
    return progress;
  }
);

const habitSlice = createSlice({
  name: 'habits',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<Partial<HabitState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch habits
      .addCase(fetchHabits.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHabits.fulfilled, (state, action) => {
        state.loading = false;
        state.habits = action.payload;
      })
      .addCase(fetchHabits.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch habits';
      })
      // Create habit
      .addCase(createHabit.fulfilled, (state, action) => {
        state.habits.push(action.payload);
      })
      // Update habit
      .addCase(updateHabit.fulfilled, (state, action) => {
        const index = state.habits.findIndex(h => h.id === action.payload.id);
        if (index !== -1) {
          state.habits[index] = action.payload;
        }
      })
      // Delete habit
      .addCase(deleteHabit.fulfilled, (state, action) => {
        state.habits = state.habits.filter(h => h.id !== action.payload);
        state.progress = state.progress.filter(p => p.habitId !== action.payload);
      })
      // Fetch progress
      .addCase(fetchProgress.fulfilled, (state, action) => {
        state.progress = action.payload;
      })
      // Save progress
      .addCase(saveProgress.fulfilled, (state, action) => {
        const existingIndex = state.progress.findIndex(
          p => p.habitId === action.payload.habitId && p.date === action.payload.date
        );
        
        if (existingIndex !== -1) {
          state.progress[existingIndex] = {
            ...state.progress[existingIndex],
            ...action.payload,
          };
        } else {
          state.progress.push({
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            ...action.payload,
          });
        }
        
        // Update habit streak
        const habit = state.habits.find(h => h.id === action.payload.habitId);
        if (habit) {
          const habitProgress = state.progress
            .filter(p => p.habitId === action.payload.habitId)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          
          let streak = 0;
          for (const p of habitProgress) {
            if (p.completed) {
              streak++;
            } else {
              break;
            }
          }
          habit.streak = streak;
        }
      });
  },
});

export const { setFilters, clearError } = habitSlice.actions;
export default habitSlice.reducer;