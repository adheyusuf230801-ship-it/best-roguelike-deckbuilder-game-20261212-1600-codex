import {createServer} from 'node:http';
import {createReadStream,statSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('./game/',import.meta.url));
const port=Number(process.argv[process.argv.indexOf('--port')+1])||8080;
const types:Record<string,string>={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.json':'application/json'};
createServer((request,response)=>{
 try{
  const url=new URL(request.url??'/', 'http://localhost');
  const path=decodeURIComponent(url.pathname);
  const file=resolve(root,'.'+(path.endsWith('/')?path+'index.html':path));
  if(!file.startsWith(resolve(root)+sep)){response.writeHead(403).end('Forbidden');return;}
  const st=statSync(file);if(!st.isFile())throw new Error('Not a file');
  response.writeHead(200,{'content-type':types[extname(file)]??'application/octet-stream','content-length':st.size,'cache-control':'no-store'});
  createReadStream(file).pipe(response);
 }catch{response.writeHead(404).end('Not found');}
}).listen(port,'127.0.0.1',()=>console.log(`Ember Ledger: http://localhost:${port}`));
