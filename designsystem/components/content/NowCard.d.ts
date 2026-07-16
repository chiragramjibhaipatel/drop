export interface NowCardProps {
  /** Uppercase category, e.g. "Building" / "Writing" / "Recording" */
  tag: string;
  children?: React.ReactNode;
  /** Show the honk-for-updates horn in the top-right */
  horn?: boolean;
  onHonk?: () => void;
  style?: React.CSSProperties;
}
export declare function NowCard(props: NowCardProps): JSX.Element;