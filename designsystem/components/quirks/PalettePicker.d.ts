export interface PalettePickerProps {
  /** Ref to the element that receives data-theme (default: <html>) */
  target?: React.RefObject<HTMLElement>;
  onChange?: (theme: { id: string; name: string }) => void;
  /** Pin to viewport bottom-right (default true); false renders inline */
  fixed?: boolean;
  defaultOpen?: boolean;
  style?: React.CSSProperties;
}
export declare function PalettePicker(props: PalettePickerProps): JSX.Element;