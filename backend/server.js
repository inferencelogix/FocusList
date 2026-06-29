require('dotenv').config();
const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const cors = require('cors');
const cron = require('node-cron');
const nodemailer = require('nodemailer');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const settingsRoutes = require('./routes/settings');
const Task = require('./models/Task');
const User = require('./models/User');
const UserSettings = require('./models/UserSettings');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.CLIENT_URL, methods: ['GET', 'POST', 'PUT', 'DELETE'] } });

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

connectDB();

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/settings', settingsRoutes);

app.get('/', (req, res) => res.json({ name: 'FocusList API', version: '1.0.0', status: 'running' }));
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) return next(new Error('No token'));
  const jwt = require('jsonwebtoken');
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return next(new Error('Invalid token'));
    socket.userId = decoded.id;
    next();
  });
});

io.on('connection', (socket) => {
  socket.join(socket.userId);
  socket.on('task:create', (data) => io.to(socket.userId).emit('task:created', data));
  socket.on('task:update', (data) => io.to(socket.userId).emit('task:updated', data));
  socket.on('task:delete', (data) => io.to(socket.userId).emit('task:deleted', data));
});

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT),
  secure: false,
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
});

cron.schedule('* * * * *', async () => {
  try {
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    const tasks = await Task.find({
      reminderTime: time, reminderSent: false, completed: false
    });

    for (const task of tasks) {
      const matchDate = task.reminderDate || task.dueDate;
      if (matchDate && matchDate !== today) continue;
      const user = await User.findById(task.user);
      if (!user) continue;
      const settings = await UserSettings.findOne({ user: task.user });
      const sendEmail = !settings || settings.emailNotifications !== false;
      if (sendEmail) {
        try {
          await transporter.sendMail({
            from: `"FocusList" <${process.env.EMAIL_USER}>`,
            to: user.email,
            subject: 'Task Reminder',
            html: `<h2>Reminder</h2><p>Your task <strong>${task.text}</strong> is due now!</p>`
          });
        } catch {}
      }
      task.reminderSent = true;
      await task.save();
    }
  } catch {}
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
