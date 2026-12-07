import type { Surface } from "./surfaceGraphics";

export interface FoldBand { left:number; right:number; slope:number; intercept:number }

// Unroll the nearest facade baseline continuously from left to right. Every
// column keeps its x coordinate, so two disconnected solids cannot reuse ink.
export function facadeBands(scene:Surface[]):FoldBand[] {
  const edges=scene.filter(f=>f.visible && f.part==="wall").map(f=>{
    const [a,b]=f.vertices;
    return a.x<b.x ? [a,b] : [b,a];
  }).filter(([a,b])=>b.x-a.x>1e-5);
  const knots=[...new Set(edges.flatMap(([a,b])=>[a.x,b.x]))].sort((a,b)=>a-b);
  const bands:FoldBand[]=[];
  let offset=0;
  let left=-Infinity;
  for(const right of [...knots,Infinity]) {
    const mid=(left+right)/2;
    let depth=-Infinity,slope=0;
    for(const [a,b] of edges) {
      if(!(mid>=a.x && mid<=b.x))continue;
      const t=(mid-a.x)/(b.x-a.x),z=a.depth+t*(b.depth-a.depth);
      if(z<=depth)continue;
      depth=z;
      slope=(b.y-a.y)/(b.x-a.x);
    }
    const previous=bands[bands.length-1];
    if(previous && Math.abs(previous.slope-slope)<1e-9) previous.right=right;
    else bands.push({left,right,slope,intercept:offset-(Number.isFinite(left)?slope*left:0)});
    if(Number.isFinite(left) && Number.isFinite(right))offset+=slope*(right-left);
    left=right;
  }
  return bands;
}
