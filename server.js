// server.js (na raiz)
import express from 'express';
import { engine } from 'express-handlebars';
import Handlebars from 'handlebars'; // ✅ IMPORTANTE: importe Handlebars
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

// Conectar ao MongoDB
connectDB();

// ✅ 1. REGISTRE OS HELPERS ANTES de configurar o engine
Handlebars.registerHelper('isEqual', function(a, b) {
  return a === b;
});

Handlebars.registerHelper('subtract', function(a, b) {
  return a - b;
});

Handlebars.registerHelper('add', function(a, b) {
  return a + b;
});

// ✅ 2. AGORA configure o Handlebars, passando a instância com helpers
app.engine(
  'hbs',
  engine({
    extname: '.hbs',
    defaultLayout: 'main',
    layoutsDir: path.join(__dirname, 'src', 'views', 'layouts'),
    partialsDir: path.join(__dirname, 'src', 'views', 'partials'),
    handlebars: Handlebars, // ✅ PASSAR A INSTÂNCIA CONFIGURADA
  })
);

app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'src', 'views', 'pages'));

// Servir arquivos estáticos
app.use(express.static(path.join(__dirname, 'public', 'assets')));

app.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 2;
    const skip = (page - 1) * limit;

    const totalQuestions = await Question.countDocuments({ isActive: true });
    const totalPages = Math.ceil(totalQuestions / limit);

    // Força redirecionamento se página inválida
    if (page < 1) return res.redirect('/?page=1');
    if (totalPages > 0 && page > totalPages) return res.redirect(`/?page=${totalPages}`);

    const quizData = await Question.find({ isActive: true })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(); // ✅ Garante POJO para Handlebars

    // Gera array inteligente de páginas [1, '...', 4, 5, 6, '...', 10]
    const pages = [];
    const delta = 1;
    const left = page - delta;
    const right = page + delta;

    // Primeira página sempre
    pages.push(1);

    // "..." no início, se necessário
    if (left > 2) pages.push('...');

    // Páginas ao redor da atual
    for (let i = Math.max(2, left); i <= Math.min(right, totalPages - 1); i++) {
      pages.push(i);
    }

    // "..." no final, se necessário
    if (right < totalPages - 1) pages.push('...');

    // Última página, se diferente da primeira
    if (totalPages > 1) pages.push(totalPages);

    res.render('home', {
      quiz: quizData,
      currentPage: page,
      totalPages,
      pages, // Array com páginas para exibir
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