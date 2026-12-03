/* eslint-disable @typescript-eslint/no-explicit-any -- d3-force-3d has no upstream types; force factories are loosely typed */
declare module 'd3-force-3d' {
  export interface SimNode {
    index?: number;
    x?: number;
    y?: number;
    z?: number;
    vx?: number;
    vy?: number;
    vz?: number;
    fx?: number | null;
    fy?: number | null;
    fz?: number | null;
    [key: string]: unknown;
  }
  export interface SimLink<N extends SimNode = SimNode> {
    source: N | string | number;
    target: N | string | number;
    [key: string]: unknown;
  }
  export interface Force<N extends SimNode = SimNode> {
    (alpha: number): void;
    initialize?(nodes: N[], ...args: any[]): void;
    [key: string]: any;
  }
  export interface Simulation<N extends SimNode = SimNode> {
    tick(iterations?: number): this;
    stop(): this;
    restart(): this;
    nodes(): N[];
    nodes(nodes: N[]): this;
    alpha(): number;
    alpha(alpha: number): this;
    alphaDecay(decay: number): this;
    velocityDecay(decay: number): this;
    force(name: string): Force<N> | undefined;
    force(name: string, force: Force<N> | null): this;
    on(type: string, listener: (() => void) | null): this;
  }
  export function forceSimulation<N extends SimNode = SimNode>(
    nodes?: N[],
    numDimensions?: 1 | 2 | 3,
  ): Simulation<N>;
  export function forceLink<N extends SimNode = SimNode>(links?: SimLink<N>[]): any;
  export function forceManyBody(): any;
  export function forceCenter(x?: number, y?: number, z?: number): any;
  export function forceCollide(radius?: number): any;
  export function forceX(x?: number): any;
  export function forceY(y?: number): any;
  export function forceZ(z?: number): any;
}
