import {cpSync,existsSync,mkdirSync,writeFileSync,lstatSync,readdirSync,openSync,readSync,closeSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildDossier,DossierError,DOSSIER_MAX_BYTES,DOSSIER_MAX_IMAGES,GAME_PATH_MAX_BYTES,INDEX_HTML_MAX_BYTES,type DossierCaps} from './vendor/makefun-game.ts';
const source=fileURLToPath(new URL('.',import.meta.url));
const output=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const caps:DossierCaps={text_max_bytes:163840,screenshots:{max:4,max_bytes:262144},game_max_files:993,game_max_bytes:50331648,game_path_max_bytes:1000};
mkdirSync(output,{recursive:true});
cpSync(join(source,'game'),join(output,'game'),{recursive:true});
mkdirSync(join(output,'screenshots'),{recursive:true});
if(existsSync(join(source,'screenshots')))cpSync(join(source,'screenshots'),join(output,'screenshots'),{recursive:true});
try{writeFileSync(join(output,'dossier.json'),buildDossier(output,caps));}
catch(error){if(!(error instanceof DossierError))throw error;console.error(refusalReport(output,'game',caps,error));process.exitCode=1;}

// Complete refusal audit: enumerate every cap or file refusal, not only the first.
function dossierRefusals(dir:string,root:'game'|'app',limits:DossierCaps):string[]{
 const failures:string[]=[];
 const number=(n:number)=>n.toLocaleString('en-US');
 const cap=(key:string)=>(limits as unknown as Record<string,number>)[`${root}_${key}`];
 const directory=(path:string)=>{try{return lstatSync(path).isDirectory();}catch{return false;}};
 const listing=(path:string,shown:string)=>{try{return readdirSync(path,{withFileTypes:true});}catch{failures.push(`dossier: ${shown} cannot be read`);return [];}};
 const tree=join(dir,root),maxEntries=cap('max_files')??Infinity,maxBytes=cap('max_bytes')??Infinity,maxPath=cap('path_max_bytes')??GAME_PATH_MAX_BYTES;
 if(!directory(tree))failures.push(`dossier: ${root}/ is missing or not a directory (it is a directory of static files, its index.html at its root)`);
 else{
  const files:{path:string,bytes:number}[]=[],directories:string[]=[],longPaths:string[]=[];
  const under=new Map<string,number>();let entries=0;
  const pending=[''];
  while(pending.length){
   const rel=pending.pop()!;
   for(const entry of listing(join(tree,rel),`${root}/${rel}${rel?'/':''}`)){
    const path=rel?`${rel}/${entry.name}`:entry.name;
    const length=Buffer.byteLength(path);if(length>maxPath)longPaths.push(`dossier cap: ${root}/${path} is a path of ${number(length)} bytes (max ${number(maxPath)})`);
    entries++;const top=path.split('/')[0]!,stat=lstatSync(join(tree,path));
    if(stat.isDirectory()){directories.push(path);pending.push(path);}
    else if(stat.isFile())files.push({path,bytes:stat.size});
    else failures.push(`dossier: ${root}/${path} is a symbolic link or special file (${root}/ holds plain files and directories only)`);
    if(rel)under.set(top,(under.get(top)??0)+1);
   }
  }
  failures.push(...longPaths.slice(0,5));
  if(longPaths.length>5)failures.push(`dossier cap: ... and ${number(longPaths.length-5)} more paths under ${root}/ over ${number(maxPath)} bytes`);
  if(entries>maxEntries){const most=[...under].sort((a,b)=>b[1]-a[1]).slice(0,3).map(([top,count])=>`${root}/${top}/ (${number(count)})`);failures.push(`dossier cap: ${root}/ has ${number(entries)} files and directories (max ${number(maxEntries)})${most.length?`; the most in ${most.join(', ')}`:''}`);}
  const total=files.reduce((sum,f)=>sum+f.bytes,0);
  if(total>maxBytes){const largest=[...files].sort((a,b)=>b.bytes-a.bytes).slice(0,3).map(f=>`${root}/${f.path} (${number(f.bytes)} bytes)`);failures.push(`dossier cap: ${root}/'s files come to ${number(total)} bytes (max ${number(maxBytes)}); the largest: ${largest.join(', ')}`);}
  const index=files.find(f=>f.path==='index.html');
  if(directories.includes('index.html'))failures.push(`dossier: ${root}/index.html is a directory, not the page`);
  else if(!index)failures.push(`dossier: ${root}/index.html is missing (the page a browser opens, at ${root}/'s root)`);
  else if(index.bytes>INDEX_HTML_MAX_BYTES)failures.push(`dossier cap: ${root}/index.html is ${number(index.bytes)} bytes (max ${number(INDEX_HTML_MAX_BYTES)})`);
 }
 const shots=join(dir,'screenshots'),maxShots=Math.min(limits.screenshots?.max??DOSSIER_MAX_IMAGES,DOSSIER_MAX_IMAGES),maxShotBytes=Math.min(limits.screenshots?.max_bytes??DOSSIER_MAX_BYTES,DOSSIER_MAX_BYTES);
 if(!directory(shots))failures.push('dossier: screenshots/ is missing or not a directory (it holds your PNG or JPEG screenshots, the first by name the cover)');
 else{
  const names=listing(shots,'screenshots/').filter(f=>f.isFile()&&!f.name.startsWith('.')).map(f=>f.name).sort();
  if(!names.length)failures.push('dossier: screenshots/ holds no image (the first by name is the cover)');
  if(names.length>maxShots)failures.push(`dossier cap: screenshots/ has ${number(names.length)} files (max ${number(maxShots)}): ${names.join(', ')}`);
  const png=Buffer.from([137,80,78,71,13,10,26,10]);
  for(const name of names){
   const path=join(shots,name);
   if(!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name))failures.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
   const size=lstatSync(path).size;
   if(size>maxShotBytes)failures.push(`dossier cap: screenshots/${name} is ${number(size)} bytes (max ${number(maxShotBytes)})`);
   const head=Buffer.alloc(8),fd=openSync(path,'r');try{readSync(fd,head,0,8,0);}finally{closeSync(fd);}
   if(!head.equals(png)&&!(head[0]===255&&head[1]===216&&head[2]===255))failures.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG (screenshots/ holds only the images: keep a file such as shots.json beside it)`);
  }
 }
 return failures;
}
function refusalReport(dir:string,root:'game'|'app',limits:DossierCaps,error:Error):string{
 let failures:string[]=[];
 try{failures=dossierRefusals(dir,root,limits);}catch{/* Preserve the original refusal if files change during the audit. */}
 if(!failures.length)return `main.ts: no dossier.json written: ${error.message}`;
 return [`main.ts: no dossier.json written: buildDossier refuses this entry (${failures.length===1?'1 reason':`${failures.length} reasons`}):`,...failures.map(f=>`  ${f}`),`(buildDossier stopped at the first it met: ${error.message})`].join('\n');
}
