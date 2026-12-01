import classNames from "classnames";
import styles from "./postContent.module.css";

type Props = {
  title?: string;
  date?: string;
  children?: React.ReactNode;
};

export const PostContent = ({ title, date, children }: Props) => {
  return (
    <div className={styles.postContent}>
      {title && <h1 className={classNames("brand", styles.title)}>{title}</h1>}
      {date && <p className="body2">{date}</p>}
      {children}
    </div>
  );
};
