export interface SubscribeFormProps {
  /** Uppercase micro-label above the field */
  label?: string;
  placeholder?: string;
  buttonLabel?: string;
  onSubmit?: (email: string) => void;
  style?: React.CSSProperties;
}
export declare function SubscribeForm(props: SubscribeFormProps): JSX.Element;