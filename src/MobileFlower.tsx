import ProductImageViewer from './ProductImageViewer';
import ServiceContact from './ServiceContact';
import CharacterEntrance from './CharacterEntrance';
import {useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {requiredImage, detailImage, type MediaId} from './media-library';
import MobileStoryReader from './MobileStoryReader';
import {VerificationConsole} from './VerifyPage';
import {MobileActions} from './PurchaseMenu';
import {jingxinProductInfo} from './jingxin-product-info';
import './mobile-flower.css';
import Breadcrumbs from './Breadcrumbs';
import {officialInfo, verificationIsLive} from './official-info';
import {commerce} from './commerce';
import {detailAccessoryHref,jingxinDetailLinks} from './jingxin-detail-links';
import './jingxin-detail-links.css';

type Item = {key: string; title: string; position: string; scale: number; description: string};
type Props = {details: Item[]; pieces: Item[]; onBack?: () => void};
const detailIds: Record<string, MediaId> = {face:'detailFace', headdress:'detailHeaddress', ornament:'detailOrnament', dress:'detailDress'};
const pieceIds: Record<string, MediaId> = {veil:'pieceVeil', cape:'pieceCape', waist:'pieceWaist', skirt:'pieceSkirt', train:'pieceTrain'};

export function ImageViewer(props:{src:string;images?:readonly string[];onClose:()=>void}){return <ProductImageViewer {...props}/>;}

export default function MobileFlower({details, pieces, onBack}:Props) {

  const [detail,setDetail]=useState(() => Math.max(0,details.findIndex(item => item.key === new URLSearchParams(window.location.search).get('detail'))));
  const [piece,setPiece]=useState(-1);
  const [viewer,setViewer]=useState(false);
  const [productInfoOpen,setProductInfoOpen]=useState(false);
  const [section,setSection]=useState('intro');
  const root=useRef<HTMLElement>(null);
  const item=detail===3&&piece>=0?pieces[piece]:details[detail];
  const media=detailImage(detail===3&&piece>=0?pieceIds[item.key]:detailIds[item.key],item.position,item.scale);
  useEffect(()=>{
    document.body.classList.add('mobile-reading');
    const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting)setSection(entry.target.id);},{rootMargin:'-15% 0px -65% 0px'});
    root.current?.querySelectorAll('section[id]').forEach(node=>observer.observe(node));
    return()=>{observer.disconnect();document.body.classList.remove('mobile-reading');};
  },[]);
  useEffect(()=>{
    const target=window.location.hash==='#gallery'?'gallery':window.location.hash==='#details'?'detail':null;
    if(!target)return;
    const frame=window.requestAnimationFrame(()=>document.getElementById(target)?.scrollIntoView({block:'start'}));
    return()=>window.cancelAnimationFrame(frame);
  },[]);
  return <main className="mf-page" ref={root}>
    <header className="mf-header"><a href="/series/flower-gods" onClick={e=>{if(onBack){e.preventDefault();onBack();}}}> 花神卷</a><MobileActions currentSlug="jingxin"/></header>
    <Breadcrumbs path="/series/flower-gods/jingxin" section={({'intro':'登场','detail':'细节','gallery':'官图','info':'产品信息','auth':'核验'} as Record<string,string>)[section]}/>
    <nav className="mf-nav" aria-label="角色内容">{[['intro','角色介绍'],['detail','造型细节'],['gallery','故事图册'],['auth','防伪核验']].map(([id,label])=><a key={id} href={'#'+id} aria-current={section===id?'location':undefined}>{label}</a>)}</nav>
    <section id="intro" className="mf-intro"><CharacterEntrance mobile onProductInfo={()=>setProductInfoOpen(true)}/></section>
    <section id="detail"><p className="mf-kicker">造型细节</p><h2>造型细节</h2><p>选择部位，点开图片可放大查看。</p>
      <div className="mf-options" aria-label="造型部位">{details.map((value,index)=><button key={value.key} aria-pressed={detail===index} onClick={()=>{setDetail(index);setPiece(-1);}}>{value.title}</button>)}</div>
      {detail===3&&<div className="mf-options mf-pieces" aria-label="衣装部件"><button aria-pressed={piece===-1} onClick={()=>setPiece(-1)}>全套上身</button>{pieces.map((value,index)=><button key={value.key} aria-pressed={piece===index} onClick={()=>setPiece(index)}>{value.title}</button>)}</div>}
      <button className="mf-detail-image" aria-label={'放大查看'+item.title} onClick={()=>setViewer(true)}><img src={media.src} alt={item.title} loading="lazy" decoding="async" style={{transform:`scale(${media.scale})`,transformOrigin:media.position}}/><span>放大查看 ＋</span></button>
      <h3>{item.title}</h3><p>{item.description}</p>
      <div className="detail-related-links" aria-label="查看镜昕的相关造物"><span>继续看她的造物</span>{jingxinDetailLinks[details[detail].key]?.map(link=><a key={link.kind} href={detailAccessoryHref(link.kind,details[detail].key)}>{link.label}</a>)}</div>
    </section>
    <section id="gallery"><p className="mf-kicker">镜昕 · 故事图册</p><h2>镜昕的故事</h2><p className="mf-story-desktop-note">使用电脑浏览，可获得更完整的故事体验。</p><MobileStoryReader /></section>
    <section id="auth" className="mf-auth"><p className="mf-kicker">官方核验</p><h2>防伪核验</h2><p>{verificationIsLive ? '请准备娃证编号与购买时的淘宝订单号。' : '正式核验暂未开放；以下只展示虚构样例，请勿提交真实订单信息。'}</p><VerificationConsole /></section>
    <footer className="mf-footer">绘屿造物</footer>
    {viewer&&<ImageViewer src={media.src} onClose={()=>setViewer(false)} />}
    {productInfoOpen&&createPortal(<div className="mf-product-overlay" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setProductInfoOpen(false);}}><section className="mf-product-sheet" role="dialog" aria-modal="true" aria-labelledby="mf-product-title"><button className="mf-product-close" type="button" aria-label="关闭产品信息" onClick={()=>setProductInfoOpen(false)}>×</button><p className="mf-kicker">荷花女神 · 作品 01</p><h2 id="mf-product-title">镜昕产品信息</h2><p>实际购买内容以付款前商品页面及订单确认的信息为准；预定商品的《云笺》会再次列明订单内容。</p><dl>{jingxinProductInfo.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><p className="mf-product-contact"><ServiceContact/><br/>{officialInfo.serviceHours}</p>{commerce.featuredProductUrl&&<a className="mf-product-buy" href={commerce.featuredProductUrl} target="_blank" rel="noopener noreferrer">前往淘宝购买</a>}</section></div>,document.body)}
  </main>;
}


