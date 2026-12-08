const bcrypt = require('bcrypt');
const crypto = require('crypto');

const CURRENCY = process.env.CURRENCY || 'INR';

const formatNumber = (val, isCurrency = false) => {
    const options = {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    };

    if(isCurrency){
        options.style = "currency";
        options.currency = CURRENCY;
    }
    return Number(val).toLocaleString("en-IN", options )
};
const generateId = () => crypto.randomInt(100000, 1000000);

const formatDate = (date) => new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric"
})

const makeHash = (val) => bcrypt.hash(val, 12);
const matchHash = (val, hashVal) => bcrypt.compare(val, hashVal);

const generateToken = () => {
    return crypto.randomBytes(32).toString('hex');
};

const hashToken = (token) => {
    return crypto
        .createHash('sha256')
        .update(token)
        .digest('hex');
};

const getGrowthPercentage = (initial, current) => {
    return ((current - initial)/initial)*100
}

module.exports = {
    formatNumber,
    generateId,
    formatDate,
    makeHash,
    matchHash,
    generateToken,
    hashToken,
    getGrowthPercentage
};