const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Настройки
app.use(express.json());
app.use(express.static('public'));

// Файл для хранения данных
const DATA_FILE = path.join(__dirname, 'data.json');

// Инициализация данных
function initData() {
    if (!fs.existsSync(DATA_FILE)) {
        const defaultData = {
            users: [
                { id: 1, name: "Учитель", role: "teacher", password: "1234" },
                { id: 2, name: "Ученик", role: "student", password: "1234" }
            ],
            homeworks: [],
            submissions: []
        };
        fs.writeFileSync(DATA_FILE, JSON.stringify(defaultData, null, 2));
    }
}

// Чтение данных
function readData() {
    const data = fs.readFileSync(DATA_FILE);
    return JSON.parse(data);
}

// Запись данных
function writeData(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// API: логин
app.post('/api/login', (req, res) => {
    const { name, password, role } = req.body;
    const data = readData();
    const user = data.users.find(u => u.name === name && u.password === password && u.role === role);
    
    if (user) {
        res.json({ success: true, user: { id: user.id, name: user.name, role: user.role } });
    } else {
        res.json({ success: false, error: "Неверные данные" });
    }
});

// API: получить все домашки
app.get('/api/homeworks', (req, res) => {
    const data = readData();
    res.json(data.homeworks);
});

// API: добавить домашку (только учитель)
app.post('/api/homeworks', (req, res) => {
    const { title, description, dueDate, author } = req.body;
    const data = readData();
    
    const newHomework = {
        id: Date.now(),
        title,
        description,
        dueDate,
        author,
        createdAt: new Date().toISOString()
    };
    
    data.homeworks.push(newHomework);
    writeData(data);
    res.json({ success: true, homework: newHomework });
});

// API: удалить домашку
app.delete('/api/homeworks/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const data = readData();
    data.homeworks = data.homeworks.filter(h => h.id !== id);
    writeData(data);
    res.json({ success: true });
});

// API: отметить выполнение
app.post('/api/submit', (req, res) => {
    const { homeworkId, studentName } = req.body;
    const data = readData();
    
    const existing = data.submissions.find(s => s.homeworkId === homeworkId && s.studentName === studentName);
    if (!existing) {
        data.submissions.push({ homeworkId, studentName, completedAt: new Date().toISOString() });
        writeData(data);
    }
    res.json({ success: true });
});

// API: получить выполненные
app.get('/api/submissions/:studentName', (req, res) => {
    const data = readData();
    const submissions = data.submissions.filter(s => s.studentName === req.params.studentName);
    res.json(submissions);
});

// Запуск сервера
initData();
app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});