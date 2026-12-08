const { generateId, formatNumber } = require('../utils/helpers');
const {Trash, Category, Unit} = require('../models/sequelize');
const TRASH_IMAGE_DIR = process.env.TRASH_IMAGE_DIR;

exports.getList = async (req,res) => {
    // res.sendFile(path.join(__dirname, '..', 'views', 'sellList.html'));
    const {success} = req.session;
    delete req.session.success;
    
    const limit = Number(req.query.limit) || 6;
    const offset = Number(req.query.offset) || 0;

    const {rows: trashList, count} = await Trash.findAndCountAll({
        limit,
        offset
    });

    res.render('trash/list', { 
        totalItems: count,
        items: trashList.map(trash => ({
            ...trash.toJSON(),
            imagePath: `${TRASH_IMAGE_DIR}/${trash.imagePath}`,
            quantity: formatNumber(trash.quantity),
            growth: formatNumber(trash.growth),
            valuation: formatNumber(trash.valuation, true),
        })),
        success,
        offset,
        limit
    });
}

exports.getTrash = async (req,res, next) => {
    const {id} = req.params;
    const trash = await Trash.findByPk(id);

    if(trash && Object.keys(trash).length){
        return res.render('trash/details', {
            item: {
                ...trash.toJSON(),
                imagePath: `${TRASH_IMAGE_DIR}/${trash.imagePath}`
            }
        })
    }
    return next();

}

exports.trashPage = async (req,res) => {
    // res.sendFile(path.join(__dirname, '..', 'views', 'sell.html'));
    const categories = await Category.findAll({
        include: {
            model: Unit,
            as: 'units'
        }
    });

    console.log(JSON.stringify(categories, null, 2))
    res.render('trash/sell', {
        categories,
        oldData: {}
    });
}

exports.createTrash = async (req, res) => {
    const user = req.user;
    const {
        title,
        categoryId,
        description,
        quantity,
        unit,
        valuation,
        location,
        discoveryContext
    } = req.body;
    const {filename} = req.file || {};

    const categories = await Category.findAll({
        include: {
            model: Unit,
            as: 'units'
        }
    });

    if(!filename){
        return res.render('trash/sell', {
            categories,
            errors: {
                assetImage: 'Only JPEG, PNG and WebP images are allowed!'
            },
            oldData: {
                title,
                categoryId,
                description,
                quantity,
                unit,
                valuation,
                location,
                discoveryContext
            }
        })
    }

    let sellerId = req.body.sellerId;

    if(!sellerId){
        sellerId = user.id
    }

    await Trash.create({
        id: generateId(),
        title,
        description,
        quantity,
        unit,
        valuation,
        location,
        discoveryContext,
        imagePath: filename,
        categoryId,
        sellerId
    });
    // res.status(200).sendFile(path.join(__dirname, '..', 'views', 'sellList.html'));
    res.redirect('/trash');
}