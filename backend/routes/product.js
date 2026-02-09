const express = require('express')
const router = express.Router();




const {  getProducts, getAdminProducts, newProduct, getSingleProduct, updateProduct, deleteProduct, createProductReview, getProductReviews , deleteReview } = require('../controllers/productController')
const { isAuthenticatedUser, authorizeRoles } = require('../middlewares/auth');



router.get('/products', getProducts);


// controllers/productController.js
exports.getProducts = async (req, res, next) => {
   const keyword = req.query.keyword || '';
    const category = req.query.category || '';
   const subcategory = req.query.subcategory || '';

   let filter = {};
    if(keyword) filter.name = { $regex: keyword, $options: 'i' };
    if(category) filter.category = category;
    if(subcategory) filter.subcategory = subcategory;

    const products = await Product.find(filter);
    res.status(200).json({ products });
}


router.get('/admin/products', getAdminProducts);
router.route('/products/:id').get(getSingleProduct);  


router.route('/admin/product/new').post(isAuthenticatedUser, authorizeRoles('admin'), newProduct);

router.route( '/admin/product/:id' ).put(isAuthenticatedUser, authorizeRoles('admin') , updateProduct);
router.route( '/admin/product/:id' ).delete(isAuthenticatedUser, authorizeRoles('admin') , deleteProduct);


router.route('/review').put(isAuthenticatedUser, createProductReview)
router.route('/reviews').get(isAuthenticatedUser, getProductReviews)
router.route('/reviews').delete(isAuthenticatedUser, deleteReview)

module.exports = router;
 