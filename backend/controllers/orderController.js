const Order = require('../modeli/order');
const Product = require('../modeli/product');
const mongoose = require('mongoose');
const ErrorHandler = require('../utils/errorHandler');
const catchAsyncErrors = require('../middlewares/catchAsyncErrors');


//kreiramo novu pordzb  api v1 order new
exports.newOrder = catchAsyncErrors( async(req, res, next) => {
    const {
        orderItems,
        shippingInfo,
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice,
        paymentInfo
    } = req.body;

    if (!orderItems || orderItems.length === 0) {
    return next(new ErrorHandler('Nema stavki u porudžbini', 400));
  }

  if (!req.user || !req.user._id) {
    return next(new ErrorHandler('Korisnik nije definisan', 401));
  }

    const order = await Order.create({
        orderItems,
        shippingInfo,
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice,
        paymentInfo,
        paidAt: Date.now(),
        user: req.user._id

        
    })

    console.log("Porudžbina kreirana: ", order);

    res.status(200).json({
        success: true,
        order
    })
    
})



exports.getSingleOrder = catchAsyncErrors( async(req, res, next) => {
    
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return next(new ErrorHandler('Nevažeći ID.', 400));  
    }

    const order = await Order.findById(req.params.id).populate('user', 'name email').populate('orderItems.product', 'name price image'); 

    if(!order){
        return next (new ErrorHandler('Nije pronadjena porudzbina.', 404));
    }

    res.status(200).json({
        success: true, 
        order
    });
});

//get logged in user orders api v1 order id
exports.myOrders = catchAsyncErrors( async(req, res, next) => {

    const orders = await Order.find({ user: req.user._id })


    res.status(200).json({
        success: true, 
        orders
    })
})



//get all orders api v1 admin orders
exports.allOrders = catchAsyncErrors( async(req, res, next) => {

    const orders = await Order.find()

    let totalAmount = 0;
    orders.forEach(order => {
        totalAmount += order.totalPrice
    })
        
    


    res.status(200).json({
        success: true, 
        totalAmount,
        orders
    })
})


//update process order admin, api v1 admin order id
exports.updateOrder = catchAsyncErrors( async(req, res, next) => {

    const order = await Order.findById(req.params.id)

    if(order.orderStatus === 'Dostavljeno'){

        return next(new ErrorHandler('Dostavljena je porudzbina.', 400))
    }

    order.orderItems.forEach(async item => {
        await updateStock(item.product, item.quantity)
    })

    order.orderStatus = req.body.status,
    order.deliveredAt = Date.now()

    await order.save()
        
    


    res.status(200).json({
        success: true, 
        
    })
})

async function updateStock(id, quantity){

    const product = await Product.findById(id);

    product.stock = product.stock - quantity;

    await product.save({ validateBeforeSave: false})
}


//delete order api v1 admin order id
exports.deleteOrder = catchAsyncErrors( async(req, res, next) => {

    const order = await Order.findById(req.params.id)


    if(!order){
        return next ( new ErrorHandler('Nije pronadjena porudzbina.', 404))
    }

    await order.deleteOne()


    res.status(200).json({
        success: true, 
        
    })
})