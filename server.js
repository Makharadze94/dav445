import { randomUUID } from 'node:crypto';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const port = 3000;
const publicDirectory = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public');

const tasks = [
  { id: '1', title: 'პირველი მისია', category: 'სწავლა', points: 10, completed: false },
  { id: '2', title: 'მეორე მისია', category: 'პირადი', points: 20, completed: true },
];

const isNonEmptyText = (value) => typeof value === 'string' && value.trim().length > 0;
const isValidPoints = (value) => Number.isInteger(value) && value >= 1 && value <= 100;
const getRequestBody = (body) =>
  body && typeof body === 'object' && !Array.isArray(body) ? body : {};

app.use(express.json());
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

app.get('/', (req, res) => {
  res.json({ message: 'მისიების API მუშაობს' });
});

app.get('/api/tasks', (req, res) => {
  const { completed, category } = req.query;

  if (completed !== undefined && completed !== 'true' && completed !== 'false') {
    return res.status(400).json({ error: 'completed უნდა იყოს true ან false' });
  }

  let filteredTasks = tasks;

  if (completed !== undefined) {
    const isCompleted = completed === 'true';
    filteredTasks = filteredTasks.filter((task) => task.completed === isCompleted);
  }

  if (category !== undefined) {
    filteredTasks = filteredTasks.filter((task) => task.category === category);
  }

  res.status(200).json(filteredTasks);
});

app.get('/api/tasks/:id', (req, res) => {
  const task = tasks.find((item) => item.id === req.params.id);

  if (!task) {
    return res.status(404).json({ error: 'მისია ვერ მოიძებნა' });
  }

  res.status(200).json(task);
});

app.post('/api/tasks', (req, res) => {
  const { title, category, points } = getRequestBody(req.body);

  if (!isNonEmptyText(title) || !isNonEmptyText(category) || !isValidPoints(points)) {
    return res.status(400).json({
      error: 'title და category უნდა იყოს არაცარიელი ტექსტი, points კი მთელი რიცხვი 1-დან 100-მდე',
    });
  }

  const task = {
    id: randomUUID(),
    title,
    category,
    points,
    completed: false,
  };

  tasks.push(task);
  res.status(201).json(task);
});

app.put('/api/tasks/:id', (req, res) => {
  const task = tasks.find((item) => item.id === req.params.id);

  if (!task) {
    return res.status(404).json({ error: 'მისია ვერ მოიძებნა' });
  }

  const { title, category, points, completed } = getRequestBody(req.body);

  if (
    !isNonEmptyText(title) ||
    !isNonEmptyText(category) ||
    !isValidPoints(points) ||
    typeof completed !== 'boolean'
  ) {
    return res.status(400).json({
      error: 'საჭიროა არაცარიელი title და category, points მთელი რიცხვი 1-დან 100-მდე და completed boolean მნიშვნელობა',
    });
  }

  Object.assign(task, { title, category, points, completed });
  res.status(200).json(task);
});

app.delete('/api/tasks/:id', (req, res) => {
  const taskIndex = tasks.findIndex((item) => item.id === req.params.id);

  if (taskIndex === -1) {
    return res.status(404).json({ error: 'მისია ვერ მოიძებნა' });
  }

  tasks.splice(taskIndex, 1);
  res.status(204).end();
});

app.get('/api/stats', (req, res) => {
  const completedTasks = tasks.filter((task) => task.completed);

  res.json({
    totalTasks: tasks.length,
    completedTasks: completedTasks.length,
    availablePoints: tasks.reduce((total, task) => total + task.points, 0),
    earnedPoints: completedTasks.reduce((total, task) => total + task.points, 0),
  });
});

app.get('/app', (req, res) => {
  res.sendFile(path.join(publicDirectory, 'index.html'));
});

app.use('/app', express.static(publicDirectory));

app.listen(port, () => {
  console.log(`მისიების API მუშაობს: http://localhost:${port}`);
  console.log(`მართვის გვერდი: http://localhost:${port}/app`);
});