const Hotel = require('../models/Hotel');
const Image = require('../models/Image');

// POST /api/hotels/:id/images  (multipart/form-data, field name: "images")
// Stores each uploaded file as a document in MongoDB and links it to the hotel
// via a /api/images/:id URL. No files are written to local disk.
exports.uploadHotelImages = async (req, res) => {
  try {
    const hotel = await Hotel.findById(req.params.id);
    if (!hotel) return res.status(404).json({ message: 'Hotel not found' });
    if (hotel.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const files = req.files || [];
    if (!files.length) return res.status(400).json({ message: 'No images uploaded' });

    // persist every file as its own Image document (binary Buffer lives in Mongo)
    const created = await Image.insertMany(
      files.map((f) => ({
        data: f.buffer,
        contentType: f.mimetype,
        size: f.size,
        hotel: hotel._id,
        uploadedBy: req.user._id,
      }))
    );

    const uploadedUrls = created.map((img) => `/api/images/${img._id}`);
    hotel.images.push(...uploadedUrls);

    // first uploaded image becomes the main image if none is set yet
    if (!hotel.mainImage && uploadedUrls.length) hotel.mainImage = uploadedUrls[0];

    await hotel.save();
    return res.status(200).json({ hotel });
  } catch (err) {
    return res.status(500).json({ message: 'Image upload failed', error: err.message });
  }
};
