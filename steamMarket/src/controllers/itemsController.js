const itemModel = require('../models/itemsModel');

function index(req, res) {
    const userId = req.session.userId;
    itemModel.getUserById(userId, (userError, userRows) => {
        if (userError || !userRows || userRows.length === 0) {
            return res.status(500).send('Error retrieving user');
        }

        itemModel.getItemsByUserId(userId, (myItemsError, myItems) => {
            if (myItemsError) {
                return res.status(500).send('Error retrieving items' + myItemsError);
            }

            itemModel.getMarketplaceItems(userId, (marketError, marketItems) => {
                if (marketError) {
                    return res.status(500).send('Error retrieving marketplace' + marketError);
                }

                res.render('pages/index', {
                    user: userRows[0],
                    myItems,
                    marketItems
                });
            });
        });
    });
}

function buy(req, res) {
    const userId = req.session.userId;
    const { itemId } = req.body;
    itemModel.buyItem(Number(itemId), userId, (error) => {
        if (error) {
            return res.status(400).send('Purchase failed: ' + error.message);
        }
        res.redirect('/');
    });
}

function deleteMarketItem(req, res) {
    const userId = req.session.userId;
    const { id } = req.body;

    itemModel.getItemById(id, (readError, items) => {
        if (readError || !items || items.length === 0) {
            return res.status(404).send('Item not found');
        }

        if (items[0].owner_id === userId) {
            return res.status(400).send('Cannot remove your own item from marketplace list');
        }

        itemModel.deleteItemById(id, (deleteError) => {
            if (deleteError) {
                return res.status(500).send('Error deleting market item' + deleteError);
            }
            res.redirect('/');
        });
    });
}

function newForm(req, res) {
    res.render('pages/new');
}

function add(req, res) {
    const { name, description, price } = req.body;
    const userId = req.session.userId;
    itemModel.addItem(userId, name, description, Number(price), (error) => {
        if (error) {
            return res.status(500).send('Error adding item' + error);
        }
        res.redirect('/');
    });
}

function deleteForm(req, res) {
    const userId = req.session.userId;
    itemModel.getItemsByUserId(userId, (error, items) => {
        if (error) {
            return res.status(500).send('Error retrieving items' + error);
        }
        res.render('pages/delete', { items });
    });
}

function deleteitem(req, res) {
    const { id } = req.body;
    const userId = req.session.userId;
    itemModel.deleteItemByUserAndId(userId, id, (error) => {
        if (error) {
            return res.status(500).send('Error deleting item' + error);
        }
        res.redirect('/delete');
    });
}

function editForm(req, res) {
    const userId = req.session.userId;
    itemModel.getItemsByUserId(userId, (error, items) => {
        if (error) {
            return res.status(500).send('Error retrieving items' + error);
        }
        res.render('pages/edit', { items, selectedItem: null });
    });
}

function edititemForm(req, res) {
    const { id } = req.query;
    const userId = req.session.userId;
    itemModel.getItemById(id, (error, items) => {
        if (error || !items || items.length === 0 || items[0].owner_id !== userId) {
            return res.status(403).send('Unauthorized or item not found');
        }

        itemModel.getItemsByUserId(userId, (itemsError, userItems) => {
            if (itemsError) {
                return res.status(500).send('Error retrieving items' + itemsError);
            }
            res.render('pages/edit', { items: userItems, selectedItem: items[0] });
        });
    });
}

function updateitem(req, res) {
    const { id, name, description, price } = req.body;
    const userId = req.session.userId;
    itemModel.updateItemByUserAndId(userId, id, name, description, Number(price), (error) => {
        if (error) {
            return res.status(500).send('Error updating item' + error);
        }
        res.redirect('/');
    });
}

function itemDetails(req, res) {
    const itemId = req.params.id;
    const userId = req.session.userId;
    itemModel.getItemById(itemId, (error, items) => {
        if (error) {
            return res.status(500).send('Error retrieving item details' + error);
        }
        if (!items || items.length === 0) {
            return res.status(404).send('Item not found');
        }
        itemModel.getUserById(userId, (userError, userRows) => {
            if (userError || !userRows || userRows.length === 0) {
                return res.status(500).send('Error retrieving user');
            }
            res.render('pages/itemDetails', {
                user: userRows[0],
                item: items[0]
            });
        });
    });
}

module.exports = {
    index, buy, deleteMarketItem, newForm, add, deleteForm, deleteitem, editForm, edititemForm, updateitem, itemDetails
};
