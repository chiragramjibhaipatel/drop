export interface HonkHornProps {
  /** Horn width in px (default 32) */
  width?: number;
  /** Tooltip (default "Honk for updates") */
  title?: string;
  /** Suppress the Web Audio honk */
  silent?: boolean;
  onHonk?: () => void;
  style?: React.CSSProperties;
}
export declare function HonkHorn(props: HonkHornProps): JSX.Element;