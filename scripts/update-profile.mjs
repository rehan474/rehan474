import {writeFileSync,mkdirSync,readFileSync,existsSync} from 'node:fs';
const user='rehan474', token=process.env.GITHUB_TOKEN;
const H={Accept:'application/vnd.github+json','User-Agent':'profile-live',...(token?{Authorization:`Bearer ${token}`}:{})};
const get=async u=>{const r=await fetch(u,{headers:H}); if(!r.ok) throw new Error(u+' '+r.status); return r.json()};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
let u={followers:0,public_repos:0},repos=[],events=[];
try{u=await get(`https://api.github.com/users/${user}`);repos=await get(`https://api.github.com/users/${user}/repos?per_page=100&sort=updated`);events=await get(`https://api.github.com/users/${user}/events/public?per_page=30`);}catch(e){console.error('fallback',e.message)}
const stars=repos.reduce((a,r)=>a+r.stargazers_count,0),forks=repos.reduce((a,r)=>a+r.forks_count,0);
const flag=['eventmere','repopulse','salespulse','uptimepulse','LocalForge','tagback'];
const demos={eventmere:'https://eventmere.vercel.app',repopulse:'https://rehan474.github.io/repopulse/',salespulse:'https://rehan474.github.io/salespulse/',uptimepulse:'https://rehan474.github.io/uptimepulse/',LocalForge:'https://local-forge-lake.vercel.app'};
async function status(name){let ci='—',demo='—';try{const r=await get(`https://api.github.com/repos/${user}/${name}/actions/runs?per_page=1`);ci=r.workflow_runs?.[0]?.conclusion||r.workflow_runs?.[0]?.status||'—'}catch{} try{const r=await fetch(demos[name],{method:'HEAD'});demo=r.ok?'live':'check'}catch{} return{ci,demo}}
const rows=[]; for(const f of flag){const r=repos.find(x=>x.name.toLowerCase()===f.toLowerCase())||{};rows.push({f,...await status(f),stars:r.stargazers_count??0,updated:(r.updated_at||'').slice(0,10)})}
const langs={}; repos.forEach(r=>r.language&&(langs[r.language]=(langs[r.language]||0)+1));
const topLang=Object.entries(langs).sort((a,b)=>b[1]-a[1]).slice(0,5);
const max=Math.max(1,...topLang.map(x=>x[1]));
const date=new Date().toISOString().slice(0,10);
const defs=`<defs><pattern id="grid" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M36 0H0V36" fill="none" stroke="#fff" stroke-opacity=".045"/></pattern><radialGradient id="mesh1"><stop offset="0" stop-color="#c97b4a" stop-opacity=".5"/><stop offset="1" stop-color="#c97b4a" stop-opacity="0"/></radialGradient><radialGradient id="mesh2"><stop offset="0" stop-color="#c25e7a" stop-opacity=".45"/><stop offset="1" stop-color="#c25e7a" stop-opacity="0"/></radialGradient><linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset="1" stop-color="#fff" stop-opacity=".03"/></linearGradient><filter id="sh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#000" flood-opacity=".4"/></filter><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#241610"/><stop offset=".55" stop-color="#1c1410"/><stop offset="1" stop-color="#2b0f1a"/></linearGradient><linearGradient id="a" x1="0" x2="1"><stop offset="0" stop-color="#c97b4a"/><stop offset=".5" stop-color="#e3a76f"/><stop offset="1" stop-color="#c25e7a"/></linearGradient><filter id="s"><feGaussianBlur stdDeviation="18"/></filter></defs>`;
const head=(w,h,t)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Inter,Segoe UI,Arial,sans-serif">${defs}<rect width="${w}" height="${h}" rx="28" fill="url(#g)"/><rect width="${w}" height="${h}" rx="28" fill="url(#grid)"/><circle cx="${w-90}" cy="20" r="200" fill="url(#mesh1)"><animate attributeName="cx" values="${w-90};${w-160};${w-90}" dur="12s" repeatCount="indefinite"/></circle><circle cx="60" cy="${h}" r="180" fill="url(#mesh2)"/><rect x="1" y="1" width="${w-2}" height="${h-2}" rx="27" fill="none" stroke="#ffffff" stroke-opacity=".12"/><text x="34" y="44" fill="#e3a76f" font-size="12" letter-spacing="3" font-weight="700">${t}</text><text x="${w-34}" y="44" text-anchor="end" fill="#cbb" font-size="11">updated ${date} · auto</text>`;
const stat=(x,n,l)=>`<g><rect x="${x}" y="70" width="150" height="92" rx="16" fill="url(#glass)" filter="url(#sh)" stroke="#ffffff" stroke-opacity=".1"/><text x="${x+18}" y="116" fill="#fff6ea" font-size="34" font-weight="800">${n}</text><text x="${x+18}" y="142" fill="#d8c8b8" font-size="11" letter-spacing="2">${l}</text></g>`;
let live=head(900,330,'LIVE · CONNECTED TO GITHUB');
live+=stat(34,u.public_repos,'PUBLIC REPOS')+stat(200,u.followers,'FOLLOWERS')+stat(366,stars,'TOTAL STARS')+stat(532,forks,'TOTAL FORKS')+stat(698,events.length,'RECENT EVENTS');
live+=`<path d="M34 215 H220 L245 190 L275 238 L305 205 H866" fill="none" stroke="url(#a)" stroke-width="3" stroke-linecap="round"><animate attributeName="stroke-dasharray" values="0 900;900 0" dur="4s" repeatCount="indefinite"/></path>`;
topLang.forEach(([l,c],i)=>{const x=34+i*170;live+=`<text x="${x}" y="262" fill="#fff6ea" font-size="12" font-weight="700">${esc(l)} · ${c}</text><rect x="${x}" y="274" width="140" height="8" rx="4" fill="#ffffff" fill-opacity=".12"/><rect x="${x}" y="274" width="${140*c/max}" height="8" rx="4" fill="url(#a)"/>`});
live+=`<text x="34" y="312" fill="#a99" font-size="11">Auto-generated daily from GitHub API — numbers move as work ships.</text></svg>`;
let act=head(900,412,'FLAGSHIPS · LIVE STATUS');
rows.forEach((r,i)=>{const y=78+i*52;act+=`<rect x="34" y="${y-26}" width="832" height="42" rx="12" fill="url(#glass)" stroke="#fff" stroke-opacity=".1"/><circle cx="58" cy="${y-5}" r="6" fill="${r.demo==='live'?'#e3a76f':'#8e2a4a'}"><animate attributeName="opacity" values="1;.35;1" dur="2s" begin="${i*.3}s" repeatCount="indefinite"/></circle><text x="78" y="${y}" fill="#fff6ea" font-size="16" font-weight="800">${esc(r.f)}</text><text x="330" y="${y}" fill="#d8c8b8" font-size="12">demo ${esc(r.demo)} · CI ${esc(r.ci)} · stars ${r.stars}</text><text x="866" y="${y}" text-anchor="end" fill="#a99" font-size="11">${esc(r.updated)}</text>`});
const latest=events.slice(0,3).map(e=>`${e.type.replace('Event','')} · ${e.repo?.name||''}`).join('   ');
act+=`<text x="34" y="397" fill="#cbb" font-size="11">${esc(latest||'Latest activity will appear here')}</text></svg>`;

// --- Live components v2 ---
let contrib=[];
try{const html=await (await fetch(`https://github.com/users/${user}/contributions`,{headers:H})).text();
contrib=[...html.matchAll(/data-date="([\d-]+)"[^>]*data-level="(\d)"/g)].map(m=>({d:m[1],l:+m[2]})).sort((a,b)=>a.d.localeCompare(b.d));}catch{}
const lvl=['#3a2a26','#5a2a35','#8e2a4a','#c97b4a','#e3a76f'];
let heat=head(900,300,'CONTRIBUTION HEATMAP · LIVE');
const last=contrib.slice(-182);
last.forEach((c,i)=>{const col=Math.floor(i/7),row=i%7;heat+=`<rect x="${40+col*30}" y="${78+row*24}" width="20" height="16" rx="4" fill="${lvl[c.l]}"><animate attributeName="opacity" values=".55;1;.55" dur="3s" begin="${(i%26)*.08}s" repeatCount="indefinite"/></rect>`});
let streak=0; for(let i=contrib.length-1;i>=0;i--){if(contrib[i].l>0)streak++;else if(i<contrib.length-1)break}
const active=contrib.filter(c=>c.l>0).length;
heat+=`<text x="40" y="272" fill="#fff6ea" font-size="13" font-weight="700">${active} active days · current streak ${streak} · last 26 weeks</text><text x="866" y="272" text-anchor="end" fill="#a99" font-size="11">less to more</text></svg>`;
// pulse graph: events/day 30d + contribution levels
let pulse=head(900,300,'ACTIVITY PULSE · 30 DAYS');
const days=[...Array(30)].map((_,i)=>{const d=new Date(Date.now()-(29-i)*864e5).toISOString().slice(0,10);return{d,c:contrib.find(x=>x.d===d)?.l||0}});
const pts=days.map((x,i)=>`${40+i*28},${225-x.c*38}`).join(' ');
pulse+=`<polyline points="${pts}" fill="none" stroke="url(#a)" stroke-width="3" stroke-linejoin="round"/><path d="M40 225 ${days.map((x,i)=>`L${40+i*28} ${225-x.c*38}`).join(' ')} L852 225 Z" fill="#c97b4a" fill-opacity=".16"/>`;
days.forEach((x,i)=>{if(x.c)pulse+=`<circle cx="${40+i*28}" cy="${225-x.c*38}" r="4" fill="#e3a76f"><animate attributeName="r" values="3;6;3" dur="2s" begin="${i*.1}s" repeatCount="indefinite"/></circle>`});
pulse+=`<text x="40" y="268" fill="#d8c8b8" font-size="12">Contribution intensity, refreshed daily — spikes are shipping days.</text></svg>`;
// latest commits
let commits=[];
for(const e of events){if(e.type==='PushEvent')for(const c of (e.payload?.commits||[]))commits.push({msg:c.message.split('\n')[0],repo:e.repo.name.replace(user+'/',''),d:e.created_at.slice(0,10)})}
if(!commits.length&&repos[0]){try{const cs=await get(`https://api.github.com/repos/${user}/${repos[0].name}/commits?per_page=5`);commits=cs.map(c=>({msg:c.commit.message.split('\n')[0],repo:repos[0].name,d:c.commit.author.date.slice(0,10)}))}catch{}}
let feed=head(900,330,'LATEST COMMITS · LIVE FEED');
commits.slice(0,5).forEach((c,i)=>{const y=92+i*46;feed+=`<circle cx="52" cy="${y-5}" r="6" fill="#c97b4a"/><path d="M52 ${y+2} V${y+34}" stroke="#c25e7a" stroke-opacity=".5"/><text x="76" y="${y}" fill="#fff6ea" font-size="14" font-weight="700">${esc(c.msg.slice(0,54)+(c.msg.length>54?'…':''))}</text><text x="866" y="${y}" text-anchor="end" fill="#a99" font-size="11">${esc(c.repo)} · ${c.d}</text>`});
if(!commits.length)feed+=`<text x="40" y="120" fill="#d8c8b8" font-size="13">No public commits yet — feed fills automatically.</text>`;
feed+=`</svg>`;
// health board
let health=head(900,360,'FLAGSHIP HEALTH BOARD');
rows.forEach((r,i)=>{const x=34+i*140,score=(r.demo==='live'?50:0)+(r.ci==='success'?50:r.ci==='failure'?10:25);
health+=`<rect x="${x}" y="76" width="128" height="210" rx="18" fill="url(#glass)" stroke="#fff" stroke-opacity=".1"/><circle cx="${x+64}" cy="140" r="42" fill="none" stroke="#ffffff22" stroke-width="10"/><circle cx="${x+64}" cy="140" r="42" fill="none" stroke="url(#a)" stroke-width="10" stroke-dasharray="${score*2.64} 264" transform="rotate(-90 ${x+64} 140)" stroke-linecap="round"/><text x="${x+64}" y="148" text-anchor="middle" fill="#fff6ea" font-size="22" font-weight="800">${score}</text><text x="${x+64}" y="212" text-anchor="middle" fill="#fff6ea" font-size="13" font-weight="800">${esc(r.f)}</text><text x="${x+64}" y="236" text-anchor="middle" fill="#d8c8b8" font-size="11">demo ${esc(r.demo)}</text><text x="${x+64}" y="256" text-anchor="middle" fill="#a99" font-size="11">CI ${esc(r.ci)} · stars ${r.stars}</text>`});
health+=`<text x="34" y="330" fill="#a99" font-size="11">Health = demo live + CI status, checked daily.</text></svg>`;
// language orbit
let orbit=head(900,340,'LANGUAGE ORBIT');
orbit+=`<circle cx="450" cy="195" r="52" fill="url(#glass)" stroke="#e3a76f"/><text x="450" y="190" text-anchor="middle" fill="#fff6ea" font-size="20" font-weight="900">MR</text><text x="450" y="212" text-anchor="middle" fill="#d8c8b8" font-size="10">CORE STACK</text>`;
topLang.forEach(([l,c],i)=>{const a=i/topLang.length*Math.PI*2-Math.PI/2+0.63,x=450+Math.cos(a)*260,y=195+Math.sin(a)*88,r=26+c*5;
orbit+=`<ellipse cx="450" cy="195" rx="260" ry="88" fill="none" stroke="#c25e7a" stroke-opacity=".25" stroke-dasharray="4 6"/><circle cx="${x}" cy="${y}" r="${r}" fill="#2b0f1a" stroke="#c97b4a"><animate attributeName="r" values="${r};${r+3};${r}" dur="3s" begin="${i*.4}s" repeatCount="indefinite"/></circle><text x="${x}" y="${y+4}" text-anchor="middle" fill="#fff6ea" font-size="11" font-weight="800">${esc(l)}</text><text x="${x}" y="${y+r+16}" text-anchor="middle" fill="#a99" font-size="10">${c} repos</text>`});
orbit+=`</svg>`;
// stars history sparkline
mkdirSync('data',{recursive:true});
let hist=[]; try{hist=JSON.parse(readFileSync('data/history.json','utf8'))}catch{}
hist=hist.filter(h=>h.d!==date); hist.push({d:date,stars,followers:u.followers,repos:u.public_repos}); hist=hist.slice(-90);
writeFileSync('data/history.json',JSON.stringify(hist,null,2)+'\n');
let spark=head(900,280,'STARS GROWTH · TRACKED DAILY');
const mx=Math.max(1,...hist.map(h=>h.stars)),mn=Math.min(...hist.map(h=>h.stars));
const sp=hist.map((h,i)=>`${50+i*(800/Math.max(1,hist.length-1))},${210-((h.stars-mn)/Math.max(1,mx-mn))*110}`).join(' ');
spark+=hist.length>1?`<polyline points="${sp}" fill="none" stroke="url(#a)" stroke-width="3"/>`:`<circle cx="450" cy="160" r="8" fill="#e3a76f"><animate attributeName="r" values="6;11;6" dur="2s" repeatCount="indefinite"/></circle>`;
spark+=`<text x="50" y="252" fill="#fff6ea" font-size="14" font-weight="800">${stars} stars today</text><text x="866" y="252" text-anchor="end" fill="#a99" font-size="11">${hist.length} day${hist.length>1?'s':''} tracked · grows automatically</text></svg>`;
// now building
const nb=repos[0]||{};
let now=head(900,260,'NOW BUILDING · LATEST PUSH');
now+=`<text x="40" y="128" fill="#fff6ea" font-size="34" font-weight="900">${esc(nb.name||'—')}</text><text x="40" y="160" fill="#d8c8b8" font-size="14">${esc((nb.description||'Latest active repository').slice(0,88))}</text><text x="40" y="198" fill="#e3a76f" font-size="12" font-weight="700">${esc(nb.language||'')} · stars ${nb.stargazers_count??0} · pushed ${(nb.pushed_at||'').slice(0,10)}</text><circle cx="820" cy="120" r="34" fill="none" stroke="#c97b4a"><animate attributeName="r" values="24;44;24" dur="3s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;.2;1" dur="3s" repeatCount="indefinite"/></circle><circle cx="820" cy="120" r="8" fill="#e3a76f"/></svg>`;

mkdirSync('assets',{recursive:true});writeFileSync('assets/live-stats.svg',live);writeFileSync('assets/activity.svg',act);writeFileSync('assets/heatmap.svg',heat);writeFileSync('assets/pulse.svg',pulse);writeFileSync('assets/commits.svg',feed);writeFileSync('assets/health.svg',health);writeFileSync('assets/orbit.svg',orbit);writeFileSync('assets/stars.svg',spark);writeFileSync('assets/now.svg',now);
console.log({repos:u.public_repos,followers:u.followers,stars,forks,rows});
