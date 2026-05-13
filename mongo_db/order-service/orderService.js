require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

app.use(express.json());
app.use(cors());

const MONGO_URI = process.env.MONGO_URI;
const PORT = process.env.PORT || 4000;

if (!MONGO_URI) {
  throw new Error('MONGO_URI não definido no .env');
}

mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('Conectado ao MongoDB'))
.catch(erro => console.error('Erro ao conectar ao MongoDB:', erro));

const orderSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: {type: [String], default: []},
    total: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
});

const Order = mongoose.model('Order', orderSchema);

app.post('/pedidos', async (req, res) => {
    try {
        const { userId, items = [], total = 0} = req.body;
        if(!userId) {
            return res.status(400).json({ error: 'userId é obrigatório' });
        }

        const order = new Order({ userId, items, total });
        const saved = await order.save();
        console.log(`Pedido criado: ${saved.id} para user ${userId}`);

        res.status(201).json({mensagem: 'Pedido criado com sucesso', order: saved});

    } catch (erro) {
        console.error('Erro ao criar pedido:', erro);
        res.status(500).json({ error: 'Erro ao criar pedido' });
    }
});

app.get('/pedidos', async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });
        res.json(orders);
    } catch (erro) {        
        console.error('Erro ao buscar pedidos:', erro);
        res.status(500).json({ error: 'Erro ao buscar pedidos' });
    }
});

app.listen(PORT, () => {
    console.log(`Order Service rodando na porta ${PORT}`);
});