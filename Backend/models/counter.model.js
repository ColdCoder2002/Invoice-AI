import mongoose, { Schema } from "mongoose";

// Har org + year ka apna sequence
const counterSchema = new Schema({
  _id: { type: String },
  seq: { type: Number, default: 0 },
});

const Counter = mongoose.model("Counter", counterSchema);

export default Counter;
