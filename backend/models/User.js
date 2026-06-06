const mongoose = require('mongoose');
const { Schema } = mongoose;


const userSchema = new Schema({
  name: { type: String, trim: true },
  username: { type: String, trim: true, required: true },
  email: { type: String, trim: true, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  joinedAt: { type: Date, default: Date.now },
  refreshTokens: [{ token: String, createdAt: { type: Date, default: Date.now } }]
}, { timestamps: true });

userSchema.index({ username: 1 }, { unique: true });

module.exports = mongoose.model('User', userSchema);