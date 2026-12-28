// Import reviewed Staff JSON exports into the GitHub Pages preview only.
// No Firebase network calls, no production data or rule changes.
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const [gamesFile,bannersFile,countArg,...options]=process.argv.slice(2);
const apply=options.includes('--apply');
const expected=Number(countArg);
if(!gamesFile||!bannersFile||!Number.isSafeInteger(expected)||expected<1||options.some(x=>x!=='--apply')){
 console.error('Usage: node scripts/import-preview-snapshot.mjs games.json banners.json EXPECTED_NON_DELETED_COUNT [--apply]');
 process.exit(1);
}
const read=async file=>JSON.parse((await fs.readFile(file,'utf8')).replace(/^\uFEFF/,''));
const games=await read(gamesFile), banners=await read(bannersFile);
if(!Array.isArray(games)||!banners||typeof banners!=='object'||Array.isArray(banners))throw Error('Invalid backup files');
if(games.filter(game=>!game.deletedAt).length!==expected)throw Error('Game count does not match the confirmed Staff dashboard count. Do not import an incomplete backup.');
const ids=new Set();
for(const game of games){
 if(!game||!/^BG\d+$/.test(game.id)||ids.has(game.id)||typeof game.name!=='string'||!game.name.trim()||
 !Number.isInteger(game.lo)||!Number.isInteger(game.hi)||game.lo<1||game.hi<game.lo)throw Error('Invalid or duplicate game record');
 ids.add(game.id);
}
const assets=new Map();
async function image(value){
 if(!value)return value;
 if(typeof value!=='string')throw Error('Invalid image field');
 if(value.startsWith('warox-image:'))throw Error('Backup has unresolved Firestore image references. Export JSON with images.');
 if(/^data:image\/(jpeg|png|webp);base64,/.test(value)){
  const payload=Buffer.from(value.slice(value.indexOf(',')+1),'base64');
  if(payload.length>12*1024*1024)throw Error('Image exceeds import size limit');
  // Decode, strip metadata and store as an ordinary WebP file (not base64 in JSON).
  const bytes=await sharp(payload,{limitInputPixels:40_000_000}).rotate().webp({quality:90}).toBuffer();
  const name=createHash('sha256').update(bytes).digest('hex')+'.webp';
  assets.set(name,bytes);
  return '/images/preview-snapshot/'+name;
 }
 if(/^\/images\/[A-Za-z0-9_./% -]+$/.test(value)&&!value.includes('..')&&!value.includes('%'))return value;
 if(/^https:\/\//i.test(value)){checkUrl(value);return value;}
 throw Error('Unsupported image URL');
}
function checkUrl(value){
 const u=new URL(value);
 if(u.protocol!=='https:'||u.username||u.password||[...u.searchParams.keys()].some(k=>/token|signature|credential|secret|password|api[-_]?key|^sig$|^auth$/i.test(k))){
  throw Error('URL has a credential or unsupported protocol; review the export before copying to GitHub.');
 }
}
const publicKeys=new Set('id name thaiName edition requiresGameId players lo hi type tags moods groups playMode language mechanics level desc cover banner hideBannerTitle time minutes age components setup setupImages guideRevision reviewed rules win videoUrl lastVerified'.split(' '));
const output=[];
for(const game of games){
 // Never publish unpublished or deleted records to a public GitHub repository.
 if(game.hidden||game.deletedAt||game.inStore===false)continue;
 const next=Object.fromEntries(Object.entries(game).filter(([key])=>publicKeys.has(key)));
 for(const key of ['cover','banner'])if(next[key])next[key]=await image(next[key]);
 if(next.setupImages)next.setupImages=await Promise.all(next.setupImages.map(image));
 for(const key of ['videoUrl']){
  if(typeof next[key]==='string'&&/^https?:\/\//i.test(next[key]))checkUrl(next[key]);
 }
 output.push(next);
}
const imageKeys='homeHero libraryBanner finderBanner homeIconSearch homeIconLibrary homeIconQuiz homeIconAbout homeStoreArt finderQuickArt finderQuizArt finderRandomArt'.split(' ');
const bannerOutput={};
for(const key of imageKeys)if(banners[key])bannerOutput[key]=await image(banners[key]);
// Published text and layout settings only. Unknown properties are ignored.
for(const key of ['text','textBoxes','menuPosition'])if(banners[key]!==undefined)bannerOutput[key]=banners[key];
if(!output.length)throw Error('No published games found');
const bytes=[...assets.values()].reduce((sum,b)=>sum+b.length,0);
console.log(JSON.stringify({expected,exported:games.length,published:output.length,excluded:games.length-output.length,newImageFiles:assets.size,imageBytes:bytes,apply},null,2));
if(!apply){console.log('Dry run only. Inspect the source export and repeat with --apply after approval.');process.exit(0);}
const assetDir=path.join(root,'public/images/preview-snapshot');
await fs.mkdir(assetDir,{recursive:true});
for(const [name,content] of assets)await fs.writeFile(path.join(assetDir,name),content);
await fs.writeFile(path.join(root,'data/preview-games.json'),JSON.stringify(output,null,2)+'\n');
await fs.writeFile(path.join(root,'data/preview-banners.json'),JSON.stringify(bannerOutput,null,2)+'\n');
console.log('Preview snapshot written. Review git diff and new image files before committing; production catalogue is unchanged.');
