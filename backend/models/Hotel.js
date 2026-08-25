const mongoose = require('mongoose');

const hotelSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    // Basic Information
    hotelName: { type: String, required: true },
    hotelType: { type: String }, // e.g. Business, Resort, Budget, Boutique
    shortDescription: { type: String },
    detailedDescription: { type: String },
    address: { type: String },
    city: { type: String, required: true },
    state: { type: String },
    country: { type: String },
    pinCode: { type: String },

    // Property Information
    totalRooms: { type: Number },
    numberOfFloors: { type: Number },
    propertyArea: { type: Number }, // sq. ft
    builtUpArea: { type: Number },
    yearOfEstablishment: { type: Number },
    parkingAvailable: { type: Boolean, default: false },
    restaurantAvailable: { type: Boolean, default: false },
    banquetHallAvailable: { type: Boolean, default: false },
    swimmingPoolAvailable: { type: Boolean, default: false },
    otherFacilities: [{ type: String }],

    // Financial and Leasing Information
    expectedAmount: { type: Number, required: true },
    minimumAcceptableOffer: { type: Number },
    dealType: {
      type: String,
      enum: ['Lease', 'Sale', 'Lease with Management', 'Other'],
      required: true,
    },

    // Media
    mainImage: { type: String }, // URL / file path
    images: [{ type: String }],

    // Status
    status: {
      type: String,
      enum: ['Draft', 'Pending Review', 'Published', 'Rejected', 'Inactive', 'Sold or Closed'],
      default: 'Draft',
    },
  },
  { timestamps: true }
);

hotelSchema.index({ city: 1, state: 1, hotelType: 1, status: 1 });

module.exports = mongoose.model('Hotel', hotelSchema);
