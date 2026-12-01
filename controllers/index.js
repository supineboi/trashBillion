exports.getHomePage = (req, res) => {
    const {success} = req.session;
    delete req.session.success;
    
    res.render('index', {
        path: '/',
        success
    });
};
