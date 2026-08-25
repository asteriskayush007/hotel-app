const mongoose = require('mongoose');
const Image = require('../models/Image');

// GET /api/images/:id  (public) - streams the raw image bytes stored in MongoDB.
// Public (no auth) so React Native <Image> tags can load it directly by URL,
// exactly like the old static /uploads route was public.
exports.getImage = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid image id' });
    }
    const image = await Image.findById(req.params.id);
    if (!image) return res.status(404).json({ message: 'Image not found' });

    res.set('Content-Type', image.contentType);
    res.set('Cache-Control', 'public, max-age=31536000, immutable');
    return res.send(image.data);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load image', error: err.message });
  }
};
