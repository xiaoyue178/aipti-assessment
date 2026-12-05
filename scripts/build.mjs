import {readFile,writeFile,mkdir,readdir,rm} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {createHash} from 'node:crypto';

const root=resolve(import.meta.dirname,'..');
const sourceNames=['model.js','questions.js','assessment.js','handler.js'];
let source='// Generated Worker ESM. Edit server/ and web/, then run npm run build.\n';
for(const name of sourceNames){let text=await readFile(resolve(root,'server',name),'utf8');text=text.replace(/^import .*;\s*$/gm,'').replace(/\bexport (?=(?:const|function|async function))/g,'');source+=text+'\n';}
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.svg':'image/svg+xml'};
const files={};
async function walk(dir,prefix=''){for(const e of await readdir(dir,{withFileTypes:true})){const relative=prefix+'/'+e.name;if(e.isDirectory())await walk(resolve(dir,e.name),relative);else{const data=await readFile(resolve(dir,e.name));files[relative]={body:data.toString('base64'),type:mime[extname(e.name)]||'application/octet-stream',etag:'"'+createHash('sha256').update(data).digest('hex').slice(0,20)+'"'};}}}
await walk(resolve(root,'web'));
source+='\nconst assets='+JSON.stringify(files)+';\n';
source+=`export default {async fetch(request){
const url=new URL(request.url);
if(url.pathname.startsWith('/api/'))return handleApi(request);
if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});
const path=['/','/demo','/demo/'].includes(url.pathname)?'/index.html':url.pathname;
const asset=assets[path];if(!asset)return new Response('Page not found',{status:404});
const headers={'Content-Type':asset.type,'Cache-Control':'no-cache','ETag':asset.etag,'X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'self' https://chatgpt.com https://*.chatgpt.com"};
if(request.headers.get('If-None-Match')===asset.etag)return new Response(null,{status:304,headers});
const bytes=request.method==='HEAD'?null:Uint8Array.from(atob(asset.body),c=>c.charCodeAt(0));
return new Response(bytes,{headers});}};\n`;
await mkdir(resolve(root,'worker'),{recursive:true});await writeFile(resolve(root,'worker/index.js'),source);
await rm(resolve(root,'dist'),{recursive:true,force:true});await mkdir(resolve(root,'dist/server'),{recursive:true});
await writeFile(resolve(root,'dist/server/index.js'),source);
console.log('Built Worker ESM with '+Object.keys(files).length+' embedded assets and server-side scoring.');
