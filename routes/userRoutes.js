const express = require('express');
const { createUser, getAllUsers, updateUser } = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authMiddleware);
router.use(roleMiddleware(['admin']));

router.post('/', createUser);
router.get('/', getAllUsers);
router.put('/:id', updateUser);

module.exports = router;