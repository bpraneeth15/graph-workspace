import {build} from 'vite'
import fs from 'node:fs'
let {output}=await build({build:{write:false,rollupOptions:{output:{inlineDynamicImports:true}}}})
let js=output.find(f=>f.type==='chunk').code,css=output.find(f=>f.fileName.endsWith('.css')).source
fs.writeFileSync('../GraphWorkspace.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Graph Workspace | Learning Lab</title><style>'+css+'</style><body><div id="root"></div><script type="module">'+js.replace(/<\/script/gi,'<\\/script')+'</script></body></html>')

