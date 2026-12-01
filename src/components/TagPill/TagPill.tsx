import classNames from "classnames";
import styles from "./tagPill.module.css";

type Props = {
  children: React.ReactNode;
  className?: string;
  /** Renders as a toggle button when provided. */
  onClick?: () => void;
  active?: boolean;
};

export const TagPill = ({ children, className, onClick, active }: Props) => {
  if (!onClick) {
    return (
      <span className={classNames(styles.tagPill, className)}>{children}</span>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={classNames(styles.tagPill, styles.clickable, className, {
        [styles.active]: active,
      })}
    >
      {children}
    </button>
  );
};
