export interface TextInputProps {
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  type?: string;
  style?: React.CSSProperties;
}
export declare function TextInput(props: TextInputProps): JSX.Element;