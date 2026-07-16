export interface ChipProps {
  label: string;
  /** Selected: accent border, accent-hi text, 14% wash */
  active?: boolean;
  onClick?: () => void;
  style?: React.CSSProperties;
}
export declare function Chip(props: ChipProps): JSX.Element;