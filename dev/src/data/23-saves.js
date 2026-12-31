/* ---------- joining two copies of a save: nothing earned is ever lost ---------- */
function mergeSave(k,a,b,ta,tb){const newer=tb>ta?b:a;if(k==='run'||k==='day')return newer??null;if(a==null)return b;if(b==null)return a;
 if(k==='unlock'||k==='own'||k==='taught')return[...new Set([...a,...b])];
 if(k==='wins'||k==='log'){const m=new Map();for(const x of[...a,...b])m.set(x.t,x);const l=[...m.values()].sort((x,y)=>y.t-x.t);return k==='log'?l.slice(0,40):l.reverse()}
 if(k==='prog'){const hi=(b.lvl||0)>(a.lvl||0)||((b.lvl||0)===(a.lvl||0)&&(b.sal||0)>(a.sal||0))?b:a;return{...a,...b,lvl:hi.lvl||0,sal:hi.sal||0,feats:[...new Set([...(a.feats||[]),...(b.feats||[])])],losses:Math.max(a.losses||0,b.losses||0),foes:Math.max(a.foes||0,b.foes||0)}}
 if(k==='best')return a.day===b.day?(b.sc>a.sc?b:a):b.day>a.day?b:a;
 return newer}
