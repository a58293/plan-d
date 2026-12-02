import {useState} from 'react';
import {createPortal} from 'react-dom';
import JewelryViewer from './JewelryViewer';
import './accessory-showcase.css';
export default function ProductImageViewer({src,images,onClose}:{src:string;images?:readonly string[];onClose:()=>void}){const [index,setIndex]=useState(()=>Math.max(0,images?.indexOf(src)??0));return createPortal(<JewelryViewer key={index} src={images?.[index]||src} name="造型细节" onClose={onClose} onPrevious={images&&images.length>1?()=>setIndex(i=>(i-1+images.length)%images.length):undefined} onNext={images&&images.length>1?()=>setIndex(i=>(i+1)%images.length):undefined}/>,document.body);}