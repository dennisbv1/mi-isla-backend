const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Modelo de Usuario
const UserSchema = new mongoose.Schema({
  telegramId: { type: Number, required: true, unique: true },
  nombre: String,
  frutas: { type: Number, default: 0 },
  ultimaRecoleccion: { type: Date, default: null }
});
const User = mongoose.model('User', UserSchema);

// Endpoint para registrar/obtener usuario
app.post('/api/user', async (req, res) => {
  const { telegramId, nombre } = req.body;
  try {
    let user = await User.findOne({ telegramId });
    if (!user) {
      user = new User({ telegramId, nombre });
      await user.save();
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Endpoint para recolectar frutas (cada 6h)
app.post('/api/recolectar', async (req, res) => {
  const { telegramId } = req.body;
  try {
    const user = await User.findOne({ telegramId });
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
    
    const ahora = new Date();
    const hace6Horas = new Date(ahora.getTime() - 6 * 60 * 60 * 1000);
    
    if (user.ultimaRecoleccion && user.ultimaRecoleccion > hace6Horas) {
      return res.json({ error: 'Debes esperar 6 horas', ultimaRecoleccion: user.ultimaRecoleccion });
    }
    
    const ganancia = Math.floor(Math.random() * 10) + 1;
    user.frutas += ganancia;
    user.ultimaRecoleccion = ahora;
    await user.save();
    
    res.json({ frutas: user.frutas, ganancia, ultimaRecoleccion: ahora });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Backend corriendo en puerto ${PORT}`));