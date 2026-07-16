export interface SectionHeadingProps {
  title: string;
  /** Lowercase qualifier set beside the title, e.g. "tutorials from real work, client left out" */
  note?: string;
  /** "md" 23px (default) | "lg" 27px for CTA/footer headlines */
  size?: "md" | "lg";
  style?: React.CSSProperties;
}
export declare function SectionHeading(props: SectionHeadingProps): JSX.Element;