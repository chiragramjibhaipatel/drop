export interface LogRowProps {
  /** Content kind column, e.g. "Article" / "Video" / "Note" \u2014 omit for a 3-column row */
  kind?: string;
  title: string;
  /** Topic tag, e.g. "Checkout" */
  tag?: string;
  /** Read time or duration \u2014 "12 min", "0:58" */
  len?: string;
  href?: string;
  onClick?: () => void;
  /** Suppress the bottom hairline on the final row */
  last?: boolean;
  style?: React.CSSProperties;
}
export declare function LogRow(props: LogRowProps): JSX.Element;