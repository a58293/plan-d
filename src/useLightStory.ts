import {useSyncExternalStore} from 'react';

// Include landscape phones without changing the rest of the site's layout.
const lightStory=window.matchMedia('(max-width: 700px), (pointer: coarse) and (max-height: 600px)');
function subscribe(update:()=>void){
  if(lightStory.addEventListener){
    lightStory.addEventListener('change',update);
    return ()=>lightStory.removeEventListener('change',update);
  }
  lightStory.addListener(update);
  return ()=>lightStory.removeListener(update);
}
export function useLightStory(){
  return useSyncExternalStore(subscribe,()=>lightStory.matches);
}
