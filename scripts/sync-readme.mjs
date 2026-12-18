import { readFileSync,writeFileSync } from 'node:fs';
const readme=new URL('../README.md',import.meta.url);
const manifest=JSON.parse(readFileSync(new URL('../configuration/repositories.json',import.meta.url),'utf8'));
const esc=s=>String(s).replace(/[\\|\[\]<>]/g,c=>'\\'+c).replace(/[\r\n]+/g,' ');
const live=(val)=>{const u=new URL(val);if(u.protocol!=='https:'||u.hostname!=='ayamilcodersdev.github.io'||/[\s()]/.test(val))throw Error('Unexpected Pages URL: '+val);return u.href;};
const lines=['| Category | Live website preview | Category gallery | Source |','| --- | --- | --- | --- |'];
for(const c of manifest.categories){
  if(!/^[a-z0-9_-]+$/i.test(c.repository))throw Error('Invalid repository slug');
  for(const p of c.projects){
    lines.push('| '+esc(c.category)+' | ['+esc(p.name)+']('+live(p.preview)+') | [Browse gallery]('+live(c.gallery)+') | [GitHub](https://github.com/ayamilcodersdev/'+c.repository+') |');
  }
}
const start='<!-- live-demos:start -->', end='<!-- live-demos:end -->', old=readFileSync(readme,'utf8');
const lo=old.indexOf(start), hi=old.indexOf(end);
if(lo<0||hi<=lo||old.indexOf(start,lo+1)>=0||old.indexOf(end,hi+1)>=0)throw Error('Expected one live-demos marker pair');
const next=old.slice(0,lo+start.length)+'\n\n'+lines.join('\n')+'\n\n'+old.slice(hi);
if(process.argv.includes('--check')){
  if(next!==old){console.error('README preview table is stale. Run node scripts/sync-readme.mjs');process.exitCode=1;}
}else if(next!==old){writeFileSync(readme,next);}
