import {flowerGods,flowerGodPath,isPlainNavigation} from './flower-gods-catalog';
import './mobile-series-choice.css';
export default function MobileSeriesChoice({onOpenFeatured}:{onOpenFeatured?:()=>void}){
 return <section id="series" className="mobile-series-choice"><p>角色与系列</p><h2>花神卷</h2><p>循花而行，遇见每一位花神。</p><nav aria-label="选择花神">{flowerGods.map((god,i)=><a key={god.slug} href={flowerGodPath(god)} onClick={event=>{if(i===0&&onOpenFeatured&&isPlainNavigation(event)){event.preventDefault();onOpenFeatured()}}}><img src={god.avatar} width="112" height="112" alt="" loading="lazy"/><strong>{god.name}</strong><small>{god.flower}</small></a>)}</nav></section>;
}