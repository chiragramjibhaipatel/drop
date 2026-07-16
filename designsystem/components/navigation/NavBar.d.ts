export interface NavBarProps {
  /** Wordmark text (default "Chirag") */
  name?: string;
  links?: string[];
  contactLabel?: string;
  onNavigate?: (label: string) => void;
  style?: React.CSSProperties;
}
export declare function NavBar(props: NavBarProps): JSX.Element;