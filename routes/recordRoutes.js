const express = require('express');
const { getRecords, createRecord, updateRecord, deleteRecord } = require('../controllers/recordController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authMiddleware);


router.get('/', roleMiddleware(['analyst', 'admin']), getRecords);


router.post('/', roleMiddleware(['admin']), createRecord);
router.put('/:id', roleMiddleware(['admin']), updateRecord);
router.delete('/:id', roleMiddleware(['admin']), deleteRecord);

module.exports = router;