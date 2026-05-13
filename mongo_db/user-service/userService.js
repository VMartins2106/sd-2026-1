require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const axios = require('axios');
const cors = require('cors');

const app = express();

app.use(express.json());
app.use(cors());

const MONGO_URI = process.env.MONGO_URI;
const PORT = process.env.PORT || 3000;
const ORDERS_SERVICE_URL = process.env.ORDERS_SERVICE_URL || 'http://localhost:4000';

if (!MONGO_URI) {
  throw new Error('MONGO_URI não definido no .env');
}

mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('Conectado ao MongoDB'))
.catch(erro => console.error('Erro ao conectar ao MongoDB:', erro));

const UserSchema = new mongoose.Schema({
    name: { type: String, default: '' },
    email: { type: String, required: true, unique: true, match: /.+\@.+\..+/ },
    createdAt: { type: Date, default: Date.now },
});

const User = mongoose.model('User', UserSchema);

app.post('/usuarios', async (req, res) => {
    try {
        const { name, email } = req.body;
        if(!email) {
            return res.status(400).json({ error: 'Email é obrigatório' });
        }

        const user = new User({ name, email });
        const saved = await user.save();

        try{
            await axios.post(`${ORDERS_SERVICE_URL}/pedidos`, {
                userId: saved._id, items: [], total: 0
            });
        } catch (error) {
            console.error('Erro ao criar pedido inicial para o usuario:', error);
        }
        
        console.log(`Usuário criado: ${saved.id} com email ${email}`);
        res.status(201).json({mensagem: 'Usuário criado com sucesso', user: saved});

    } catch (erro) {
        console.error(erro);
        if(erro.code === 11000) {
            return res.status(400).json({ error: 'Email já existe' });
        }
        res.status(500).json({ error: 'Erro ao criar usuário' });
    }
});

app.get('/usuarios', async (req, res) => {
    try {
        const users = await User.find().sort({ createdAt: -1 });
        res.json(users);
    } catch (erro) {        
        console.error('Erro ao buscar usuários:', erro);
        res.status(500).json({ error: 'Erro ao buscar usuários' });
    }
});

app.listen(PORT, () => {
    console.log(`User Service rodando na porta ${PORT}`);
});