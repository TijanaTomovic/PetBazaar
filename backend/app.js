require('dotenv').config();
const express = require('express');
const app = express();
const cors = require('cors');  
const path = require('path'); 

const cookieParser = require('cookie-parser');

const errorMiddleware = require('./middlewares/errors')

dotenv.config({ path: 'backend/config/config.env'})
app.use((req, res, next) => {
  console.log("Telo zahteva u middleware-u:", req.body);
  next();
});




app.use(express.json());
app.use(cookieParser());
app.use(fileUpload())


//importovanje svih ruta
const products = require('./routes/product');
const auth = require('./routes/auth');
const order = require('./routes/order');
const payment = require('./routes/payment')

app.use('/product/images', express.static(path.join(__dirname,  'images')));


app.use('/api/v1', products);
app.use('/api/v1', auth);
app.use('/api/v1', order);
app.use('/api/v1', payment);


if(process.env.NODE_ENV === 'PRODUCTION')
 {
  app.use(express.static(path.join(__dirname, '../frontend/build')))

  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../frontend/build/index.html'))
  })
 }


//errori
app.use(errorMiddleware);





module.exports = app