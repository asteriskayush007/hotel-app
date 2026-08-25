const multer = require('multer');

// We store uploaded images directly in MongoDB (see models/Image.js and
// controllers/uploadController.js), so Multer only needs to hold the file in
// memory long enough to hand us the buffer — nothing is written to disk.
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) cb(null, true);
  else cb(new Error('Only image files are allowed'), false);
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB max per image

module.exports = upload;
