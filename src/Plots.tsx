import {useState} from 'react'
import type {Pair,analyze} from './model'
type Model=ReturnType<typeof analyze>
export const fmt=(v:number)=>!Number.isFinite(v)?'—':Math.abs(v)>=100000||Math.abs(v)>0&&Math.abs(v)<.001?v.toExponential(2):Number(v.toFixed(3)).toLocaleString('en-US')
export function Scatter({train,test,m,line,labels,lesson,show}:{train:Pair[],test:Pair[],m:Model,line:Pair,labels:string[],lesson:number,show:boolean}){
 const pts=train.concat(test),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1])
 const bounds=(a:number[])=>{let lo=Math.min(...a),hi=Math.max(...a),pad=(hi-lo||1)*.12;return [lo-pad,hi+pad]}
 const [l,r]=bounds(xs),[b,t]=bounds(ys),X=(x:number)=>68+480*(x-l)/(r-l),Y=(y:number)=>263-235*(y-b)/(t-b)
 return <svg viewBox="0 0 580 325" role="img" aria-label={'Scatter plot of '+labels.join(' and ')+' with predicted and best fit lines'}>
 <defs><clipPath id="frame"><rect x="68" y="28" width="480" height="235"/></clipPath></defs>
 {[0,.25,.5,.75,1].map(u=><g key={u} stroke="#dedede"><path d={'M68 '+(263-235*u)+'h480 M'+(68+480*u)+' 28v235'}/><g stroke="none" fill="#4a433d" fontSize="13"><text x={60} y={267-235*u} textAnchor="end">{fmt(b+u*(t-b))}</text><text x={68+480*u} y="284" textAnchor="middle">{fmt(l+u*(r-l))}</text></g></g>)}
 <text x="68" y="16">{labels[1]}</text><text x="308" y="314" textAnchor="middle">{labels[0]}</text>
 <g clipPath="url(#frame)">
 {lesson<2&&<><line x1="68" x2="548" y1={Y(m.cy)} y2={Y(m.cy)} stroke="#7a4f9a" strokeWidth="2"/><line x1="68" x2="548" y1={Y(m.median)} y2={Y(m.median)} stroke="#c28a16" strokeDasharray="4 4" strokeWidth="2"/></>}
 {show&&pts.map(([x,y],i)=><line key={i} x1={X(x)} x2={X(x)} y1={Y(y)} y2={Y(m.predict(line,x))} stroke="#d94f30" opacity={pts.length>60?.19:.75}/>)}
 {[line,m.best].map((q,i)=><line key={i} x1="68" x2="548" y1={Y(m.predict(q,l))} y2={Y(m.predict(q,r))} stroke={i?'#28666e':'#7a4f9a'} strokeWidth={i?2.5:3} strokeDasharray={i?'7 5':''}/>)}
 {pts.map(([x,y],i)=><circle key={i} cx={X(x)} cy={Y(y)} r={pts.length>60?3.6:6} fill={i<train.length?'#24211e':'#d94f30'} stroke="white" opacity=".86"><title>{fmt(x)+', '+fmt(y)}</title></circle>)}
 </g></svg>
}
export function Bowl({path,m}:{path:Pair[],m:Model}){
 const [angle,turn]=useState(32),a=angle*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a)
 const [h,k]=m.best,base=m.metrics(m.best)[1],span=Math.max(m.sy*.2,.001,...path.flatMap(([x,y])=>[Math.abs(x-h),Math.abs(y-k)]))*1.15
 // Exact quadratic for standardized input, displayed relative to its minimum.
 function project(u:number,v:number){return [205+124*(cs*u-sn*v),181+48*(sn*u+cs*v)-73*(u*u+v*v)]}
 const trace=path.map(([x,y])=>project((x-h)/span,(y-k)/span)),end=trace[trace.length-1]
 const cells=Array.from({length:256},(_,i)=>{let u=(i%16-8)/8,v=(Math.floor(i/16)-8)/8,d=.125
 return {depth:sn*u+cs*v,points:[[u,v],[u+d,v],[u+d,v+d],[u,v+d]].map(([x,y])=>project(x,y).join(',')).join(' '),z:(u+d/2)**2+(v+d/2)**2}}).sort((a,b)=>a.depth-b.depth)
 return <><svg viewBox="0 -44 410 280" role="img" aria-label="Rotatable mean squared error surface, with optimization path in orange">
 {cells.map((c,i)=><polygon key={i} points={c.points} fill={'hsl('+(175+10*c.z)+' 65% '+(76-21*c.z)+'%)'} stroke="#ffffff90" strokeWidth=".7"/>)}
 <circle cx="205" cy="181" r="6" fill="#24211e"/><polyline points={trace.map(p=>p.join(',')).join(' ')} fill="none" stroke="#d94f30" strokeWidth="3"/><circle cx={end[0]} cy={end[1]} r="6" fill="#d94f30" stroke="white" strokeWidth="2"/>
 {['α','β'].map((s,i)=>{let [x,y]=project(i?0:1.1,i?1.1:0);return <text key={s} x={x} y={y} fontWeight="bold">{s}</text>})}
 </svg><label>Rotate surface <input type="range" value={angle} min="0" max="360" onChange={e=>turn(+e.target.value)}/></label><small>Height = MSE · minimum {fmt(base)} at (α, β) = ({fmt(h)}, {fmt(k)}). Both axes span ±{fmt(span)} around the minimum. Orange marks the current step.</small></>
}
