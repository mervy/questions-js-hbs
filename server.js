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
    const limit = 2; // 2 questões por página
    const skip = (page - 1) * limit;

    const totalQuestions = await Question.countDocuments({ isActive: true });
    const totalPages = Math.ceil(totalQuestions / limit);

    // Evitar página inválida
    if (page < 1) return res.redirect('/?page=1');
    if (page > totalPages && totalPages > 0) return res.redirect(`/?page=${totalPages}`);

    const quizData = await Question.find({ isActive: true })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // Gerar array de páginas para exibir (ex: [7,8,9])
    const pages = [];
    const delta = 1; // quantas páginas antes e depois da atual
    const rangeMin = Math.max(2, page - delta); // não inclui 1 aqui
    const rangeMax = Math.min(totalPages - 1, page + delta); // não inclui última aqui

    // Sempre incluir primeira página
    pages.push(1);

    // "..." se houver gap no início
    if (rangeMin > 2) pages.push('...');

    // Páginas do range
    for (let i = rangeMin; i <= rangeMax; i++) {
      pages.push(i);
    }

    // "..." se houver gap no final
    if (rangeMax < totalPages - 1) pages.push('...');

    // Sempre incluir última página
    if (totalPages > 1) pages.push(totalPages);

    res.render('home', {
      quiz: quizData,
      currentPage: page,
      totalPages,
      pages, // array com [1, '...', 7, 8, 9, '...', 20] por exemplo
      hasPrev: page > 1,
      hasNext: page < totalPages
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Erro ao carregar questões.');
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});