import {useState} from 'react';
import AnimeVault from './App';
import Dashboard from './life/Dashboard';
const isAnime=()=>new URLSearchParams(window.location.search).get('view')==='anime';
export default function PersonalApp(){const [anime,setAnime]=useState(isAnime);const setView=(next:boolean)=>{const url=new URL(window.location.href);if(next)url.searchParams.set('view','anime');else url.searchParams.delete('view');window.history.replaceState(null,'',url);setAnime(next);window.scrollTo(0,0)};return anime?<><button className="life-anime-back" onClick={()=>setView(false)}>← The Safehouse</button><AnimeVault/></>:<Dashboard onAnime={()=>setView(true)}/>}
