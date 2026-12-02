module.exports = (req, res, next )  => {
    if(!req.session.isAuthenticated){
        return res.redirect('/user/login');
    }
    next();
}