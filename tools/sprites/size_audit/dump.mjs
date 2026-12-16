import fs from "fs";
const root="/home/claude/dummy-wt/rumble/src";
let s=fs.readFileSync(root+"/game/sprites/sheets.js","utf8");
s=s.replace(/^import (\w+) from "(\.\.\/\.\.\/assets\/[^"]+)";/gm,(m,v,p)=>`const ${v} = ${JSON.stringify(root+"/"+p.replace("../../",""))};`);
s=s.replace(/^import \{ preloadFighter \} from "\.\/animator";/m,"const preloadFighter=()=>{};");
s=s.replace(/^import \{ FIGHTER_ANIMS \} from "\.\/manifest";/m,"const FIGHTER_ANIMS={JT:{},Hew:{},Donny:{},Dummy:{},Jackson:{},Greg:{},Johnny:{},Amber:{},'Stan Lee':{},Bird:{},Zach:{}};");
s+="\nexport {FIGHTER_ANIMS};\n";
fs.writeFileSync("/home/claude/audit/sheets_tmp.mjs",s);
const m=await import("/home/claude/audit/sheets_tmp.mjs");
const out={};
for(const [id,t] of Object.entries(m.FIGHTER_ANIMS)){out[id]={};for(const [a,d] of Object.entries(t)){if(d&&d.url)out[id][a]={url:d.url,frames:d.frames,scale:d.scale,fs:d.frameScale,loop:d.loop,w:d.w,h:d.h};}}
fs.writeFileSync("/home/claude/audit/tables.json",JSON.stringify(out));
console.log(Object.entries(out).map(([k,v])=>k+":"+Object.keys(v).length).join(" "));
