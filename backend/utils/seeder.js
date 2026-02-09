const Product = require('../modeli/product');
const dotenv = require('dotenv');
const connectDatabase = require('../config/database');
const products = require('../data/products');



//prvo dotenv fajs setting
dotenv.config({path: 'backend/config/config.env'})

connectDatabase();

const seedProducts = async () => {
    try{

        await Product.deleteMany();
        console.log('Svi proizvodi su izbrisani.');

        await Product.insertMany(products)
        console.log('Svi proizvodi su dodati.')

        process.exit();

    } catch(error){
        console.log(error.message);
        process.exit();
    }
}

seedProducts();

