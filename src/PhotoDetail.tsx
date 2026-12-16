import {useState} from 'react';
import PhotoAlbumViewer from './PhotoAlbumViewer';
import Breadcrumbs from './Breadcrumbs';
import {MobileActions} from './PurchaseMenu';
import {collectorGallery,officialGallery,photoPath,safePhotoLink,collectorAlbumTitle,recommendedAlbums} from './collector-gallery-data';
import PhotoWall from './PhotoWall';
import './collector-gallery.css';
export default function PhotoDetail(){
 const [galleryView,setGalleryView]=useState<'group'|'recommend'>('group');
 const official=location.pathname.startsWith('/stories/official/'),base='/stories/'+(official?'official':'collectors');
 let id='';try{id=decodeURIComponent(location.pathname.slice(base.length+1));}catch{}
 const source=(official?officialGallery:collectorGallery).filter(p=>p.authorized&&!p.locked),photo=source.find(p=>p.id===id);
 const all=[...collectorGallery.map(p=>({p,official:false})),...officialGallery.map(p=>({p,official:true}))].filter(x=>x.p.authorized&&!x.p.locked);
 const group=photo?.groupId?source.filter(p=>p.id!==id&&p.groupId===photo.groupId):[];
 const recommendations=photo?recommendedAlbums(photo,source):[];
 const related=photo?all.filter(x=>x.p!==photo&&x.p.series&&x.p.series!==photo.series).slice(0,8):[];
 return <div className="collector-world"><header className="mf-header"><a href="/">绘屿造物</a><MobileActions/></header><Breadcrumbs path={base} section={photo?collectorAlbumTitle(photo):'影像未收录'}/><main className="photo-detail">{photo?<><p className="collector-eyebrow">{official?'官方影像':'藏家影像'}</p><h1>{collectorAlbumTitle(photo)}</h1><PhotoAlbumViewer key={photo.id} photos={photo.groupId?source.filter(p=>p.groupId===photo.groupId):[photo]} initialId={photo.id}/><section className="photo-detail-info"><h2>{safePhotoLink(photo.profileUrl)?<a href={safePhotoLink(photo.profileUrl)!} target="_blank" rel="noopener noreferrer" aria-label={`在${photo.platform}查看${photo.author}的主页`}>{photo.author}</a>:photo.author}</h2><p>{[photo.platform,photo.publishedAt,photo.series].filter(Boolean).join(' · ')}</p><p>{photo.description}</p>{photo.skinTone&&<p>肤色：{photo.skinTone}</p>}<p>{photo.tags.map(t=><span key={t}>#{t} </span>)}</p><div>{safePhotoLink(photo.postUrl)&&<a href={safePhotoLink(photo.postUrl)!} target="_blank" rel="noopener noreferrer">查看原帖</a>}{safePhotoLink(photo.profileUrl)&&<a href={safePhotoLink(photo.profileUrl)!} target="_blank" rel="noopener noreferrer">创作者主页</a>}</div></section><section><div className="photo-gallery-switch" role="group" aria-label="影像分类"><button type="button" aria-pressed={galleryView==='group'} onClick={()=>setGalleryView('group')}>同组影像</button><button type="button" aria-pressed={galleryView==='recommend'} onClick={()=>setGalleryView('recommend')}>推荐图片</button></div>{galleryView==='group'?(group.length?<PhotoWall photos={group} official={official} groupAlbums={false}/>:<p>暂无其他同组影像。</p>):(recommendations.length?<PhotoWall photos={recommendations} official={official}/>:<p>暂无符合肤色与娃头条件的推荐影像。</p>)}</section>{related.length>0&&<section><h2>探索其他系列</h2><div className="photo-related">{related.map(({p,official:o})=><a key={photoPath(p.id,o)} href={photoPath(p.id,o)}><img src={p.src} alt={p.alt} width={p.width} height={p.height} loading="lazy"/><span>{p.series} · {p.alt}</span></a>)}</div></section>}</>:<><h1>这份影像暂未收录</h1><p>作品可能尚未发布，或链接已失效。</p></>}<a href={base}> 返回{official?'官方拍图':'藏家自拍'}</a></main></div>;
}
