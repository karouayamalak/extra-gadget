import mongoose, { Schema } from "mongoose";
import bcrypt from "bcryptjs";
const userSchema = new Schema(
  {
    name: {
      type: String,
      // Must be a string
      required: true,
      // Cannot be empty — will throw ValidationError
      trim: true,
      // Removes leading/trailing whitespace automatically
      // "  John  " becomes "John" before saving
      minlength: 2,
      // Minimum 2 characters
      maxlength: 100,
      // Maximum 100 characters
    },
    email: {
      type: String,
      required: true,
      unique: true,
      // MongoDB creates a unique index — no two users
      // can have the same email. Attempting to save a
      // duplicate throws a MongoServerError (code 11000).
      lowercase: true,
      // Automatically converts to lowercase before saving.
      // "User@Email.COM" becomes "user@email.com".
      // WHY: prevents duplicate accounts with different cases.
      trim: true,
      // match is a RegEx validator — checks the email format
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      // Minimum 6 characters — enforced before hashing
      // IMPORTANT: We do NOT store the real password here.
      // The pre('save') hook below will REPLACE this with a bcrypt hash.
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    clientType: {
      type: String,
      enum: ["normal", "fidele"],
      default: "normal",
      // "fidele" = loyal/VIP client who gets special discounted prices
    },
    avatar: {
      type: String,
      // No "required: true" — this field is optional.
      // In MongoDB, optional fields simply don't appear in the document
      // if they have no value (unlike SQL NULL columns).
    },
    googleId: {
      type: String,
      // Stores Google OAuth User ID
    },
  },
  {
    // timestamps: true — Mongoose automatically manages:
    //   createdAt: set once when document is created
    //   updatedAt: updated every time document is saved
    // This is much better than managing these manually.
    timestamps: true,
  },
);
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 12);
});
userSchema.methods.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};
var stdin_default = mongoose.model("User", userSchema);
export { stdin_default as default };
