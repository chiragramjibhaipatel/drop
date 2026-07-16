/**
 * @startingPoint section="Components" subtitle="Outlined accent button — never filled" viewport="700x150"
 */
export interface ButtonProps {
  /** "primary" outlined accent (default) | "ghost" text-only | "neutral" surface control | "fab" / "fab-accent" floating pills */
  variant?: "primary" | "ghost" | "neutral" | "fab" | "fab-accent";
  /** Renders an <a> instead of <button> */
  href?: string;
  onClick?: () => void;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}
export declare function Button(props: ButtonProps): JSX.Element;