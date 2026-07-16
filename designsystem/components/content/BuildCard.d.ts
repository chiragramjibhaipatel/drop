export interface BuildCardProps {
  title: string;
  /** Interpunct meta, e.g. "CLI \u00b7 0:58" */
  meta: string;
  href?: string;
  onClick?: () => void;
  style?: React.CSSProperties;
}
export declare function BuildCard(props: BuildCardProps): JSX.Element;