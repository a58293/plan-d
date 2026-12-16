import {readFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import type {Plugin} from 'vite'
import type {CollectorPhoto} from '../src/collector-gallery-data'

export function collectorRelease():Plugin {
 let root='',local=false
 return {
  name:'collector-release', enforce:'pre',
  configResolved(config){root=config.root;local=config.command==='serve'},
  load(id){
   if(!id.endsWith('/src/collector-local-preview.ts'))return
   const read=(file:string)=>{
    const path=resolve(root,file)
    this.addWatchFile(path)
    return JSON.parse(readFileSync(path,'utf8'))
   }
   const states:Record<string,string>=read('collector-release.json')
   const photos:CollectorPhoto[]=read('collector-photos.json')
   const seen=new Set<string>(),imports:string[]=[],rows:string[]=[]
   const asset=(path:string)=>{
    if(!/^\.\/assets\/collectors-[\w-]+\/[\w-]+\.(jpg|webp|png)$/.test(path))throw Error('Invalid collector file '+path)
    if(!existsSync(resolve(root,'src',path)))throw Error('Missing collector file '+path)
    const key='image'+imports.length
    imports.push('import '+key+' from '+JSON.stringify(path+'?url'))
    return key
   }
   for(const p of photos){
    if(p.authorized!==true)continue
    const group=p.groupId||p.id,state=states[group]
    const locked=state==='仅封面'
    if(!locked&&state!=='公开'&&!(local&&state==='本地'))continue
    if(locked&&seen.has(group))continue
    seen.add(group)
    const {src,fullSrc,...info}=p
    const {id,alt,width,height,platform,author,tags,flowers,groupId,authorized}=p
    const data=locked?{id,alt,width,height,platform,author,tags,flowers,groupId,authorized,locked}:info
    const full=!locked&&fullSrc?',fullSrc:'+asset(fullSrc):''
    rows.push('{...'+JSON.stringify(data)+',src:'+asset(src)+full+'}')
   }
   return imports.join('\n')+'\nexport const localCollectorPhotos=['+rows.join(',')+']'
  }
 }
}
