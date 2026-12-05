module.exports = (req, res, next )  => {
    if(
        !req.session.isAuthenticated ||
        !req.session.user
    ){
        return res.redirect('/auth/login');
    }
    req.user = req.session.user;
    next();
}