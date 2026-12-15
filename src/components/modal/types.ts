export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number | string;
  height: number | string;
}

export type PositionPreset = 
  | "top-left" 
  | "top-right" 
  | "bottom-left" 
  | "bottom-right" 
  | "center"
  /** centred horizontally; the top edge 30% down the free height (the optical centre, a bit above the middle) */
  | "upper"
  /** centred horizontally; the top edge at 12vh (48…120px), so the box grows down and does not jump */
  | "top";

export type ModalPosition = Position | PositionPreset;
export interface ResizeOptions {
  enabled?: boolean;
  throttleTimeout?: number;
}


export interface ModalBoxConfig {
  id?: string;
  size?: Size;
  maxSize?: Size;
  minSize?: Size;
  position?: ModalPosition;
  draggable?: boolean;
  resizable?: boolean;
  closable?: boolean;
  minimizable?: boolean;
  blocking?: boolean;
  blockingDismissible?: boolean;
}


export interface ModalInputConfig {
  code: string;
  label: string; // #TODO or i18n localization string
  type: 'text' | 'number' | 'password' | 'email' | 'textarea' | 'switch' | 'code'
    /** @deprecated use `switch` */
    | 'swtich';
  placeholder?: string; // #TODO or i18n localization string
  defaultValue?: string | number | boolean;
  attrs?: Record<string, unknown>;
}



export const DEFAULT_MODAL_BOX_CONFIG: ModalBoxConfig = {
  // The box fits its content: at least 400px (never wider than the viewport), wider when the content asks for it.
  size: { width: 'min-content', height: 'min-content' },
  minSize: { width: 'min(400px, 90vw)', height: 150 },
  maxSize: { width: "90vw", height: "90vh" },
  position: "top",
  draggable: true,
  resizable: true,
  closable: true,
  minimizable: true,
  blocking: false,
  blockingDismissible: true
};