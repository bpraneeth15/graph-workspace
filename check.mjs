import {analyze} from './src/model.ts'
import assert from 'node:assert/strict'
import data from './src/data.json' with {type:'json'}
const close=(a,b)=>assert(Math.abs(a-b)<1e-7,[a,b].join(' vs '))
let m=analyze([[1,2],[2,4],[3,6]])
close(m.r,1);close(m.median,4);close(m.predict(m.best,4),8)
;[56,56/3,Math.sqrt(56/3),4,-6].forEach((x,i)=>close(m.metrics([0,0])[i],x))
close(m.metrics(m.step([0,0],.5))[0],0)
assert(m.metrics(m.step([0,0],1.2))[0]>56)
assert(Number.isNaN(analyze([[1,2],[1,3]]).r))
assert(Number.isNaN(analyze([[1,2],[2,2]]).metrics([0,2])[4]))
for(let d of data)for(let i in d.cols)for(let j in d.cols)if(i!==j){
 const rows=d.rows.map(r=>[r[i],r[j]]),m=analyze(rows)
 let line=[0,0]
 for(let k=0;k<120;k++)line=m.step(line,.12)
 close(line[0],m.best[0]);close(line[1],m.best[1])
 assert(m.metrics(m.best)[0]<=m.metrics([0,0])[0]+1e-6)
}
console.log('Model checks passed')
