const express = require('express');
const router = express.Router();
const itemController = require('../controllers/itemsController');

router.get('/', itemController.index);
router.get('/item/:id', itemController.itemDetails);
router.post('/buy', itemController.buy);
router.post('/delete-market', itemController.deleteMarketItem);
router.get('/new', itemController.newForm);
router.post('/new', itemController.add);
router.get('/delete', itemController.deleteForm);
router.post('/delete', itemController.deleteitem);
router.get('/edit', itemController.editForm);
router.get('/edit-item', itemController.edititemForm);
router.post('/edit', itemController.updateitem);
module.exports = router;
