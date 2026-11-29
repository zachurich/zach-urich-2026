import mongoose, { InferSchemaType, Schema } from "mongoose";

/**
 * One document per blog post. `readers` holds the anonymous reader ids
 * (from the `reader_id` cookie) that marked the post as read, so a reader
 * can only count once. `count` is kept in sync with `readers.length` so it
 * can be read without pulling the whole array.
 */
const PostReadSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    readers: { type: [String], default: [] },
    count: { type: Number, required: true, default: 0 },
  },
  { timestamps: true },
);

type PostRead = InferSchemaType<typeof PostReadSchema>;

// Reuse existing model if compiled, otherwise compile a new one
export default mongoose.models.PostRead ||
  mongoose.model<PostRead>("PostRead", PostReadSchema);
