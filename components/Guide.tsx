'use client';
import {useEffect,useState} from 'react';
import GameCard,{type Game} from './GameCard';
import GameDetail from './GameDetail';
const types=['ปาร์ตี้','กลยุทธ์','ร่วมมือ','จับโกหก'];
const uncategorized = 'ยังไม่ระบุประเภท';
const levels = ['ง่าย', 'กลาง', 'ยาก'];
const durations = [15, 30, 60, 120];
const playerCounts = Array.from({length: 30}, (_, index) => index + 1);

function normalizeSearch(value: string) {
  return value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '');
}

function categoryOf(game: Game) {
  return game.type || uncategorized;
}

export default function Guide({games}:{games:Game[]}){const [page,setPage]=useState('home'),[id,setId]=useState(''),[query,setQuery]=useState(''),[num,setNum]=useState(''),[type,setType]=useState(''),[duration,setDuration]=useState(''),[level,setLevel]=useState(''),[fav,setFav]=useState<string[]>([]),[showFilters,setShowFilters]=useState(false),[menu,setMenu]=useState(false);
useEffect(()=>{try{setFav(JSON.parse(localStorage.getItem('warox-fav')||'[]'))}catch{}const route=()=>{const u=new URL(location.href);const id=u.searchParams.get('game')||u.hash.slice(1);if(id){setId(id.toUpperCase());setPage('detail')}else setPage('home')};route();window.addEventListener('popstate',route);return()=>window.removeEventListener('popstate',route)},[]);
function route(id?:string){const u=new URL(location.href);u.searchParams.delete('qr');u.hash='';if(id)u.searchParams.set('game',id);else u.searchParams.delete('game');history.pushState(null,'',u.href)}
function clearFilters() {
  setQuery('');
  setNum('');
  setType('');
  setDuration('');
  setLevel('');
}
function go(p:string){setPage(p);route();if(p==='quiz'||p==='library')clearFilters();window.scrollTo(0,0)}
function open(g:Game){setId(g.id);setPage('detail');route(g.id);window.scrollTo(0,0)}
function toggle(id:string){setFav(prev=>{const next=prev.includes(id)?prev.filter(x=>x!==id):[...prev,id];try{localStorage.setItem('warox-fav',JSON.stringify(next))}catch{}return next})}
const cards=(list:Game[])=>list.map(g=><GameCard key={g.id} game={g} saved={fav.includes(g.id)} onOpen={()=>open(g)} onToggle={()=>toggle(g.id)}/>);
const head=(t:string)=><header><button onClick={()=>go('home')}>‹</button><strong>{t}</strong><span/></header>;
const categoryCounts = new Map<string, number>();
for (const game of games) {
  const category = categoryOf(game);
  categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1);
}

const categories = [...types, ...[...categoryCounts.keys()].filter(category => !types.includes(category))];
const search = normalizeSearch(query);
const list = games.filter(game =>
  (!search || normalizeSearch(game.name).includes(search) || normalizeSearch(game.id).includes(search))
  && (!num || (game.lo <= Number(num) && game.hi >= Number(num)))
  && (!type || categoryOf(game) === type)
  && (!duration || (game.minutes != null && game.minutes <= Number(duration)))
  && (!level || game.level === level)
);
const recommended=games.filter(g=>(!num||(num==='7'?g.hi>=7:g.lo<=+num+(num==='2'?0:1)&&g.hi>=+num))&&(!type||g.type===type));
const selected=games.find(g=>g.id===id);
return <><main id="app" className={`guide-v2 ${page==='home'?'home-screen':''}`}><header className="brand"><span>⚄</span><div><b>WAROX</b><small>BOARD GAME GUIDE</small></div><button className="brand-menu" aria-label="เมนู" onClick={()=>setMenu(!menu)}>☰</button></header>{menu&&<div className="menu-panel">{[["home","หน้าแรก"],["library","คลังเกม"],["quiz","แนะนำเกม"]].map(([p,t])=><button key={p} onClick={()=>{go(p);setMenu(false)}}>{t}</button>)}</div>}
{page==='home'&&<section className="welcome"><div className="hero welcome-art"><svg viewBox="0 0 360 200" role="img" aria-label="กระดานเกม ลูกเต๋า และตัวหมาก" className="table-art"><defs><linearGradient id="wood" x2="0" y2="1"><stop stopColor="#916039"/><stop offset="1" stopColor="#362014"/></linearGradient><filter id="shadow"><feDropShadow dx="2" dy="6" stdDeviation="4" floodOpacity=".45"/></filter></defs><rect width="360" height="200" fill="url(#wood)"/>{Array.from({length:9},(_,i)=><path key={i} d={`M0 ${i*26}H360`} stroke="#d6a26b" opacity=".16"/>)}<g transform="translate(110 18) rotate(12 70 70)" filter="url(#shadow)"><rect width="140" height="140" rx="5" fill="#dfc393"/>{Array.from({length:25},(_,i)=><rect key={i} x={8+i%5*25} y={8+Math.floor(i/5)*25} width="23" height="23" rx="3" fill={["#ae7947","#62795d","#c4a15b","#eee0b9"][i%4]}/>)}</g>{[[70,135,"#bd5141"],[290,95,"#e5b84e"],[252,166,"#658b75"]].map(([x,y,color],i)=><g key={i} transform={`translate(${x} ${y})`} fill={String(color)} filter="url(#shadow)"><circle cy="-20" r="10"/><path d="M-9 -12L-23 3L-13 10L-8 4L-15 26H-3L0 14L3 26H15L8 4L13 10L23 3L9 -12Z"/></g>)}<g transform="translate(38 49) rotate(-15)" filter="url(#shadow)"><rect width="39" height="39" rx="7" fill="#f7e3bb"/>{[[9,9],[30,9],[19,19],[9,30],[30,30]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="3" fill="#4c3020"/>)}</g></svg></div><div className="welcome-copy"><div className="welcome-eyebrow">WELCOME TO WAROX</div><h1>เลือกเกมที่ใช่<br/><em>เริ่มเล่นได้เลย</em></h1><div className="ornament"><span/>⚄<span/></div><p><b>คู่มือบอร์ดเกมของ WAROX</b><br/>รวมข้อมูล วิธีเล่น และคลิปสอนเล่น<br/>กว่า <mark>{games.length}</mark> เกม</p><div className="home-features"><div><b>♧</b>ข้อมูลเกม<br/>ครบถ้วน</div><div><b>▷</b>วิธีเล่น<br/>แบบเข้าใจง่าย</div><div><b>♙</b>แนะนำเกม<br/>ตามสไตล์คุณ</div></div><button className="home-cta" onClick={()=>go("library")}>⚄　เข้าสู่คลังเกม　→</button></div></section>}
{page === 'library' && <>
  <h1>▧ คลังเกมของร้าน WarOX</h1>
  <p className="muted">รวมบอร์ดเกมทั้งหมด {games.length} เกม</p>
  <div className="search">
    <input
      type="search"
      aria-label="ค้นหาชื่อหรือรหัสเกม"
      placeholder="⌕ ค้นหาชื่อหรือรหัสเกม"
      value={query}
      onChange={event => setQuery(event.target.value)}
    />
    <button className="filter-toggle" aria-label="ตัวกรอง" aria-expanded={showFilters}
      aria-controls="library-filters" onClick={() => setShowFilters(!showFilters)}>☷</button>
  </div>
  <div className="category-strip" role="group" aria-label="ประเภทเกม">
    {['', ...categories].map(category => <button
      key={category}
      className={type === category ? 'active' : ''}
      aria-pressed={type === category}
      onClick={() => setType(category)}
    >
      {category || 'ทั้งหมด'} ({category ? categoryCounts.get(category) ?? 0 : games.length})
    </button>)}
  </div>
  <div className={showFilters ? 'filters' : undefined} id="library-filters" hidden={!showFilters}>
    <select aria-label="จำนวนผู้เล่น" value={num} onChange={event => setNum(event.target.value)}>
      <option value="">จำนวนผู้เล่น</option>
      {playerCounts.map(count =>
        <option key={count} value={count}>{count} คน</option>
      )}
    </select>
    <select aria-label="เวลาเล่น" value={duration} onChange={event => setDuration(event.target.value)}>
      <option value="">เวลาเล่น</option>
      {durations.map(minutes => <option key={minutes} value={minutes}>ไม่เกิน {minutes} นาที</option>)}
    </select>
    <select aria-label="ระดับความยาก" value={level} onChange={event => setLevel(event.target.value)}>
      <option value="">ระดับความยาก</option>
      {levels.map(difficulty => <option key={difficulty} value={difficulty}>{difficulty}</option>)}
    </select>
  </div>
  <small role="status">พบ {list.length} เกม</small>
  {(query || num || type || duration || level) && <button onClick={clearFilters}>ล้างการค้นหาและตัวกรอง</button>}
  <div className="cards">{cards(list)}</div>
  {!list.length && <p>ไม่พบเกม ลองเปลี่ยนคำค้นหรือตัวกรอง</p>}
</>}
{page==='detail'&&(selected?<GameDetail game={selected} saved={false} onBack={()=>go('library')} onToggle={()=>{}}/>:<>{head('ไม่พบเกม')}<button className="gold wide" onClick={()=>go('library')}>ดูเกมทั้งหมด</button></>)}
{page==='quiz'&&<><h1>✧ แนะนำเกม</h1><p className="muted">เลือกตามจำนวนผู้เล่นและประเภทเกม แล้วดูเกมที่เหมาะกับคุณได้ทันที</p><h2>จำนวนผู้เล่น</h2><div className="filters choices-inline">{[['2','2 คน'],['3','3–4 คน'],['5','5–6 คน'],['7','7 คนขึ้นไป']].map(([v,t])=><button key={v} className={num===v?'active':''} onClick={()=>setNum(num===v?'':v)}>{t}</button>)}</div><h2>ประเภทเกม</h2><div className="filters choices-inline">{types.map(t=><button key={t} className={type===t?'active':''} onClick={()=>setType(type===t?'':t)}>{t}</button>)}</div><h2>เกมที่แนะนำ</h2><small>พบ {recommended.length} เกม</small><div className="cards">{cards(recommended)}</div>{!recommended.length&&<p>ไม่พบเกมที่ตรงเงื่อนไข</p>}</>}
</main><nav className="bottom" id="nav">{[['home','⌂','หน้าแรก'],['library','▧','คลังเกม'],['quiz','✧','แนะนำเกม']].map(([p,i,t])=><button key={p} className={page===p?'active':''} onClick={()=>go(p)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p==='home'?<path d="M3 10L12 3l9 7v10h-6v-6H9v6H3z"/>:p==='library'?<><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>:<path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>}</svg>{t}</button>)}</nav></>}
