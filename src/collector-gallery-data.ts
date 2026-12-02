import {localCollectorPhotos} from './collector-local-preview';
import {requiredImage} from './media-library';
export type CollectorPhoto={id:string;src:string;fullSrc?:string;alt:string;width:number;height:number;product?:string;skinTone?:string;platform:string;author:string;profileUrl?:string;publishedAt?:string;postUrl?:string;series?:string;groupId?:string;description?:string;tags:string[];flowers:string[];authorized:boolean};
// Publish only images whose display permission and attribution have been confirmed.
export const collectorGallery:CollectorPhoto[]=['localhost','127.0.0.1'].includes(location.hostname)?localCollectorPhotos:[];
export const officialGallery:CollectorPhoto[]=[];
export function photoPath(id:string,official=false){return '/stories/'+(official?'official':'collectors')+'/'+encodeURIComponent(id);}
export function safePhotoLink(url?:string){try{return url&&new URL(url).protocol==='https:'?url:null;}catch{return null;}}
// Each entry must be a separate transparent flower, not a complete background.
// Reuse homepage relief assets. CSS viewports select a flower cluster without
// editing the source or repeating the complete two-sided background.
export const flowerSprites:Record<string,{src:string;size:string;position:string}>={
 lotus:{src:requiredImage('lotusRelief'),size:'420% auto',position:'0% 73%'},
};
export function flowerAllocation(weights:Record<string,number>,count=18):string[]{
 const entries=Object.entries(weights).filter(([,n])=>n>0).sort(([a],[b])=>a.localeCompare(b));
 const total=entries.reduce((n,[,v])=>n+v,0);if(!total)return [];
 const quotas=entries.map(([key,n])=>({key,value:n/total*count,slots:Math.floor(n/total*count)}));
 let left=count-quotas.reduce((n,q)=>n+q.slots,0);
 for(const q of [...quotas].sort((a,b)=>(b.value-b.slots)-(a.value-a.slots))){if(left--<=0)break;q.slots++;}
 return quotas.flatMap(q=>Array(q.slots).fill(q.key));
}

export function collectorAlbumTitle(photo:CollectorPhoto){return photo.author+'的'+(photo.product||photo.tags[0]||'作品');}

export function albumCovers(photos:CollectorPhoto[]){const seen=new Set<string>();return photos.filter(p=>{const key=p.groupId||p.id;if(seen.has(key))return false;seen.add(key);return true})}

/** Recommend other albums by known head and skin tone, without guessing missing fields. */
export function recommendedAlbums(current:CollectorPhoto,photos:CollectorPhoto[],limit=12){
 const rank=(p:CollectorPhoto)=>{
  const head=Boolean(current.product&&p.product&&current.product===p.product);
  const skin=Boolean(current.skinTone&&p.skinTone&&current.skinTone===p.skinTone);
  if(head&&skin)return 0;
  if(head&&current.skinTone&&p.skinTone&&current.skinTone!==p.skinTone)return 1;
  if(skin&&current.product&&p.product&&current.product!==p.product)return 2;
  return 3;
 };
 return albumCovers(photos.filter(p=>p.authorized&&p.id!==current.id&&(!current.groupId||p.groupId!==current.groupId)))
  .map((p,index)=>({p,index,rank:rank(p)})).filter(item=>item.rank<3)
  .sort((a,b)=>a.rank-b.rank||a.index-b.index).slice(0,limit).map(item=>item.p);
}