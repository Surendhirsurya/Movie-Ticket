const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a movie title'],
      trim: true
    },
    language: {
      type: String,
      required: [true, 'Please provide the language'],
      trim: true
    },
    genre: {
      type: String,
      required: [true, 'Please provide the genre'],
      trim: true
    },
    duration: {
      type: Number, // duration in minutes
      required: [true, 'Please provide the movie duration in minutes']
    },
    description: {
      type: String,
      trim: true
    },
    posterUrl: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Movie', movieSchema);
