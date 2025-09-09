// server.js (na raiz)
import express from 'express';
import { engine } from 'express-handlebars';
import Handlebars from 'handlebars';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import connectDB from './src/config/db.js';
import Question from './src/models/Question.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Helpers Handlebars
Handlebars.registerHelper('isEqual', function(a, b) {
  return a === b;
});

Handlebars.registerHelper('subtract', function(a, b) {
  return a - b;
});

Handlebars.registerHelper('add', function(a, b) {
  return a + b;
});

// Conectar ao MongoDB
connectDB();

// Configurar Handlebars
app.engine(
  'hbs',
  engine({
    extname: '.hbs',
    defaultLayout: 'main',
    layoutsDir: path.join(__dirname, 'src', 'views', 'layouts'),
    partialsDir: path.join(__dirname, 'src', 'views', 'partials'),
    handlebars: Handlebars,
  })
);

app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'src', 'views', 'pages'));

// Middleware para formulários
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Servir arquivos estáticos
app.use(express.static(path.join(__dirname, 'public', 'assets')));

// Rota: Nova Questão (formulário)
app.get('/admin/questions/new', (req, res) => {
  res.render('admin/new-question');
});

// Rota: Salvar Nova Questão
app.post('/admin/questions', async (req, res) => {
  try {
    const {
      question,
      optionA,
      optionB,
      optionC,
      optionD,
      optionE,
      correctAnswer,
      explanation,
      category = 'Geral',
      difficulty = 'Médio',
      tags = ''
    } = req.body;

    const options = [
      { letter: 'A', text: optionA.trim() },
      { letter: 'B', text: optionB.trim() },
      { letter: 'C', text: optionC.trim() },
      { letter: 'D', text: optionD.trim() },
      { letter: 'E', text: optionE.trim() }
    ];

    const tagArray = tags
      ? tags.split(',').map(tag => tag.trim().toLowerCase()).filter(tag => tag)
      : [];

    const newQuestion = new Question({
      question: question.trim(),
      options,
      correctAnswer: correctAnswer.toUpperCase(),
      explanation: explanation.trim(),
      category: category.trim(),
      difficulty,
      tags: tagArray,
      isActive: true
    });

    await newQuestion.save();
    res.redirect('/?success=1');
  } catch (err) {
    console.error('Erro ao salvar questão:', err);
    res.status(500).send('Erro ao salvar. Verifique os dados.');
  }
});

// Rota Principal — com paginação funcional
app.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 2;
    const skip = (page - 1) * limit;

    const totalQuestions = await Question.countDocuments({ isActive: true });
    const totalPages = Math.ceil(totalQuestions / limit);

    if (page < 1) return res.redirect('/?page=1');
    if (totalPages > 0 && page > totalPages) return res.redirect(`/?page=${totalPages}`);

    const quizData = await Question.find({ isActive: true })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const pages = [];
    const delta = 1;
    const left = Math.max(2, page - delta);
    const right = Math.min(totalPages - 1, page + delta);

    pages.push(1);

    if (left > 2) pages.push('...');

    for (let i = left; i <= right; i++) {
      pages.push(i);
    }

    if (right < totalPages - 1) pages.push('...');

    if (totalPages > 1) pages.push(totalPages);

    res.render('home', {
      quiz: quizData,
      currentPage: page,
      totalPages,
      pages,
      hasPrev: page > 1,
      hasNext: page < totalPages
    });
  } catch (err) {
    console.error('Erro na rota /:', err);
    res.status(500).send('Erro interno do servidor.');
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});