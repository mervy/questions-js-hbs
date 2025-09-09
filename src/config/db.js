// src/config/db.js
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config(); // carrega .env

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB conectado com sucesso');
  } catch (err) {
    console.error('❌ Falha ao conectar no MongoDB:', err.message);
    process.exit(1); // encerra o processo se falhar
  }
};

export default connectDB;