const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type:      String,
    required:  [true, 'Name is required'],
    trim:      true,
    maxlength: 100
  },
  email: {
    type:      String,
    required:  [true, 'Email is required'],
    unique:    true,
    lowercase: true,
    trim:      true
  },
  password: {
    type:      String,
    required:  [true, 'Password is required'],
    minlength: 6,
    select:    false
  },
  linkedinConnected: {
    type:    Boolean,
    default: false
  },
  linkedinProfile: {
    id:             String,
    name:           String,
    headline:       String,
    profilePicture: String
  },
  linkedinTokens: {
    accessToken: { type: String, select: false },
    expiresAt:   Date
  },
  postsGenerated: { type: Number, default: 0 },
  postsPublished: { type: Number, default: 0 }
}, {
  timestamps: true
});

// ✅ No next() — works with all mongoose versions
userSchema.pre('save', async function() {
  if (!this.isModified('password')) return;
  const salt    = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  delete obj.linkedinTokens;
  return obj;
};

module.exports = mongoose.model('User', userSchema);