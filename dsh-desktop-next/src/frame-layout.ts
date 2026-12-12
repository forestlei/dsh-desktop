export const FRAME_RAIL_WIDTH = 64
export const FRAME_EDGE = 8
export const FRAME_BOTTOM = 8

export interface FrameContentBounds {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

export function frameContentBounds(width: number, height: number): FrameContentBounds {
  return {
    x: FRAME_RAIL_WIDTH,
    y: 0,
    width: Math.max(1, width - FRAME_RAIL_WIDTH - FRAME_EDGE),
    height: Math.max(1, height - FRAME_BOTTOM),
  }
}
