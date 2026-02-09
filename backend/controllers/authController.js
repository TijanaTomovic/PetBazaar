const User = require('../modeli/user');
const jwt = require('jsonwebtoken');
const ErrorHandler = require('../utils/errorHandler');
const catchAsyncErrors = require('../middlewares/catchAsyncErrors');
const sendToken = require('../utils/jwtToken');
const sendEmail = require('../utils/sendEmail');
const crypto = require('crypto');

const fs = require('fs');
const path = require('path');

//regtracija u postmanu
exports.registerUser = catchAsyncErrors( async (req, res, next) => {
    
    const { name, email, password } = req.body;
   
    const existingUser = await User.findOne({ email });
    if (existingUser) {
        return next(new ErrorHandler('Korisnik sa ovim email-om već postoji', 400));
    }


    const user = await User.create({
        name,
        email,
        password, 
       
    })

    sendToken(user, 200, res)

    
})



exports.loginUser = catchAsyncErrors(async (req, res, next) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return next(new ErrorHandler('Molimo unestite email i lozinku', 400));
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) return next(new ErrorHandler('Netačan email ili lozinka', 401));

    const isPasswordMatched = await user.comparePassword(password);
    if (!isPasswordMatched) return next(new ErrorHandler('Netačan email ili lozinka', 401));

    const token = user.getJwtToken();

    // stavimo token u cookie u postm
    res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite:'Lax',
        expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    
    res.status(200).json({
        success: true,
        user,
        token 
    });
});





//zaboravljena pass api v1 password forgot
exports.forgotPassword = catchAsyncErrors(async (req, res, next) => {

    const user = await User.findOne({ email: req.body.email });

    if(!user){
        return next(new ErrorHandler('Korisnik nije pronadjen.',404))
    }

    //ako postoji onda ide reset token
    const resetToken = user.getResetPasswordToken();

    await user.save({ validateBeforeSave: false })

    //kreiramo reset pass url
    const resetUrl = `${req.protocol}://${req.get('host')}/api/v1/password/reset/${resetToken}`;

    const message = `Vaša obnovljena lozinka je:\n\n${resetUrl}\n\n`;

    try {

        await sendEmail({
            email: user.email,
            subject: 'Obnovljena lozinka.',
            message
        })

        res.status(200).json({
            success: true, 
            message: `Email je poslat: ${user.email}`

        })

    } catch (error) {
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;

        await user.save({ validateBeforeSave: false });

        return next(new ErrorHandler(error.message, 500))
    }



})


exports.getUserProfile = catchAsyncErrors(async (req, res, next) => {
    const user = await User.findById(req.user.id);

    const token = req.cookies.token || user.getJwtToken();; 

    res.status(200).json({
        success: true,
        user,
        token 
    });
});



//promena i update lozinke api v1 password update
exports.updatePassword = catchAsyncErrors( async (req, res, next) => {

    const user = await User.findById(req.user.id).select('+password');

    
    const isMatched = await user.comparePassword(req.body.oldPassword)
    if(!isMatched){
        return next( new ErrorHandler('Stara lozinka nije tačna', 400));
    }
    
    user.password = req.body.password;
    await user.save();

    sendToken(user, 200, res)

})


//update user prof api v1 me update
exports.updateProfile = catchAsyncErrors( async(req, res, next) =>{
    const newUserData = {
        name: req.body.name,
        email: req.body.email
    }

   

    const user = await User.findByIdAndUpdate(req.user.id, newUserData, {
        new: true,
        runValidators: true,
        useFindAndModify: false
    })
    
    res.status(200).json({
        success: true
    })
})

//reset pass api v1 pass reset :token iz mailtrap
 exports.resetPassword = catchAsyncErrors( async (req, res , next) => {

    
    const resetPasswordToken = crypto.createHash('sha256').update(req.params.token).digest('hex')

    const user = await User.findOne({
        resetPasswordToken,
        resetPasswordExpire: { $gt: Date.now()}
    })

    if(!user) {
        return next( new ErrorHandler('Lozinka je istekla.', 400))

    }

    if(req.body.password !== req.body.confirmPassword){
        return next( new ErrorHandler('Lozinka se ne podudara.', 400))
    }

    //setup new pass
    user.password = req.body.password;

    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    sendToken(user, 200, res);
 })


//logout korisnik api v1 logout
exports.logout = catchAsyncErrors( async (req, res, next) => {

    res.cookie('token', null, {
        expires: new Date(Date.now()),
        httpOnly: true
    } )

    res.status(200).json({
        success: true, 
        message: 'Odjavljeni ste.'
    })
})



//get all users api v1 admin users
exports.allUsers = catchAsyncErrors (async (req, res, next) => {
    const users = await User.find();

    res.status(200).json({
        success: true, 
        users
    })
})

//get user details api v1 admin user :id
exports.getUserDetails = catchAsyncErrors(async (req, res, next) => {
    const user = await User.findById(req.params.id);

    if(!user){
        return next(new ErrorHandler(`Nije pronađen nijedan korisnik sa ID-jem: ${req.params.id}`));


    }

    res.status(200).json({
        success: true,
        user
    })
})


//update user prof api v1 admin user :id
exports.updateUser = catchAsyncErrors( async(req, res, next) =>{
    const newUserData = {
        name: req.body.name,
        email: req.body.email,
        role: req.body.role
    }


    

    const user = await User.findByIdAndUpdate(req.params.id, newUserData, {
        new: true,
        runValidators: true,
        useFindAndModify: false
    })
    
    res.status(200).json({
        success: true
    })
})

//delete user  api v1 admin user :id
// delete user api v1 admin user/:id
exports.deleteUser = catchAsyncErrors(async (req, res, next) => {
    // Pronađi korisnika po ID-ju
    const user = await User.findById(req.params.id);

    if (!user) {
        return next(new ErrorHandler(`Nije pronađen nijedan korisnik sa ID-jem: ${req.params.id}`, 404));
    }

    // Brisanje korisnika (instanca) – isto kao deleteOrder
    await user.deleteOne();

    res.status(200).json({
        success: true,
        message: 'Korisnik je obrisan'
    });
});






