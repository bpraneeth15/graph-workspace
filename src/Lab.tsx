import {useState,useEffect,useRef} from 'react'
import {analyze,type Pair} from './model'
import sets from './data.json'
import {lessons} from './lessons'
import {Scatter,Bowl,fmt} from './Plots'
import './lab.css'
const key='graph-lab-progress-v1'
function initial():number[]{try{return JSON.parse(localStorage.getItem(key)||'[]')}catch{return []}}
const metricNames=['SSE','MSE','RMSE','MAE','R²']
function Slider({name,v,min,max,set}:{name:string,v:number,min:number,max:number,set:(x:number)=>void}){
 return <label>{name} <output>{fmt(v)}</output><input type="range" min={min} max={max} step={(max-min)/500} value={v} onChange={e=>set(+e.target.value)}/></label>
}
export default function Lab({points,close,open}:{open:boolean,points:Pair[],close:()=>void}){
 const datasets=points.length>=2?[...sets,{name:'Editor points',source:'Your current editor • all plotted pairs',url:'',cols:['X','Y'],rows:points}]:sets
 const [id,choose]=useState(points.length>=2?sets.length:0),[x,X]=useState(0),[y,Y]=useState(1),[split,hold]=useState(false)
 const [lesson,study]=useState(3),[answers,answer]=useState(initial),[show,toggle]=useState(true),[outlier,add]=useState(0),[scale,spread]=useState(1),[flip,reverse]=useState(false)
 const [prior,remember]=useState<Pair|null>(null)
 const [history,save]=useState<Pair[]>([]),[running,run]=useState(false),[rate,speed]=useState(.12),[limit,cap]=useState(60)
 const d=datasets[id]??datasets[0],L=lessons[lesson],labels=[d.cols[x],d.cols[y]],raw=d.rows.map(r=>[r[x],r[y]] as Pair)
 const test=raw.filter((_,i)=>split&&i%5===4),base=raw.filter((_,i)=>!split||i%5!==4),orig=analyze(base)
 const train:Pair[]=base.map(([a,b])=>[a,(orig.cy+(b-orig.cy)*scale)*(flip?-1:1)])
 if(outlier)train.push([orig.cx+1.5*orig.sx,orig.cy+(orig.sy||1)*outlier])
 const m=analyze(train),unit=m.sy||1,seed:Pair=[m.sx?unit*.24:0,m.cy-.38*unit],path=history.length?history:[seed],line=path[path.length-1],n=path.length-1
 const slope=m.sx?line[0]/m.sx:0,intercept=line[1]-slope*m.cx,loss=path.map(p=>m.metrics(p)[1]),peak=Math.max(...loss,1e-15),bad=peak>1e8*unit**2
 const done=answers.filter((v,i)=>v===i%2).length
 function reset(){run(false);save([]);remember(null)}
 function clear(){reset();add(0);spread(1);reverse(false);hold(false)}
 function step(){if(n<limit&&!bad&&m.sx)save([...path,m.step(line,rate)])}
 useEffect(()=>{if(!running)return;if(n>=limit||bad||!m.sx){run(false);return}
 const h=setTimeout(step,105);return ()=>clearTimeout(h)})
 function manual(p:Pair){remember(line);run(false);save([p])}
 function setLesson(i:number){study(i);clear();if(i===5&&raw.length>=10)hold(true)}
 const score=(v:number)=>{const a=lessons.map((_,i)=>i===lesson?v:answers[i]??-1);answer(a);try{localStorage.setItem(key,JSON.stringify(a))}catch{}}
 const stats=[['Current',...m.metrics(line)],['Best fit',...m.metrics(m.best)],['Initial',...m.metrics(path[0])],...(prior?[['Previous',...m.metrics(prior)]]:[]),...(test.length?[['Test',...m.metrics(line,test)]]:[])]
 const bar=useRef<HTMLDivElement>(null)
 const previous=useRef(JSON.stringify(points))
 useEffect(()=>{
  if(!open)return
  const current=JSON.stringify(points)
  if(previous.current!==current){
   previous.current=current
   if(points.length>=2||id===sets.length){choose(points.length>=2?sets.length:0);X(0);Y(1);clear()}
  }
  const dismiss=(e:Event)=>{if(e instanceof KeyboardEvent?e.key==='Escape':!bar.current?.contains(e.target as Node))collapse()}
  document.addEventListener('pointerdown',dismiss)
  document.addEventListener('keydown',dismiss)
  return ()=>{document.removeEventListener('pointerdown',dismiss);document.removeEventListener('keydown',dismiss)}
 },[open,points])
 function collapse(){bar.current?.querySelectorAll('details').forEach(el=>el.open=false)}
 function leave(){run(false);collapse();close()}
 function printLab(){run(false);collapse();window.print()}
 function jump(selector:string){bar.current?.parentElement?.querySelector(selector)?.scrollIntoView({block:'start'})}
 function report(){
 const file={dataset:d.name,source:d.source,url:d.url,columns:labels,training:train,test,split,syntheticOutlierSD:outlier,spread:scale,signReversed:flip,rate,limit,iteration:n,slope,intercept,standardization:{mean:m.cx,sd:m.sx},previousLine:prior,pathAlphaBeta:path,loss,metrics:metricNames,results:stats,checks:lessons.map((l,i)=>[l[0],answers[i]===i%2?'correct':answers[i]>=0?'retry':'unanswered'])}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(file,null,2)],{type:'application/json'}));a.download='Graph-Lab-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 const opts=d.cols.map((c,i)=><option key={i} value={i}>{c}</option>)
 return <div className="lab" hidden={!open} role="region" aria-label="Learning Lab">
 <div className="app-menu-bar lab-menu" ref={bar} role="navigation" aria-label="Learning Lab menu" onClick={e=>{if((e.target as Element).closest('button'))collapse()}}>
 <button className="labentry" onClick={leave}>Graph Editor</button>
 <details name="lab-menu" className="app-menu-item"><summary>File</summary>
 <div className="app-menu-dropdown"><button onClick={report}>Export JSON</button><button onClick={printLab}>Print / PDF</button></div></details>
 <details name="lab-menu" className="app-menu-item"><summary>Tools</summary>
 <div className="app-menu-dropdown">
 <button onClick={()=>manual(m.best)}>Fit regression line</button>
 <button disabled={!rate||!m.sx||bad||n>=limit} onClick={()=>run(!running)}>{running?'Pause descent':'Run descent'}</button>
 <button onClick={reset}>Reset descent</button>
 <button onClick={clear}>Restore dataset</button>
 </div></details>
 <details name="lab-menu" className="app-menu-item"><summary>View</summary>
 <div className="app-menu-dropdown">
 <button onClick={()=>jump('header')}>Lessons and data</button>
 <button onClick={()=>jump('.grid')}>Graphs</button>
 <button onClick={()=>jump('.results')}>Model comparison</button>
 <button onClick={()=>jump('.lesson')}>Knowledge check</button>
 <button onClick={()=>toggle(!show)}>{show?'Hide residuals':'Show residuals'}</button>
 </div></details>
 <button className="app-menu-button" title="Save experiment as JSON" onClick={report}>Save</button>
 <button className="app-menu-button" title="Exit Learning Lab" onClick={leave}>Exit</button>
 </div>
 <header><div className="brand"><span className="brand-mark">G</span><div><h1>Graph Workspace</h1><p>Learning Lab</p></div></div></header>
 <article><div className="heading"><div><small>STATISTICS & MACHINE LEARNING</small><h1>{L[0]}</h1></div><b>{done} / 6 checks passed</b></div>
 <nav>{lessons.map(([name],i)=><button key={name} aria-pressed={lesson===i} onClick={()=>setLesson(i)}>{answers[i]===i%2?'✓ ':i+1+'. '}{name}</button>)}</nav>
 <section className="inputs"><label>Dataset<select value={id} onChange={e=>{choose(+e.target.value);X(0);Y(1);clear()}}>{datasets.map((s,i)=><option key={s.name} value={i}>{s.name}</option>)}</select></label>
 <label>X axis<select value={x} onChange={e=>{if(+e.target.value===y)Y(x);X(+e.target.value);clear()}}>{opts}</select></label>
 <label>Y axis<select value={y} onChange={e=>{if(+e.target.value===x)X(y);Y(+e.target.value);clear()}}>{opts}</select></label>
 <label><input type="checkbox" disabled={raw.length<10} checked={split} onChange={()=>{clear();hold(!split)}}/> Hold out every fifth row</label>
 <small>{d.url?<a href={d.url} target="_blank" rel="noreferrer">{d.source}</a>:d.source} · {train.length} training · {test.length} test {raw.length<10?' · Holdout needs 10 rows':''} {outlier||scale!==1||flip?' · Modified exercise data':''}</small></section>
 <div className="grid">
 <section><div className="heading"><h2>Regression fit</h2><b>ŷ = {fmt(slope)}x {intercept<0?'−':'+'} {fmt(Math.abs(intercept))}</b></div>
 <div className="legend">● Training {split&&<span style={{color:'#d94f30'}}>● Test</span>} <b style={{color:'#7a4f9a'}}>━ Current</b> <b>┄ Best fit</b> <label><input type="checkbox" checked={show} onChange={()=>toggle(!show)}/> Residuals</label></div>
 <Scatter {...{train,test,m,line,labels,lesson,show}}/>
 <div className="metrics">{[['Mean',m.cy],['Median',m.median],['Variance',m.sy**2],['Pearson r',m.r]].map(([name,v],i)=><div key={i} style={{color:lesson<2&&i<2?['#7a4f9a','#946400'][i]:undefined}}>{name}<strong>{fmt(+v)}</strong></div>)}</div>
 <div className="controls"><Slider name="Slope" v={slope} min={-3*unit/(m.sx||1)} max={3*unit/(m.sx||1)} set={v=>manual([v*m.sx,intercept+v*m.cx])}/>
 <Slider name="Intercept" v={intercept} min={m.cy-slope*m.cx-unit*4} max={m.cy-slope*m.cx+unit*4} set={v=>manual([line[0],v+slope*m.cx])}/></div>
 <div className="actions"><button onClick={()=>manual(m.best)}>Best fit</button><button onClick={()=>{reset();add(outlier?0:4);hold(false)}}>{outlier?'Remove outlier':'Add outlier'}</button><button onClick={()=>{reset();reverse(!flip);hold(false)}}>{flip?'Restore sign':'Reverse Y'}</button><button onClick={clear}>Restore data</button></div>
 {outlier>0&&<Slider name="Outlier height (SD)" min={2} max={12} v={outlier} set={v=>{reset();add(v)}}/>}
 {lesson===1&&<Slider name="Spread multiplier" min={.5} max={3} v={scale} set={v=>{reset();spread(v);hold(false)}}/>}
 {!m.sx&&<p>Constant X. Showing the mean baseline. Choose a varying X to fit a slope.</p>}
 </section>
 <section><div className="heading"><h2>Loss surface</h2><b>Step {n} / {limit}</b></div>
 {m.sx?<Bowl path={path} m={m}/>:<p>Surface unavailable for constant X.</p>}
 <small>ŷ = αz + β, where z = (x − training mean) / training SD.</small>
 <div className="controls"><label>Learning rate<input type="number" min="0" max="2" step="any" value={rate} onChange={e=>{run(false);speed(Math.min(2,Math.max(0,+e.target.value)))}}/></label>
 <label>Iterations<input type="number" min="1" max="500" value={limit} onChange={e=>{run(false);cap(Math.min(500,Math.max(0,Math.floor(+e.target.value))))}}/></label></div>
 <div className="actions"><button className="primary" disabled={!rate||!m.sx||bad||n>=limit} onClick={()=>run(!running)}>{running?'Pause':'Run'}</button><button disabled={!rate||running||!m.sx||bad||n>=limit} onClick={step}>Step</button><button onClick={reset}>Reset</button></div>
 <small>Run starts at the current line. Reset restores the preset line.</small>
 <div className="heading"><h3>MSE history</h3><b>{fmt(loss[n])}</b></div>
 <svg viewBox="0 0 360 60" aria-label="MSE over iterations"><path d="M1 1V58H359" stroke="#adbdd1" fill="none"/><polyline points={loss.map((v,i)=>[2+i*355/(n||1),57-54*v/peak].join(',')).join(' ')} fill="none" stroke="#28666e" strokeWidth="2.4"/></svg>
 <small>{bad?'Stopped for divergence. Reset and reduce the rate.':rate>=1?'At this rate the loss can oscillate or diverge.':'Initial MSE '+fmt(loss[0])+' · Current '+fmt(loss[n])}</small>
 </section></div>
 <section className="results"><h2>Model comparison</h2><div><table><thead><tr>{['Line / sample',...metricNames].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{stats.map(([title,...row])=><tr key={title}><th>{title}</th>{row.map((v,i)=><td key={i}>{fmt(+v)}</td>)}</tr>)}</tbody></table></div>
 <small>Initial is the first line of this run. Previous is the line before a manual change. Test uses the current line on held-out rows. R² is undefined for a constant response. A fixed split can reflect row order. Test errors here are illustrative.</small></section>
 <section className="lesson"><div><h2>{lesson+1}. {L[0]}</h2><p>{L[1]}</p><b>{L[2]}</b><p>{L[3]}</p></div>
 <div><small>KNOWLEDGE CHECK</small><h3>{L[4]}</h3>{L.slice(5,7).map((v,i)=><button key={v} aria-pressed={answers[lesson]===i} onClick={()=>score(i)}>{v}</button>)}<p role="status">{answers[lesson]>=0?(answers[lesson]===lesson%2?'Correct. ':'Try again. ')+L[7]:'Choose an answer to see the reasoning.'}</p></div></section>
 <section className="printOnly"><h2>Learning record</h2>{lessons.map((l,i)=><p key={l[0]}>{l[0]} · {answers[i]===i%2?'Correct':answers[i]>=0?'Retry':'Unanswered'}</p>)}</section>
 <details><summary>Reproduce this fit in Python</summary><p>Export JSON, then run this with NumPy in the same directory. It uses training rows only.</p><pre>{`import json
import numpy as np
with open("Graph-Lab-report.json", encoding="utf8") as f:
    data = json.load(f)
x, y = np.array(data["training"]).T
m, b = np.polyfit(x, y, 1) if x.std() else (0, y.mean())
print("Best slope and intercept", m, b)
for name in ("training", "test"):
    if data[name]:
        u, v = np.array(data[name]).T
        err = data["slope"] * u + data["intercept"] - v
        print(name, "Current MSE", np.mean(err**2))`}</pre></details>
 <footer>Graph Workspace · Learning Lab · Quiz progress stays in this browser. Data edits reset the run and turn off holdout.</footer>
 </article></div>
}

