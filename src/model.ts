export type Pair = [number, number]
export const avg=(a:number[])=>a.reduce((x,y)=>x+y,0)/a.length
export const variance=(a:number[])=>{const m=avg(a);return avg(a.map(x=>(x-m)**2))}
export function analyze(rows:Pair[]){
 const xs=rows.map(r=>r[0]),ys=rows.map(r=>r[1]),cx=avg(xs),cy=avg(ys),sx=Math.sqrt(variance(xs)),sy=Math.sqrt(variance(ys))
 const z=(x:number)=>sx?(x-cx)/sx:0
 const cov=avg(rows.map(([x,y])=>z(x)*(y-cy)))
 const best:Pair=[cov,cy]
 const predict=([a,b]:Pair,x:number)=>a*z(x)+b
 function metrics(line:Pair,sample=rows){
  const e=sample.map(([x,y])=>predict(line,x)-y),sse=e.reduce((s,x)=>s+x*x,0),mse=sse/e.length,v=variance(sample.map(p=>p[1]))
  return [sse,mse,Math.sqrt(mse),avg(e.map(Math.abs)),v?1-mse/v:NaN]
 }
 // For centered, unit-variance X the two gradient components decouple.
 const step=([a,b]:Pair,rate:number):Pair=>[sx?a-2*rate*(a-cov):0,b-2*rate*(b-cy)]
 const sorted=[...ys].sort((a,b)=>a-b),i=Math.floor(ys.length/2)
 return {cx,cy,sx,sy,median:avg([sorted[i],sorted[ys.length-1-i]]),r:sx&&sy?cov/sy:NaN,best,predict,metrics,step}
}
