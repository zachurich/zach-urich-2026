"use client";

import { useEffect, useState, useTransition } from "react";
import classNames from "classnames";
import { ArrowUp } from "lucide-react";
import { getPostReadStatus, setPostRead } from "@/app/actions";
import type { PostReadStatus } from "@/lib/postReads";
import { trackEvent } from "@/lib/analytics";
import styles from "./postReadButton.module.css";

type Props = {
  slug: string;
  className?: string;
};

/**
 * "I've read this" toggle shown at the end of a post. Works like a like
 * button: one count per reader (tracked by an httpOnly cookie server-side),
 * clicking again removes it.
 */
export const PostReadButton = ({ slug, className }: Props) => {
  const [status, setStatus] = useState<PostReadStatus | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    getPostReadStatus(slug).then((result) => {
      if (result) setStatus(result);
    });
  }, [slug]);

  const handleClick = () => {
    if (!status || isPending) return;
    const previous = status;
    const read = !previous.hasRead;
    // Optimistic update, reverted if the server call fails
    setStatus({ hasRead: read, count: previous.count + (read ? 1 : -1) });
    trackEvent(read ? "post-read" : "post-unread", { slug });
    startTransition(async () => {
      const result = await setPostRead(slug, read);
      setStatus(result ?? previous);
    });
  };

  const hasRead = !!status?.hasRead;
  const count = status?.count ?? 0;

  return (
    <div className={classNames(styles.postReadButton, className)}>
      <button
        type="button"
        onClick={handleClick}
        disabled={!status}
        aria-pressed={hasRead}
        aria-label={hasRead ? "Unmark as read" : "Mark as read"}
        title={hasRead ? "You read this. Click to undo." : "I read this"}
        className={classNames(styles.button, { [styles.active]: hasRead })}
      >
        <ArrowUp size={18} aria-hidden />
        <span className={styles.count} aria-live="polite">
          {status ? count : "–"}
        </span>
      </button>
      {hasRead && <span className={styles.label}>Thanks for reading!</span>}
    </div>
  );
};
