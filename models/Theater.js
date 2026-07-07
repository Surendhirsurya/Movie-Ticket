const mongoose = require('mongoose');

const screenSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide screen name'],
    trim: true
  },
  capacity: {
    type: Number,
    default: 100
  }
});

const theaterSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a theater name'],
      trim: true
    },
    city: {
      type: String,
      required: [true, 'Please provide the city'],
      trim: true
    },
    screens: [screenSchema]
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Theater', theaterSchema);
