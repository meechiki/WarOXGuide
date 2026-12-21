import Script from 'next/script';
import games from '../data/games.json';
export default function Home(){return <><main id="app"></main><nav className="bottom" id="nav"></nav><script id="warox-catalog" type="application/json" dangerouslySetInnerHTML={{__html:JSON.stringify(games).replace(/</g,'\\u003c')}}/><Script src="/legacy-app.js" strategy="afterInteractive"/></>}
