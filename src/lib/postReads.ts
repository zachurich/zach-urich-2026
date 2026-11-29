import db from "@/lib/db";
import PostRead from "@/models/PostRead";

export type PostReadStatus = {
  count: number;
  hasRead: boolean;
};

const getStatus = async (
  slug: string,
  readerId?: string,
): Promise<PostReadStatus | null> => {
  try {
    await db();
    const doc = await PostRead.findOne({ slug }, { count: 1 }).lean<{
      count: number;
    }>();
    const hasRead = readerId
      ? !!(await PostRead.exists({ slug, readers: readerId }))
      : false;
    return { count: doc?.count ?? 0, hasRead };
  } catch {
    return null;
  }
};

/**
 * Idempotently marks (or unmarks) a post as read for a reader. The filters
 * only match when the state actually changes, so repeated calls can't
 * inflate or deflate the count.
 */
const setRead = async (
  slug: string,
  readerId: string,
  read: boolean,
): Promise<PostReadStatus | null> => {
  try {
    await db();
    if (read) {
      await PostRead.updateOne(
        { slug },
        { $setOnInsert: { slug, readers: [], count: 0 } },
        { upsert: true },
      );
      await PostRead.updateOne(
        { slug, readers: { $ne: readerId } },
        { $push: { readers: readerId }, $inc: { count: 1 } },
      );
    } else {
      await PostRead.updateOne(
        { slug, readers: readerId },
        { $pull: { readers: readerId }, $inc: { count: -1 } },
      );
    }
    return getStatus(slug, readerId);
  } catch {
    return null;
  }
};

const postReads = {
  getStatus,
  setRead,
};

export default postReads;
