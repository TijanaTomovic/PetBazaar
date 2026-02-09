const Product = require('../modeli/product')
const APIFeatures = require ('../utils/apiFeatures')
const ErrorHandler = require ('../utils/errorHandler');
const catchAsyncErrors = require ('../middlewares/catchAsyncErrors')





//kreiraj novi proizv => /api/v1/product/new
exports.newProduct = catchAsyncErrors(async( req, res, next) =>{

    

    const product = await Product.create(req.body);

    res.status(201).json({
        success: true, 
        product
    })
})


exports.getProducts = catchAsyncErrors(async (req, res, next) => {

    console.log('QUERY IZ FRONTENDA:', req.query); // ⬅️ DODAJ OVO

    const resPerPage = 4;

    const apiFeatures = new APIFeatures(Product.find(), req.query)
        .search()
        .filter()
        .pagination(resPerPage);

    const products = await apiFeatures.query;
    const productsCount = await Product.countDocuments();

    res.status(200).json({
        success: true,
        productsCount,
        resPerPage,
        products
    });
});




//get all products (admin) api v1  admin products
exports.getAdminProducts = catchAsyncErrors (async (req, res, next) => {
    
    

    const products = await Product.find();
    

    res.status(200).json({
        success: true, 
        products
    })
} ) 





//odredjeni proizvod sa detaljima => /api/v1/product/:id
exports.getSingleProduct = async (req, res, next) => {
    

    const product = await Product.findById(req.params.id.trim());

    if(!product){
        return next(new ErrorHandler('Proizvod nije pronadjen, 404'));
    }

    res.status(200).json({
        success: true,
        product
    })
}



//update product => /api/v1/product/:id
exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Proizvod nije pronađen' });
    }

    // Update polja iz req.body
    product.name = req.body.name ?? product.name;
    product.price = req.body.price ?? product.price;
    product.description = req.body.description ?? product.description;
    product.category = req.body.category ?? product.category;
    product.stock = req.body.stock ?? product.stock;
    product.seller = req.body.seller ?? product.seller;

    await product.save(); // VAŽNO: bez ovoga ništa ne menja

    res.status(200).json({ success: true, product });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



//delete product => api/v1/admin/product/:id
exports.deleteProduct = async (req, res, next) =>{

    const product = await Product.findById(req.params.id);

    if(!product){
        return res.status(404).json({
            success:false,
            message: 'Proizvod nije pronadjen.'
        })
    }

    await product.remove();

    res.status(200).json({
        success: true,
        message: 'Proizvod je izbrisan.'
    })

} 




exports.createProductReview = catchAsyncErrors(async (req, res, next) => {
    const { comment, productId } = req.body;

    if (!comment || !productId) {
        return res.status(400).json({
            success: false,
            message: 'Sva polja su obavezna.',
        });
    }

    const product = await Product.findById(productId);

    if (!product) {
        return res.status(404).json({
            success: false,
            message: 'Proizvod nije pronađen.',
        });
    }

    const review = {
        user: req.user._id,
        name: req.user.name,
        comment,
    };

    const isReviewed = product.reviews.find(
        (rev) => rev.user.toString() === req.user._id.toString()
    );

    if (isReviewed) {
        product.reviews.forEach((rev) => {
            if (rev.user.toString() === req.user._id.toString()) {
                rev.comment = comment;
            }
        });
    } else {
        product.reviews.push(review);
        product.numOfReviews = product.reviews.length;
    }

    await product.save({ validateBeforeSave: false });

    res.status(200).json({
        success: true,
        message: 'Recenzija je sačuvana.',
    });
});



//get product reviews api v1 reviews
exports.getProductReviews = catchAsyncErrors(async (req, res, next) => {
    const product = await Product.findById(req.query.id);


    res.status(200).json({
        success: true,
        reviews: product.reviews
    })
})



//delete product reviews api v1 reviews
exports.deleteReview = catchAsyncErrors(async (req, res, next) => {
    const product = await Product.findById(req.query.productId);


    const reviews = product.reviews.filter(review => review._id.toString() !== req.query.id.toString());

    const numOfReviews = reviews.length;

    const ratings = product.reviews.reduce((acc, item) => item.rating + acc, 0) / reviews.length

    await Product.findByIdAndUpdate(req.query.productId, {
        reviews,
        ratings,
        numOfReviews
    }, {
        new: true,
        runValidators: true,
        useFindAndModify: false

    })


    res.status(200).json({
        success: true,
        reviews: product.reviews
    })
})

