import {useLayoutEffect,useRef,useState} from 'react';
import {photoPath,type CollectorPhoto} from './collector-gallery-data';
// Deterministic shortest-column placement: appending photos never rearranges earlier ones.
export default function PhotoWall({photos,official=false,groupAlbums=true}:{photos:CollectorPhoto[];official?:boolean;groupAlbums?:boolean}){
 const root=useRef<HTMLDivElement>(null),[width,setWidth]=useState(0);
 useLayoutEffect(()=>{const el=root.current;if(!el)return;const observer=new ResizeObserver(()=>setWidth(el.clientWidth));setWidth(el.clientWidth);observer.observe(el);return()=>observer.disconnect();},[]);
 const seen=new Set<string>(); const visible=groupAlbums?photos.filter(p=>{const key=p.groupId||p.id;if(seen.has(key))return false;seen.add(key);return true}):photos;
 const columns=width<600?2:Math.max(2,Math.floor((width+18)/258)),gap=width<600?12:18,unit=(width-gap*(columns-1))/columns;
 const heights=Array.from({length:columns},()=>0);
 const cards=visible.map((photo)=>{
  const span=1;
  let column=0,top=Infinity;
  for(let c=0;c<=columns-span;c++){const y=Math.max(...heights.slice(c,c+span));if(y<top){top=y;column=c;}}
  const w=unit*span+gap*(span-1),h=w*Math.max(.1,photo.height/Math.max(1,photo.width));
  // Touch credit occupies reserved space, so subsequent image positions remain stable.
  const credit=0;
  for(let c=column;c<column+span;c++)heights[c]=top+h+credit+gap;
  return {photo,style:{left:column*(unit+gap),top,width:w,height:h+credit},h};
 });
 return <div ref={root} className="photo-wall" style={{height:photos.length?Math.max(...heights):0}}>{width>0&&cards.map(({photo:p,style,h})=><article key={p.id} data-photo={p.id} style={style}><a href={p.locked?undefined:photoPath(p.id,official)} aria-disabled={p.locked} aria-label={p.locked?'仅封面，待公开': '查看影像：'+p.alt}><img src={p.src} alt={p.alt} width={p.width} height={p.height} style={{height:h}} loading="lazy"/><div className="photo-wall-credit"><strong>{p.author}</strong><span>{[p.platform,p.publishedAt].filter(Boolean).join(' · ')}</span></div><span className="photo-role-tag">{p.locked?"待公开":p.tags[0]}</span></a></article>)}</div>;
}
