import {useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import storyText from './stories/jingxin.txt?raw';
import {requiredImage} from './media-library';
import './mobile-story-reader.css';

const storyTitle='泥沼生花，水月照心';
const chapters=storyText.trim().replaceAll('\r\n','\n').split(/\n\n(?=第)/).map(chunk=>{
 const [intro,...parts]=chunk.split('\n\n');
 return {title:intro.replace('\n','　'),shots:parts.map(part=>{
  const [cue,...body]=part.split('\n');
  return {id:cue.slice(1,3),body};
 })};
});
const images = [
  {src:requiredImage('jingxinConcept'), alt:'镜昕原画'},
  {src:'/story-experiences/assets/moon-scene.webp', alt:'镜昕与水月的故事画面'},
  {src:requiredImage('jingxinPortrait'), alt:'镜昕作品完整造型'},
];

export default function MobileStoryReader() {
  const [page,setPage] = useState(0);
  const [imageState,setImageState] = useState<'loading'|'ready'|'error'>('loading');
  const [viewerOpen,setViewerOpen] = useState(false);
  const touchStart = useRef<number | null>(null);
  const move = (step:number) => {
    const next=Math.max(0,Math.min(images.length-1,page+step));
    if(next===page)return;
    setImageState('loading');
    setPage(next);
  };
  useEffect(()=>{
    if(!viewerOpen)return;
    const previous=document.body.style.overflow;
    document.body.style.overflow='hidden';
    return()=>{document.body.style.overflow=previous;};
  },[viewerOpen]);
  return <div className="mobile-story-reader" aria-label="镜昕故事图册">
    <div className="mobile-story-book" onTouchStart={event=>{touchStart.current=event.changedTouches[0]?.clientX ?? null;}} onTouchEnd={event=>{
      if (touchStart.current===null) return;
      const distance=(event.changedTouches[0]?.clientX ?? touchStart.current)-touchStart.current;
      if (Math.abs(distance)>45) move(distance<0?1:-1);
      touchStart.current=null;
    }}>
      {imageState==='loading'&&<div className="mobile-story-loading" role="status"><i/><span>正在展开这一页</span></div>}
      {imageState==='error'?<div className="mobile-story-error"><p>这一页暂时未能载入</p><button type="button" onClick={()=>setImageState('loading')}>重新载入</button></div>:<button type="button" className="mobile-story-image-button" aria-label={'点按放大查看：'+images[page].alt} onClick={()=>setViewerOpen(true)}><img key={images[page].src} src={images[page].src} alt={images[page].alt} loading="eager" decoding="async" draggable={false} onLoad={()=>setImageState('ready')} onError={()=>setImageState('error')}/><span>点按放大查看</span></button>}
    </div>
    <div className="mobile-story-controls" aria-label="图册翻页">
      <button type="button" onClick={()=>move(-1)} disabled={page===0}>上一页</button>
      <span aria-live="polite">{String(page+1).padStart(2,'0')} / {String(images.length).padStart(2,'0')}</span>
      <button type="button" onClick={()=>move(1)} disabled={page===images.length-1}>下一页</button>
    </div>
    <p className="mobile-story-hint">左右轻扫，也可以翻页</p>
    <details className="mobile-story-fulltext">
      <summary>阅读故事全文</summary>
      <div className="mobile-story-pages">
        <h3>{storyTitle}</h3>
        {chapters.map((chapter,index) => <section className="mobile-story-chapter" key={chapter.title} aria-labelledby={`mobile-story-chapter-${index}`}>
          <h4 id={`mobile-story-chapter-${index}`}>{chapter.title}</h4>
          {chapter.shots.map(shot=><div key={shot.id} data-slot={shot.id}>
            {shot.id==='09'?<img src={images[1].src} alt="静水无言" loading="lazy" style={{width:'100%',height:'auto'}}/>:shot.body.map((line,n)=><p key={n}>{line}</p>)}
          </div>)}
        </section>)}
      </div>
    </details>
    {viewerOpen&&createPortal(<div className="mobile-story-viewer" role="dialog" aria-modal="true" aria-label={images[page].alt} onClick={()=>setViewerOpen(false)}><button type="button" onClick={()=>setViewerOpen(false)}>关闭</button><img src={images[page].src} alt={images[page].alt}/></div>,document.body)}
  </div>;
}
