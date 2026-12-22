// usage: WORK=<dir> node render.mjs <outdir> <width> <subframes> [frame,frame,... | all] [workers]
import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';
const {chromium}=createRequire(import.meta.url)('playwright');
const [out,w='1920',sub='6',fr='all',nw='2']=process.argv.slice(2),work=process.env.WORK,here=import.meta.dirname;fs.mkdirSync(out,{recursive:true});
const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.jpg':'image/jpeg','.png':'image/png'};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);const f=u.startsWith('/nm/')?path.join(work,'node_modules',u.slice(4)):u.startsWith('/live/')?path.join(work,u):path.join(here,u==='/'?'index.html':u);
 fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0);
const port=srv.address().port,list=fr==='all'?[...Array(192).keys()]:fr.split(',').map(Number);
await Promise.all([...Array(+nw)].map(async(_,k)=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.setDefaultTimeout(0);
 p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,900)));p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto(`http://localhost:${port}/?w=${w}&sub=${sub}`);await p.waitForFunction('window.ready',null,{timeout:120000});
 while(list.length){const f=list.shift(),t=Date.now(),d=await p.evaluate(f=>window.renderFrame(f),f);fs.writeFileSync(`${out}/${String(f).padStart(4,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'));console.log(f,Date.now()-t)}await b.close()}));srv.close();
