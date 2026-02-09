const mongoose = require('mongoose');
const validator = require('validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Molimo unesite Vaše ime'],
        maxLength: [30, 'Vaše ime ne može biti duže od 30 karaktera']
    },
    email: {
        type: String, 
        required: [true, 'Unesite Vašu email adresu'],
        unique: true,
        validate: [validator.isEmail, 'Molimo unesite validnu email adresu']
    },
    password: {
        type: String, 
        required: [true, 'Molimo unesite Vašu lozinku'],
        minlength: [6, 'Vaša lozinka mora biti duža od 6 karaktera'],
        select: false
    },
   
    role: {
        type: String,
        default: 'user'

    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    resetPasswordToken: String,
    resetPasswordExpire: Date


})


//enkriptovanje loz pre nego sto sacuvamo korisnika 
userSchema.pre('save', async function (next){
    if(!this.isModified('password')){
        next()
    }
    this.password=await bcrypt.hash(this.password, 10)

})

//uporedjivanje lozinki
userSchema.methods.comparePassword = async function (enteredPassword){
    return await bcrypt.compare(enteredPassword, this.password)
}


//metods za token, return jwt token
userSchema.methods.getJwtToken = function() {
    return jwt.sign({ id: this._id}, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_TIME
    });
}

//lozinka za reset token
userSchema.methods.getResetPasswordToken = function(){

    const resetToken = crypto.randomBytes(20).toString('hex');

    //reset ovog gore tokena

    this.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex')

    this.resetPasswordExpire = Date.now() + 30 * 60 * 1000

    return resetToken;
}


module.exports = mongoose.model('User', userSchema);