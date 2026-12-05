import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {handleApi} from '../server/handler.js';
const root=resolve(import.meta.dirname,'../web');
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{
try{const url=new URL(req.url,'http://127.0.0.1:4173');
if(url.pathname.startsWith('/api/')){let body='';for await(const c of req){body+=c;if(body.length>32768){res.writeHead(413);res.end();return;}}const response=await handleApi(new Request(url,{method:req.method,headers:req.headers,...(['GET','HEAD'].includes(req.method)?{}:{body})}));res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));return;}
let name=decodeURIComponent(url.pathname);if(['/', '/demo/','/demo'].includes(name))name='/index.html';const file=resolve(root,'.'+name);if(!file.startsWith(root+'/')){res.writeHead(403);res.end();return;}const data=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(req.method==='HEAD'?null:data);
}catch{res.writeHead(404);res.end('Not found');}});
server.listen(4173,'127.0.0.1',()=>console.log('AIPTI preview: http://127.0.0.1:4173'));
