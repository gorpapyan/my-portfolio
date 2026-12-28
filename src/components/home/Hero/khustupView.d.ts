export interface KhustupView {
  rotate: (radians: number) => void;
  reset: () => void;
  dispose: () => void;
}

export function createView(canvas: HTMLCanvasElement, url: string, signal: AbortSignal): Promise<KhustupView>;
