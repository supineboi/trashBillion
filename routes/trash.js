const router = require('express').Router();
const { getList, trashPage, createTrash, getTrash } = require('../controllers/trash');
const auth = require('../middleware/auth');

router.get('/', getList);

router.get('/:id', getTrash)

router.use(auth)

router.get('/sell', trashPage);

router.post('/sell', createTrash);

module.exports = router;