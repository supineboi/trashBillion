const {Order, OrderItem, Trash, Category, User} = require("../models/sequelize");
const generateInvoice = require("../utils/generateInvoice");
const { formatDate, formatNumber } = require("../utils/helpers")
const { PDFDocument } = require('pdfkit');
const TRASH_IMAGE_DIR = process.env.TRASH_IMAGE_DIR;

exports.orderPage = async (req,res) => {
    const {id} = req.user;
    const userOrders = await Order.findAll({
        where: {userId: id},
        include: {
            model: OrderItem,
            as: 'items'
        }
    });

    const orders = userOrders.map( order => ({
        ...order.toJSON(),
        itemCount: order.items?.length
    }))
    res.render('user/orders', {orders});
}

exports.orderDetails = async (req, res, next) => {
    const {id} = req.params;
    const {id: userId} = req.user;

    const userOrder = await Order.findOne({
        where: {
            id,
            userId
        },
        include: {
            model: OrderItem,
            as: 'items'
        }
    });

    if(!userOrder){
        return next();
    }

    const order = {
        orderNumber: userOrder.orderNumber,
        date: formatDate(userOrder.createdAt),
        status: userOrder.status,
        totalAmount: userOrder.totalAmount,
        items: userOrder.items.map( item => ({
            ...item.toJSON(),
            imagePath: `${TRASH_IMAGE_DIR}/${item.imagePath}`
        }))
    }
    res.render('user/order-details', {order})
}

exports.getProfile = (req, res) => {
    const user = {
        ...req.user,
        totalListings: 8,
        activeListings: 6,
        totalOrders: 3,
        createdAt: formatDate(req.user.createdAt)
    };

    res.render('user', {user});
}

exports.getTrash = async (req, res) => {
    const {id} = req.user;
    const userTrash = await Trash.findAll({
        where: {
            sellerId: id
        },
        include: {
            model: Category,
            as: 'category'
        }
    })
    let totalValuation = 0;
    const trash = userTrash.map( t => {
        totalValuation += Number(t.valuation);
        return {
            ...t.toJSON(),
            category: t.category?.name,
            icon: t.category?.icon,
            valuation: formatNumber(t.valuation, true),
            imagePath: `${TRASH_IMAGE_DIR}/${t.imagePath}`
        }
    })

    const totalActiveTrash = userTrash.filter( t => t.status === 'active')
    res.render('user/my-trash', {
        trash, 
        totalValuation: formatNumber(totalValuation, true),
        totalTrash: trash.length,
        totalActiveTrash: totalActiveTrash.length
    });
}

exports.getInvoice = async (req, res, next) => {
    const {id} = req.params;
    const {id: userId} = req.user;

    const userOrder = await Order.findOne({
        where: {
            id,
            userId
        },
        include: [
            {
               model: OrderItem,
                as: 'items'
            },
            {
                model: User,
                as: 'buyer'
            }
        ]
    });

    if(!userOrder){
        return next();
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
        'Content-Disposition',
        `inline; filename="invoice-${userOrder.orderNumber}.pdf"`
    );
    const doc = new PDFDocument({margin: 15});
    doc.pipe(res);
    const order = {
        ...userOrder.toJSON(),
        date: formatDate(userOrder.createdAt),

    }
    generateInvoice(doc, order);
    doc.end();
}

exports.getPortfolio = async (req, res) => {
    return res.render("user/portfolio")
}