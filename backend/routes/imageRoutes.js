const express = require('express');
const router = express.Router();
const { getImage } = require('../controllers/imageController');

// Public route — images must load in <Image> tags without an auth header.
router.get('/:id', getImage);

module.exports = router;
