const mongoose = require('mongoose');

const showSchema = new mongoose.Schema(
  {
    movieId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      required: [true, 'Please provide a movie ID']
    },
    theaterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Theater',
      required: [true, 'Please provide a theater ID']
    },
    showTime: {
      type: Date,
      required: [true, 'Please provide show time']
    },
    price: {
      type: Number,
      required: [true, 'Please provide ticket price']
    },
    totalSeats: {
      type: Number,
      required: [true, 'Please provide total seats available']
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Show', showSchema);
