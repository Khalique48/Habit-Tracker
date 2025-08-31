import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;
const DATA_FILE = join(__dirname, 'data', 'habits.json');

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());

// Ensure data directory exists
const dataDir = join(__dirname, 'data');
try {
  await fs.mkdir(dataDir, { recursive: true });
} catch (error) {
  // Directory already exists
}

// Helper functions
const readData = async () => {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return { habits: [], progress: [] };
  }
};

const writeData = async (data) => {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
};

const validateHabit = (habit) => {
  const errors = [];
  
  if (!habit.name || habit.name.trim() === '') {
    errors.push('Habit name cannot be empty');
  }
  
  if (!habit.category || habit.category.trim() === '') {
    errors.push('Category is required');
  }
  
  return errors;
};

const validateProgress = (progress) => {
  const errors = [];
  const today = new Date();
  const progressDate = new Date(progress.date);
  
  if (progressDate > today) {
    errors.push('Progress cannot be marked for future dates');
  }
  
  if (!progress.habitId) {
    errors.push('Habit ID is required');
  }
  
  return errors;
};

// Routes
app.get('/api/habits', async (req, res) => {
  try {
    const data = await readData();
    res.json(data.habits);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch habits' });
  }
});

app.post('/api/habits', async (req, res) => {
  try {
    const habit = req.body;
    const errors = validateHabit(habit);
    
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }
    
    const data = await readData();
    const newHabit = {
      id: Date.now().toString(),
      ...habit,
      createdAt: new Date().toISOString(),
      streak: 0
    };
    
    data.habits.push(newHabit);
    await writeData(data);
    
    res.status(201).json(newHabit);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create habit' });
  }
});

app.put('/api/habits/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updatedHabit = req.body;
    const errors = validateHabit(updatedHabit);
    
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }
    
    const data = await readData();
    const habitIndex = data.habits.findIndex(h => h.id === id);
    
    if (habitIndex === -1) {
      return res.status(404).json({ error: 'Habit not found' });
    }
    
    data.habits[habitIndex] = { ...data.habits[habitIndex], ...updatedHabit };
    await writeData(data);
    
    res.json(data.habits[habitIndex]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update habit' });
  }
});

app.delete('/api/habits/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const data = await readData();
    
    data.habits = data.habits.filter(h => h.id !== id);
    data.progress = data.progress.filter(p => p.habitId !== id);
    
    await writeData(data);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete habit' });
  }
});

app.get('/api/progress', async (req, res) => {
  try {
    const data = await readData();
    res.json(data.progress);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch progress' });
  }
});

app.post('/api/progress', async (req, res) => {
  try {
    const progress = req.body;
    const errors = validateProgress(progress);
    
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }
    
    const data = await readData();
    
    // Check if progress already exists for this habit and date
    const existingProgress = data.progress.find(
      p => p.habitId === progress.habitId && p.date === progress.date
    );
    
    if (existingProgress) {
      existingProgress.completed = progress.completed;
      existingProgress.notes = progress.notes || '';
    } else {
      const newProgress = {
        id: Date.now().toString(),
        ...progress,
        timestamp: new Date().toISOString()
      };
      data.progress.push(newProgress);
    }
    
    // Update habit streak
    const habit = data.habits.find(h => h.id === progress.habitId);
    if (habit) {
      const habitProgress = data.progress
        .filter(p => p.habitId === progress.habitId)
        .sort((a, b) => new Date(b.date) - new Date(a.date));
      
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
    
    await writeData(data);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save progress' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});