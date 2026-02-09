const sendToken = (user, statusCode, res) => {
    // kreiranje tok
    const token = user.getJwtToken();

    // Postavljanje tokena u cookie
    res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

   
    res.status(statusCode).json({
        success: true,
        token,
        user,
    });
};

module.exports = sendToken;
