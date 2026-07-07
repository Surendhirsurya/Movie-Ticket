const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Please provide user ID']
    },
    showId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Show',
      required: [true, 'Please provide show ID']
    },
    seats: {
      type: [String],
      required: [true, 'Please provide seats to book'],
      validate: [
        (val) => val.length > 0,
        'Booking must include at least one seat'
      ]
    },
    totalAmount: {
      type: Number,
      required: [true, 'Please provide the total booking amount']
    },
    bookingStatus: {
      type: String,
      enum: ['PENDING', 'CONFIRMED', 'CANCELLED'],
      default: 'PENDING'
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate active booking of the same seat for the same show is a critical check.
// We can check this during validation or create a unique composite index or handle in service layer.
// Because some bookings could be CANCELLED, a simple composite index on showId and seats is not suitable directly, 
// as we only want to prevent duplicate bookings for active (CONFIRMED) bookings. 
// We will validate this in the controller/service layer before creating the booking.

module.exports = mongoose.model('Booking', bookingSchema);
