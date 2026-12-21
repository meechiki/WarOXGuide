'use client';
import {useEffect,useState} from 'react';
import Script from 'next/script';
import Guide from './Guide';
import type {Game} from './GameCard';
export default function Entry({games}:{games:Game[]}){const [qr,setQr]=useState(false);useEffect(()=>{setQr(new URL(location.href).searchParams.has('qr'))},[]);return qr?<><main id="app"/><nav className="bottom" id="nav"/><script id="warox-catalog" type="application/json" dangerouslySetInnerHTML={{__html:JSON.stringify(games).replace(/</g,'\\u003c')}}/><Script src={(process.env.NEXT_PUBLIC_BASE_PATH||'')+'/legacy-app.js'} strategy="afterInteractive"/></>:<Guide games={games}/>}