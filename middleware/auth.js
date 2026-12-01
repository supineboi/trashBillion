module.exports = (req, res, next )  => {
    console.log("User session includes :: ", req.session)
    if(!req.session.isAuthenticated){
        console.log("redirecting to the user/login")
        return res.redirect('/user/login');
    }
    next();
}