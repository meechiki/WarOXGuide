import Script from 'next/script';
export default function Home(){return <><main id="app"></main><nav className="bottom" id="nav"></nav><Script src="/legacy-app.js" strategy="afterInteractive"/></>}