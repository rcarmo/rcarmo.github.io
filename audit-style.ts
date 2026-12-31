#!/usr/bin/env bun
/**
 * Systematic style/structure audit for portfolio source pages.
 * Reports errors, actionable prose fixes and review-only warnings as JSON.
 */
import "./project-paths";
import { readdirSync, readFileSync, existsSync, realpathSync, statSync } from "fs";
import { join, basename, relative, sep } from "path";
import { lintProse, type Severity } from "./prose-rules";

const ROOT = import.meta.dir;
const contentDir = join(ROOT, "_content");
const files = readdirSync(contentDir).filter(f => f.endsWith(".md")).sort();
const allowedSections = new Set(["agents","ai-ml","apple","cloud-infra","libraries","networking","remote-access","retro-embedded"]);
const allowedStatuses = new Set(["active","archived","experimental","legacy","maintained","stable"]);
const proseSections = new Set(["About","Motivation","Background","How it works","Features"]);
type Finding = {severity:Severity,rule:string,text:string};
const pages:any[]=[];

function parseFrontmatter(raw:string){const m=raw.match(/^---\n([\s\S]*?)\n---\n/);const fm:Record<string,string>={};if(!m)return{fm,body:raw};for(const line of m[1].split("\n")){const x=line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);if(x)fm[x[1]]=x[2].trim();}return{fm,body:raw.slice(m[0].length)};}
function sections(body:string){const out:any[]=[];const ms=[...body.matchAll(/^## (.+)$/gm)];for(let i=0;i<ms.length;i++){const start=(ms[i].index||0)+ms[i][0].length+1;const end=i+1<ms.length?(ms[i+1].index||body.length):body.length;out.push({heading:ms[i][1].trim(),content:body.slice(start,end).trim()});}return out;}

for(const file of files){const id=basename(file,".md");const raw=readFileSync(join(contentDir,file),"utf8");const{fm,body}=parseFrontmatter(raw);const ss=sections(body);const findings:Finding[]=[];const add=(severity:Severity,rule:string,text:string)=>findings.push({severity,rule,text});
 for(const key of ["section","status","created","tagline"])if(!fm[key])add("error","frontmatter",`Missing ${key}`);
 if(fm.section&&!allowedSections.has(fm.section))add("error","frontmatter",`Unknown section: ${fm.section}`);
 if(fm.status&&!allowedStatuses.has(fm.status))add("warning","frontmatter",`Unrecognised status: ${fm.status}`);
 if(fm.created){
  const match=fm.created.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const date=match?new Date(Date.UTC(Number(match[1]),Number(match[2])-1,Number(match[3]))):null;
  const valid=date&&date.getUTCFullYear()===Number(match![1])&&date.getUTCMonth()+1===Number(match![2])&&date.getUTCDate()===Number(match![3]);
  if(!valid)add("error","frontmatter",`Invalid created date: ${fm.created}`);
 }
 if(!fm.logo)add("warning","logo","No curated logo declared; fallback used");
 for(const key of ["logo","favicon"]){
  const asset=fm[key];
  if(!asset)continue;
  const logoRoot=join(ROOT,"assets/logos-opt");
  const requested=join(ROOT,asset);
  const lexical=relative(logoRoot,requested);
  let valid=lexical!==""&&lexical!==".."&&!lexical.startsWith(`..${sep}`)&&existsSync(requested);
  try {
   const physical=realpathSync(requested);
   const physicalRel=relative(realpathSync(logoRoot),physical);
   valid=valid&&physicalRel!==""&&physicalRel!==".."&&!physicalRel.startsWith(`..${sep}`)&&statSync(physical).isFile();
  } catch { valid=false; }
  if(!valid)add("error",key,`Invalid asset: ${asset}`);
 }
 for(const req of ["About","How it works","Features","Diagram"])if(!ss.some(s=>s.heading===req))add("error","section",`Missing ## ${req}`);
 const features=ss.find(s=>s.heading==="Features");if(features&&![...features.content.matchAll(/^### /gm)].length)add("error","features","No ### feature entries");
 const posts=ss.find(s=>s.heading==="Posts");if(posts){const ls=posts.content.split("\n").filter((x:string)=>/^[-*] /.test(x));if(ls.length>5)add("error","posts",`${ls.length} posts; maximum is 5`);const ds=ls.map((x:string)=>x.match(/—\s*(\d{4}-\d{2}-\d{2})\s*$/)?.[1]||"");if(ds.some((x:string)=>!x))add("warning","posts","Entry without trailing ISO date");if(ds.join()!=[...ds].sort().reverse().join())add("error","posts","Posts are not newest-first");}
 for(const ext of ["json","svg"])if(!existsSync(join(ROOT,"_diagrams",`${id}.${ext}`)))add("error","diagram",`Missing _diagrams/${id}.${ext}`);
 const svgPath=join(ROOT,"_diagrams",`${id}.svg`);if(existsSync(svgPath)){const svg=readFileSync(svgPath,"utf8");if(!svg.includes("prefers-color-scheme: dark"))add("error","diagram","No dark-mode media query");if(!svg.includes("marker-end"))add("warning","diagram","No arrow markers");const dark=svg.slice(svg.indexOf("@media (prefers-color-scheme: dark)"));if(dark.includes(".sub { fill: #5070a0; }"))add("fix","diagram-contrast","Dark secondary text uses #5070a0");}
 const proseBlocks=[...(fm.tagline?[{heading:"Tagline",content:fm.tagline}]:[]),...ss.filter(s=>proseSections.has(s.heading))];
 for(const sec of proseBlocks){const text=sec.content.replace(/<svg[\s\S]*/,"");
  findings.push(...lintProse(sec.heading,text));
 }
 pages.push({id,findings});
}
const all=pages.flatMap(p=>p.findings);const summary={generated_at:new Date().toISOString(),pages:pages.length,errors:all.filter(f=>f.severity==="error").length,fixes:all.filter(f=>f.severity==="fix").length,warnings:all.filter(f=>f.severity==="warning").length,pages_with_findings:pages.filter(p=>p.findings.length).length};console.log(JSON.stringify({summary,pages},null,2));
if(summary.errors||summary.fixes) process.exitCode=1;
