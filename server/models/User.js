const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true, maxlength: 100 },
    lastName:  { type: String, required: true, trim: true, maxlength: 100 },
    username:  { type: String, required: true, unique: true, trim: true, lowercase: true, minlength: 3, maxlength: 30 },
    email:     { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 255 },
    password:  { type: String, required: true }, // bcrypt hash, never plain text
  },
  { timestamps: true }
);

// Never send the password hash to the client
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
