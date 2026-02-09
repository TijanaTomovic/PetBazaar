require('dotenv').config({ path: 'backend/config/config.env' });
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const http = require('http');
const WebSocket = require('ws');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose')




const connectDatabase = require('./config/database');
connectDatabase(); 

const app = express();
app.use(cookieParser());
app.use(express.json());

app.use(cors({
    origin: 'http://localhost:3000', 
    credentials: true,   
    methods: ['GET', 'POST', 'PUT', 'DELETE'],              
}));



const authRoutes = require('./routes/auth');
const orderRoutes = require('./routes/order');
const productRoutes = require('./routes/product');
const paymentRoutes = require('./routes/payment');

app.use('/api/v1', authRoutes);
app.use('/api/v1', orderRoutes);
app.use('/api/v1', productRoutes);
app.use('/api/v1', paymentRoutes);


app.use('/product/images', express.static(path.join(__dirname, 'images')));


app.get('/', (req, res) => {
    res.send('Backend radi ispravno!');
});


const server = http.createServer(app);

// WebSocket server
const wss = new WebSocket.Server({ port: 3001 });

wss.on('connection', (ws, req) => {
    
    const token = req.headers['authorization']?.split(' ')[1]; 

    if (!token) {
        ws.close(1008, 'No token provided');
        console.log('WebSocket veza zatvorena, nema tokena.');
        return;
    }

    // Verifikacija tokena
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            ws.close(1008, 'Invalid token');  
            console.log('WebSocket veza zatvorena, nevažeći token.');
            return;
        }

        
        console.log('WebSocket veza uspostavljena za korisnika:', decoded);

        ws.on('message', (message) => {
            console.log('Primljena poruka: %s', message);
        });

        ws.on('close', () => {
            console.log('WebSocket veza zatvorena');
        });

        ws.on('error', (err) => {
            console.error('Greška u WebSocket vezi:', err);
        });
    });
});


app.post('/set-cookie', (req, res) => {
    const user = { id: '123' };
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' });

    res.cookie('token', token, {
        httpOnly: true,        
        secure: process.env.NODE_ENV === 'production',  
        sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax',  
        expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
    

    res.json({ success: true, message: 'Token postavljen u cookie!' });
});

app.get('/api/v1/me', (req, res) => {
    const authHeader = req.headers['authorization']; 
    if (!authHeader) {
      return res.status(401).json({ message: 'Nema tokena' });
    }
  
    const token = authHeader.split(' ')[1];  
  
    if (!token) {
      return res.status(401).json({ message: 'Nema tokena' });
    }
  
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) {
        return res.status(401).json({ message: 'Nevažeći token' });
      }
      res.json(decoded); 
    });
  });
  



const PORT = process.env.PORT || 9000;
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Atlas connected"))
  .catch(err => console.log(err))

