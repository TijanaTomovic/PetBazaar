const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please enter product name'],
        trim: true,
        maxLength: [100, 'Product name cannot exceed 100 characters'] // ispravio sam grešku
    },
    price: {
        type: Number,
        required: [true, 'Please enter product price'],
        default: 0.0,
        maxLength: [10, 'Price cannot exceed 10 digits'] // opcionalno
    }, 
    description: {
        type: String,
        required: [true, 'Please enter product description']
    },
    ratings: {
        type: Number,
        default: 0
    },
    images: [
        {
            public_id: {
                type: String,
                required: true
            },
            url: {
                type: String, 
                required: true
            },
        }
    ],
    category: {
        type: String,
        required: [true, 'Select category for this product'],
        enum: {
            values: [
                'Psi',
                'Mačke',
                'Glodari',
                'Ptice',
                'Akvaristika',
                'Teraristika',
                'Sredstva za higijenu i dezinfekciju',
                'Dodatna oprema'
            ],
            message: 'Please select category for product'
        }
    },
    subcategory: {
        type: String,
        enum: {
            values: [
                '',
                'Hrana',
                'Igračke',
                'Oprema',
                'Odeća',
                'Kavezi',
                'Dekoracija',
                'Terrarijumi'
            ],
            message: 'Please select a valid subcategory'
        },
        default: '' // može biti prazno
    },
    seller: {
        type: String, 
        required: [true, 'Please enter product seller']
    }, 
    stock: {
        type: Number, 
        required: [true, 'Please enter product stock'],
        maxLength: [5, 'Stock cannot exceed 5 digits'], 
        default: 0
    },
    numOfReviews: {
        type: Number,
        default:0
    }, 
    reviews: [
        {
            user: {
                type: mongoose.Schema.ObjectId,
                ref: 'User',
                required: true
            },
            name: {
                type: String, 
                required: true
            },
            rating: {
                type: Number, 
                required: true
            }, 
            comment: {
                type: String, 
                required: true
            }
        }
    ], 
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Product', productSchema);
