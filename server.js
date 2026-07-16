const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Разрешаем запросы с любых адресов в локальной сети
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Раздаем файл crm.html по корневому адресу http://ваш-ip:3000
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'crm.html'));
});

// Папка, в которой будут храниться файлы нашей "базы данных"
const DATA_DIR = path.join(__dirname, 'db');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR);
}

// Эндпоинт получения данных (Исправлен под логику фронтенда)
app.get('/api/storage/:key', (req, res) => {
  const key = req.params.key;
  const filePath = path.join(DATA_DIR, `${key}.json`);

  if (fs.existsSync(filePath)) {
    try {
      const data = fs.readFileSync(filePath, 'utf8');
      return res.json(JSON.parse(data));
    } catch (e) {
      return res.status(500).json({ error: "Ошибка чтения файла базы данных" });
    }
  }
  // Если файла нет, возвращаем пустой объект, как ожидает crmStorage
  res.json({});
});

// Эндпоинт сохранения данных (Исправлен под логику фронтенда)
app.post('/api/storage/:key', (req, res) => {
  const key = req.params.key;
  const data = req.body; // Принимаем объект целиком без обращения к .value
  const filePath = path.join(DATA_DIR, `${key}.json`);

  try {
    // Сохраняем переданный объект в чистом виде
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: "Не удалось записать данные на диск" });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`=== CRM СЕРВЕР ЗАПУЩЕН ===`);
  console.log(`Для работы на этом ПК откройте: http://localhost:${PORT}`);
  console.log(`Для подключения коллег используйте ваш локальный IP адрес (например: http://192.168.1.119:${PORT})`);
});