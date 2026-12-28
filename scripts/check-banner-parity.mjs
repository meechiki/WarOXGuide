import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
const require = process.env.PLAYWRIGHT_DIR ? createRequire(join(process.env.PLAYWRIGHT_DIR, 'package.json')) : createRequire(import.meta.url);
const { chromium } = require('playwright');
const base = process.env.WAROX_TEST_URL || 'https://meechiki.github.io/WarOXGuide/';
const url = new URL(base.endsWith('/') ? base : base + '/');
const keys = ['homeHero', 'libraryBanner', 'finderBanner'];
const box = {id:'qa-text',enabled:true,text:'ช่วยแนะนำบอร์ดเกมที่เหมาะ\\nกับคุณในวันนี้!',x:51,y:58,width:59,size:20,bold:true,color:'#442818',strokeWidth:.5,strokeColor:'#fff',align:'center',backdrop:'soft'};
box.text=box.text.replace('\\n','\n');
const cfg = {finderBanner:new URL('images/library-header-bg.webp',url).href, menuPosition:{top:12,right:12},textBoxes:Object.fromEntries(keys.map(key=>[key,[box]]))};
const browser = await chromium.launch({headless:true});
const context = await browser.newContext({viewport:{width:1260,height:1015}});
await context.addInitScript(cfg => localStorage.setItem('warox-site-banners-v1',JSON.stringify(cfg)), cfg);
const editor = await context.newPage();
const customer = await context.newPage();
const reports=[];
const output='warox-responsive-results';
await mkdir(output,{recursive:true});
async function metrics(page, frameSelector, menuSelector) {
  await page.locator(frameSelector+' [data-banner-box="qa-text"]').waitFor();
  await page.evaluate(()=>document.fonts.ready);
  return page.evaluate(({frameSelector,menuSelector}) => {
    const frame=document.querySelector(frameSelector).getBoundingClientRect();
    const element=document.querySelector(frameSelector+' [data-banner-box="qa-text"]');
    const b=element.getBoundingClientRect(), style=getComputedStyle(element);
    const m=document.querySelector(menuSelector).getBoundingClientRect();
    const scale=414/frame.width;
    return {ratio:frame.width/frame.height,font:parseFloat(style.fontSize)*scale,lineHeight:parseFloat(style.lineHeight)*scale,width:b.width*scale,height:b.height*scale,x:(b.x+b.width/2-frame.x)*scale,y:(b.y+b.height/2-frame.y)*scale,menuTop:(m.top-frame.top)*scale,menuRight:(frame.right-m.right)*scale,menuSize:m.width*scale};
  },{frameSelector,menuSelector});
}
try {
  await editor.goto(new URL('staff/',url).href);
  await editor.getByRole('button',{name:'เปลี่ยนปก',exact:true}).click();
  for (const [i,key] of keys.entries()) {
    await editor.locator('#staff-banners').getByRole('button',{name:['หน้าแรก (6)','คลังเกม (1)','แนะนำเกม (4)'][i],exact:true}).click();
    const preview=await metrics(editor,'[data-banner-preview="'+key+'"]','[data-banner-menu-preview]');
    for(const width of [390,768,1260]){
      await customer.setViewportSize({width,height:width===390?844:1015});
      await customer.goto(new URL(['?qa=1','?view=library','?view=quiz'][i],url).href);
      const live=await metrics(customer,'[data-banner-frame="'+key+'"]','.warox-global-menu-btn');
      const diffs=Object.fromEntries(Object.keys(preview).map(k=>[k,Math.abs(preview[k]-live[k])]));
      reports.push({key,width,preview,live,diffs});
      for(const [k,diff] of Object.entries(diffs)) assert(diff < (k==='ratio'?.035:2.5), key+' '+width+' '+k+' difference '+diff);
    }
  }
} finally {
  await writeFile(join(output,'banner-parity.json'),JSON.stringify(reports,null,2));
  await browser.close();
}
console.log('Editor/customer banner parity passed for all 3 pages at 3 viewport widths.');
