const mongoose = require('mongoose');

// Images are stored directly inside MongoDB as binary data (Buffer), rather than
// on local disk or an external service. Each image lives in its own document and
// is served back through GET /api/images/:id. Multer's memoryStorage hands us the
// file buffer, which we drop straight into `data`.
const imageSchema = new mongoose.Schema(
  {
    data: { type: Buffer, required: true }, // raw image bytes
    contentType: { type: String, required: true }, // e.g. "image/jpeg"
    size: { type: Number }, // bytes, for reference
    hotel: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel' }, // owning listing
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Image', imageSchema);
