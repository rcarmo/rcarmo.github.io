import { describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "fs";
import { runDir } from "./project-paths";
import { join } from "path";
import { auditCorpus, auditDiagram } from "./audit-diagrams";
import { renderDiagram } from "./diagram-render";

type Graph = Parameters<typeof renderDiagram>[0];

const base: Graph = {
  title: "fixture",
  nodes: [
    { id:"a", label:"Input", sub:"request", tag:"input", column:0, row:0 },
    { id:"b", label:"Worker", sub:"transform", tag:"processing", column:1, row:0 },
    { id:"c", label:"Output", sub:"result", tag:"output", column:2, row:0 },
  ],
  edges: [
    { from:"a", to:"b", accent:true },
    { from:"b", to:"c", accent:true },
  ],
};

const clone = <T>(value:T):T => structuredClone(value);
const rules = async (graph:Graph, svg=renderDiagram(graph)) => new Set((await auditDiagram("fixture",graph,svg)).findings.map(f=>f.rule));

describe("diagram graph audit",()=>{
  test("accepts a renderer-produced graph",async()=>expect(await rules(base)).toEqual(new Set()));

  test("reports parent and child node counts",async()=>{
    const graph=clone(base);graph.nodes[1].children=[{id:"child",label:"Child"}];
    expect((await auditDiagram("fixture",graph,renderDiagram(graph))).nodes).toBe(4);
  });

  test("detects duplicate node ids",async()=>{
    const graph=clone(base);graph.nodes[2].id="b";
    expect(await rules(graph)).toContain("duplicate-node");
  });

  test("detects unknown edge endpoints",async()=>{
    const graph=clone(base);graph.edges[0].to="missing";
    expect(await rules(graph)).toContain("edge-target");
  });

  test("detects self-loops and duplicate edges",async()=>{
    const graph=clone(base);graph.edges.push({from:"a",to:"a"},{from:"a",to:"b"});
    const found=await rules(graph);
    expect(found).toContain("self-loop");expect(found).toContain("duplicate-edge");
  });

  test("detects disconnected nodes",async()=>{
    const graph=clone(base);graph.edges=graph.edges.slice(0,1);
    expect(await rules(graph)).toContain("disconnected-graph");
  });

  test("detects directed graphs with no root",async()=>{
    const graph=clone(base);graph.edges=[{from:"a",to:"b"},{from:"b",to:"c"},{from:"c",to:"a"}];
    expect(await rules(graph)).toContain("directed-cycle");
  });

  test("detects a directed subgraph unreachable from a root",async()=>{
    const graph:Graph={title:"reach",nodes:[
      {id:"root",label:"Root",column:0,row:0},{id:"a",label:"A",column:1,row:0},
      {id:"b",label:"B",column:2,row:0},{id:"c",label:"C",column:2,row:1},
    ],edges:[{from:"root",to:"a"},{from:"b",to:"a"},{from:"b",to:"c"},{from:"c",to:"b"}]};
    expect(await rules(graph)).toContain("directed-reachability");
  });

  test("reports malformed graph shapes instead of throwing",async()=>{
    for(const graph of [null,{nodes:[null],edges:[]},{nodes:[{id:"a",label:"A",children:{}}],edges:[]}]){
      const result=await auditDiagram("malformed",graph as Graph,renderDiagram(base));
      expect(result.findings.map(f=>f.rule)).toContain("graph-schema");
    }
  });
});

describe("diagram corpus audit",()=>{
  const fixture = () => {
    const root=mkdtempSync(join(runDir,"diagram-audit-"));
    mkdirSync(join(root,"_diagrams"));mkdirSync(join(root,"_content"));
    const svg=renderDiagram(base);
    writeFileSync(join(root,"_diagrams","fixture.json"),JSON.stringify(base));
    writeFileSync(join(root,"_diagrams","fixture.svg"),svg);
    writeFileSync(join(root,"_content","fixture.md"),`## Diagram\n${svg}\n`);
    return root;
  };

  test("accepts matching JSON, standalone SVG and inline SVG",async()=>{
    const root=fixture();try{expect((await auditCorpus({root})).summary.errors).toBe(0);}finally{rmSync(root,{recursive:true,force:true});}
  });

  test("detects inline SVG drift",async()=>{
    const root=fixture();try{
      writeFileSync(join(root,"_content","fixture.md"),`## Diagram\n${renderDiagram(base).replace(">fixture<",">drift<")}\n`);
      const report=await auditCorpus({root});
      expect(report.diagrams.flatMap(d=>d.findings).map(f=>f.rule)).toContain("inline-svg-drift");
    }finally{rmSync(root,{recursive:true,force:true});}
  });

  test("detects a standalone SVG that no longer matches its JSON",async()=>{
    const root=fixture();try{
      const svg=renderDiagram(base).replace('class="box-orange"','class="box-green"');
      writeFileSync(join(root,"_diagrams","fixture.svg"),svg);
      writeFileSync(join(root,"_content","fixture.md"),`## Diagram\n${svg}\n`);
      const report=await auditCorpus({root});
      expect(report.diagrams.flatMap(d=>d.findings).map(f=>f.rule)).toContain("svg-render-drift");
    }finally{rmSync(root,{recursive:true,force:true});}
  });

  test("detects an orphan standalone SVG",async()=>{
    const root=fixture();try{
      writeFileSync(join(root,"_diagrams","orphan.svg"),renderDiagram(base));
      const report=await auditCorpus({root});
      expect(report.diagrams.flatMap(d=>d.findings).map(f=>f.rule)).toContain("json-missing");
    }finally{rmSync(root,{recursive:true,force:true});}
  });
});

describe("diagram SVG audit",()=>{
  test("detects missing rendered labels",async()=>{
    const svg=renderDiagram(base).replace(">Worker<",">Missing<");
    expect(await rules(base,svg)).toContain("svg-node-label");
  });

  test("maps duplicate labels by stable ids rather than rendered row order",async()=>{
    const graph=clone(base);graph.nodes[2].label="Worker";
    expect(await rules(graph)).toEqual(new Set());
  });

  test("accepts a child endpoint as connected through its owner",async()=>{
    const graph:Graph={nodes:[
      {id:"a",label:"A",column:0,row:0,children:[{id:"child",label:"Child"}]},
      {id:"b",label:"B",column:1,row:0},
    ],edges:[{from:"child",to:"b"}]};
    expect(await rules(graph)).toEqual(new Set());
  });

  test("ignores same-owner edges when checking top-level connectivity",async()=>{
    const graph:Graph={nodes:[
      {id:"a",label:"A",column:0,row:0,children:[{id:"child",label:"Child"}]},
      {id:"b",label:"B",column:1,row:0},
    ],edges:[{from:"a",to:"child"},{from:"child",to:"b"}]};
    const found=await rules(graph);
    expect(found).not.toContain("directed-cycle");
    expect(found).not.toContain("directed-reachability");
  });

  test("audit specifically compares the SVG in the Diagram section",async()=>{
    const root=mkdtempSync(join(runDir,"diagram-section-"));
    try {
      mkdirSync(join(root,"_diagrams"));mkdirSync(join(root,"_content"));
      const svg=renderDiagram(base);
      writeFileSync(join(root,"_diagrams","fixture.json"),JSON.stringify(base));
      writeFileSync(join(root,"_diagrams","fixture.svg"),svg);
      writeFileSync(join(root,"_content","fixture.md"),`## Earlier\n${svg.replace(">fixture<",">other<")}\n\n## Diagram\n${svg}\n`);
      expect((await auditCorpus({root})).summary.errors).toBe(0);
    }finally{rmSync(root,{recursive:true,force:true});}
  });

  test("requires a matching SVG inside Diagram, before later headings and outside fences",async()=>{
    const root=mkdtempSync(join(runDir,"diagram-boundary-"));
    try {
      mkdirSync(join(root,"_diagrams"));mkdirSync(join(root,"_content"));
      const svg=renderDiagram(base);
      writeFileSync(join(root,"_diagrams","fixture.json"),JSON.stringify(base));
      writeFileSync(join(root,"_diagrams","fixture.svg"),svg);
      writeFileSync(join(root,"_content","fixture.md"),`## Diagram\n\`\`\`html\n${svg}\n\`\`\`\n\n## Later\n${svg}\n`);
      const found=(await auditCorpus({root})).diagrams.flatMap(d=>d.findings.map(f=>f.rule));
      expect(found).toContain("inline-svg-missing");
    }finally{rmSync(root,{recursive:true,force:true});}
  });

  test("same-column routes use a clear direct route before trying a side lane",async()=>{
    const graph:Graph={nodes:[
      {id:"a",label:"A",column:0,row:0},{id:"b",label:"B",column:0,row:1},
    ],edges:[{from:"a",to:"b"},{from:"b",to:"a"}]};
    const svg=renderDiagram(graph);
    expect(svg).toContain('data-from="a" data-to="b" d="M120,90 L120,118"');
    expect(svg).not.toContain('data-from="b" data-to="a" d="M120,118 L120,90"');
  });

  test("same-column side lanes leave and enter endpoints perpendicularly",async()=>{
    const graph:Graph={nodes:[
      {id:"a",label:"A",column:0,row:0},{id:"b",label:"B",column:0,row:1},{id:"c",label:"C",column:0,row:2},
    ],edges:[{from:"a",to:"c"},{from:"b",to:"a"}]};
    const svg=renderDiagram(graph);
    expect(svg).toContain('data-from="a" data-to="c" d="M210,60 L220,60 Q230,60 230,70 L230,226 Q230,236 220,236 L210,236"');
    expect(svg).toContain('data-from="b" data-to="a" d="M120,118 L120,90"');
    expect(await rules(graph,svg)).not.toContain("edge-through-node");
    expect(await rules(graph,svg)).not.toContain("edge-through-endpoint");
  });

  test("detects connector interiors passing through endpoint boxes",async()=>{
    const graph:Graph={nodes:[
      {id:"a",label:"A",column:0,row:0},{id:"b",label:"B",column:0,row:1},
    ],edges:[{from:"b",to:"a"}]};
    const svg=renderDiagram(graph).replace(/(data-from="b" data-to="a" d=")[^"]+("[^>]*>)/,'$1M120,60 L120,178$2');
    expect(await rules(graph,svg)).toContain("edge-through-endpoint");
  });

  test("routes parent and own-child in both directions without crossing endpoint boxes",async()=>{
    const graph:Graph={nodes:[{id:"group",label:"Group",column:0,row:0,children:[{id:"left",label:"Left"},{id:"right",label:"Right"}]}],edges:[{from:"group",to:"left"},{from:"left",to:"group"}]};
    const svg=renderDiagram(graph);
    expect(svg).toMatch(/data-from="group" data-to="left" d="M79,90 L79,98"/);
    expect(svg).toMatch(/data-from="left" data-to="group" d="M93,98 L93,90"/);
    const found=await rules(graph,svg);
    expect(found).not.toContain("edge-through-endpoint");
    expect(found).not.toContain("edge-through-node");
    expect(found).not.toContain("edge-overlap");
  });

  test("converges fan-out and fan-in edges onto shared trunks without overlap warnings",async()=>{
    const graph:Graph={
      nodes:[
        {id:"src",label:"Source",column:0,row:1},
        {id:"t1",label:"Tier 1",column:1,row:0},
        {id:"t2",label:"Tier 2",column:1,row:1},
        {id:"t3",label:"Tier 3",column:1,row:2},
        {id:"dst",label:"Result",column:2,row:1},
      ],
      edges:[
        {from:"src",to:"t1"},{from:"src",to:"t2"},{from:"src",to:"t3"},
        {from:"t1",to:"dst"},{from:"t2",to:"dst"},{from:"t3",to:"dst"},
      ],
    };
    const svg=renderDiagram(graph);
    expect(svg.match(/M210,148 /g)?.length).toBe(3);
    expect(svg.match(/510,148"/g)?.length).toBe(3);
    expect([...await rules(graph,svg)]).toEqual([]);
  });

  test("picks minimal-bend fallback routes and widens grouped label gaps",async()=>{
    const reciprocal:Graph={
      nodes:[{id:"r",label:"Root",column:0,row:0},{id:"a",label:"A",column:1,row:0},{id:"b",label:"B",column:2,row:0}],
      edges:[{from:"r",to:"a"},{from:"a",to:"b"},{from:"b",to:"a"}],
    };
    const recSvg=renderDiagram(reciprocal);
    expect(recSvg).toContain('data-from="a" data-to="b" d="M450,60 L510,60"');
    expect(recSvg).toContain('data-from="b" data-to="a" d="M510,74 L450,74"');
    expect([...await rules(reciprocal,recSvg)]).toEqual([]);

    const uLoop:Graph={
      nodes:[
        {id:"r",label:"Root",column:0,row:0},
        {id:"a",label:"A",column:1,row:0},{id:"mid",label:"Mid",column:2,row:0},{id:"c",label:"C",column:3,row:0},
      ],
      edges:[{from:"r",to:"a"},{from:"a",to:"mid"},{from:"mid",to:"c"},{from:"c",to:"a"}],
    };
    const uSvg=renderDiagram(uLoop);
    expect(uSvg).toContain('data-from="c" data-to="a" d="M840,90 L840,100 Q840,110 830,110 L370,110 Q360,110 360,100 L360,90"');
    expect([...await rules(uLoop,uSvg)]).toEqual([]);

    const groupedLabel:Graph={
      nodes:[
        {id:"g",label:"Group",column:0,row:0,children:[{id:"c1",label:"C1"},{id:"c2",label:"C2"}]},
        {id:"next",label:"Next",column:1,row:0},
      ],
      edges:[{from:"g",to:"next",label:"native code"}],
    };
    expect([...await rules(groupedLabel,renderDiagram(groupedLabel))]).toEqual([]);
  });

  test("routes between sibling children through their facing side ports",async()=>{
    const graph:Graph={nodes:[{id:"group",label:"Group",column:0,row:0,children:[{id:"left",label:"Left"},{id:"right",label:"Right"}]}],edges:[{from:"left",to:"right"}]};
    const svg=renderDiagram(graph);
    expect(svg).toMatch(/data-from="left" data-to="right" d="M120,122 L128,122"/);
    const found=await rules(graph,svg);
    expect(found).not.toContain("edge-through-endpoint");
  });

  test("uses owner columns for child endpoints in backward routes",async()=>{
    const graph:Graph={nodes:[
      {id:"group",label:"Group",column:1,row:0,children:[{id:"child",label:"Child"}]},
      {id:"target",label:"Target",column:0,row:0},
    ],edges:[{from:"child",to:"target"}]};
    const svg=renderDiagram(graph);
    expect(svg).toMatch(/data-from="child" data-to="target" d="M/);
    expect(await rules(graph,svg)).not.toContain("edge-through-node");
  });

  test("routes above blockers into a grouped target with a child",async()=>{
    const graph:Graph={nodes:[
      {id:"a",label:"A",column:0,row:0},
      {id:"b",label:"B",column:1,row:0},
      {id:"c",label:"C",column:2,row:0,children:[{id:"child",label:"Child"}]},
    ],edges:[{from:"a",to:"c"}]};
    const svg=renderDiagram(graph);
    expect(svg).not.toMatch(/data-from="a" data-to="c" d="M210,60 L510,60"/);
    const found=await rules(graph,svg);
    expect(found).not.toContain("edge-through-node");
    expect(found).not.toContain("edge-through-endpoint");
  });

  test("routes blocked grouped sources around their children and intervening boxes",async()=>{
    const graph:Graph={nodes:[
      {id:"group",label:"Group",column:0,row:0,children:[{id:"child",label:"Child"}]},
      {id:"blocker",label:"Blocker",column:1,row:0},
      {id:"target",label:"Target",column:2,row:0},
    ],edges:[{from:"group",to:"blocker"},{from:"blocker",to:"target"},{from:"group",to:"target"}]};
    const found=await rules(graph);
    expect(found).not.toContain("edge-through-node");
    expect(found).not.toContain("edge-through-endpoint");
  });

  test("assigns distinct lanes and labels to opposite fallback routes",async()=>{
    const graph:Graph={nodes:[
      {id:"a",label:"A",column:0,row:0},{id:"b",label:"B",column:1,row:0},{id:"c",label:"C",column:2,row:0},
    ],edges:[{from:"a",to:"c",label:"forward"},{from:"c",to:"a",label:"back"}]};
    const found=await rules(graph);
    expect(found).not.toContain("edge-overlap");
    const svg=renderDiagram(graph);
    expect(new Set([...svg.matchAll(/edge-label">([^<]+)</g)].map(m=>m[1]))).toEqual(new Set(["forward","back"]));
    expect(found).not.toContain("label-through-node");
    expect(found).not.toContain("label-overlap");
  });

  test("reserves measured label boxes and avoids reciprocal or long label overlap",async()=>{
    const graph:Graph={nodes:[{id:"a",label:"A",column:0,row:0},{id:"b",label:"B",column:2,row:0}],edges:[
      {from:"a",to:"b",label:"a substantially longer request label"},
      {from:"b",to:"a",label:"reply"},
    ]};
    const found=await rules(graph);
    expect(found).not.toContain("label-through-node");
    expect(found).not.toContain("label-overlap");
  });

  test("keeps upper-channel labels inside the viewBox",async()=>{
    const nodes:NonNullable<Graph["nodes"]>=Array.from({length:5},(_,i)=>({id:String.fromCharCode(65+i).toLowerCase(),label:String.fromCharCode(65+i),column:i,row:0}));
    const graph:Graph={nodes,edges:[{from:"a",to:"d",label:"Slow path"},{from:"b",to:"e",label:"Fast path"},{from:"b",to:"c",label:"Direct"}]};
    const svg=renderDiagram(graph);
    const found=await rules(graph,svg);
    expect(found).not.toContain("label-viewbox");
    expect(found).not.toContain("label-through-node");
  });

  test("detects a label outside the viewBox",async()=>{
    const graph:Graph={nodes:[{id:"a",label:"A",column:0,row:0},{id:"b",label:"B",column:1,row:0}],edges:[{from:"a",to:"b",label:"move"}]};
    const svg=renderDiagram(graph).replace(/(<text data-from="a" data-to="b"[^>]* y=")[^"]+("[^>]*>move)/,'$1-1$2');
    expect(await rules(graph,svg)).toContain("label-viewbox");
  });

  test("detects a label inside a node or overlapping another label",async()=>{
    const graph:Graph={nodes:[{id:"a",label:"A",column:0,row:0},{id:"b",label:"B",column:1,row:0}],edges:[{from:"a",to:"b",label:"move"},{from:"b",to:"a",label:"other"}]};
    const inside=renderDiagram(graph).replace(/(<text data-from="a" data-to="b"[^>]* x=")[^"]+(" y=")[^"]+("[^>]*>move)/,'$120$2 30$3');
    expect(await rules(graph,inside)).toContain("label-through-node");
    const overlap=renderDiagram(graph).replace(/(<text data-from="b" data-to="a"[^>]* x=")[^"]+(" y=")[^"]+("[^>]*>other)/,'$1300$2 50$3')
      .replace(/(<text data-from="a" data-to="b"[^>]* x=")[^"]+(" y=")[^"]+("[^>]*>move)/,'$1300$2 50$3');
    expect(await rules(graph,overlap)).toContain("label-overlap");
  });

  test("detects overlapping collinear edge segments",async()=>{
    const graph:Graph={nodes:[{id:"a",label:"A",column:0,row:0},{id:"b",label:"B",column:2,row:0},{id:"c",label:"C",column:0,row:1},{id:"d",label:"D",column:2,row:1}],edges:[{from:"a",to:"b"},{from:"c",to:"d"}]};
    const svg=renderDiagram(graph).replace(/(data-from="c" data-to="d" d=")[^"]+("[^>]*>)/, '$1M210,60 L510,60$2');
    expect(await rules(graph,svg)).toContain("edge-overlap");
  });

  test("detects node overlap",async()=>{
    const svg=renderDiagram(base).replace('x="510" y="30" width="180"','x="430" y="30" width="180"').replace(/x="600"/g,'x="520"');
    expect(await rules(base,svg)).toContain("node-overlap");
  });

  test("detects a connector through an unrelated node",async()=>{
    const graph:Graph={title:"cross",nodes:[
      {id:"a",label:"A",column:0,row:0},{id:"obstacle",label:"Obstacle",column:1,row:0},{id:"c",label:"C",column:2,row:0},
    ],edges:[{from:"a",to:"c"}]};
    // The renderer routes around obstacles, so draw the straight path by hand.
    const svg=renderDiagram(graph).replace(/(<path[^>]* data-to="c"[^>]*d=")M[^"]*("[^>]*>)/,'$1M210,60 L510,60$2').replace(/(<path data-from="a")/, '$1');
    expect(await rules(graph,svg)).toContain("edge-through-node");
  });

  test("renderer routes a blocked edge below the intervening node",async()=>{
    const graph:Graph={title:"cross",nodes:[
      {id:"a",label:"A",column:0,row:0},{id:"obstacle",label:"Obstacle",column:1,row:0},{id:"c",label:"C",column:2,row:0},
    ],edges:[{from:"a",to:"c"}]};
    expect(await rules(graph)).toEqual(new Set(["disconnected-graph"]));
  });

  test("renderer routes backward edges from the source's left side",async()=>{
    const graph:Graph={title:"back",nodes:[
      {id:"a",label:"A",column:0,row:0},{id:"b",label:"B",column:1,row:0},{id:"c",label:"C",column:1,row:1},
    ],edges:[{from:"a",to:"b"},{from:"c",to:"a"}]};
    expect(await rules(graph)).toEqual(new Set());
  });

  test("detects connector crossings",async()=>{
    const graph:Graph={title:"cross",nodes:[
      {id:"a",label:"A",column:0,row:0},{id:"b",label:"B",column:0,row:1},
      {id:"c",label:"C",column:1,row:0},{id:"d",label:"D",column:1,row:1},
    ],edges:[{from:"a",to:"d"},{from:"b",to:"c"}]};
    expect(await rules(graph)).toContain("edge-crossing");
  });

  test("detects missing arrow paths",async()=>{
    const svg=renderDiagram(base).replace(/ marker-end="url\(#ahs\)"/,'');
    expect(await rules(base,svg)).toContain("edge-count");
  });

  test("detects wrong markers",async()=>{
    const svg=renderDiagram(base).replace('marker-end="url(#ahs)"','marker-end="url(#ah)"');
    expect(await rules(base,svg)).toContain("edge-marker");
  });

  test("detects an accent marker on a neutral edge",async()=>{
    const graph=clone(base);graph.edges[0].accent=false;
    const svg=renderDiagram(graph).replace('marker-end="url(#ah)"','marker-end="url(#ahs)"');
    expect(await rules(graph,svg)).toContain("edge-marker");
  });

  test("rejects unsupported and incomplete SVG path commands",async()=>{
    for(const d of ['M210,60 H270','M210,60 L']){
      const svg=renderDiagram(base).replace('d="M210,60 L270,60"',`d="${d}"`);
      expect(await rules(base,svg)).toContain("svg-parse");
    }
  });

  test("detects endpoints detached from boxes",async()=>{
    const svg=renderDiagram(base).replace('d="M210,60 L270,60"','d="M220,60 L270,60"');
    expect(await rules(base,svg)).toContain("edge-start");
  });

  test("detects geometry outside the viewBox",async()=>{
    const svg=renderDiagram(base).replace('viewBox="0 0 720 114"','viewBox="0 0 600 114"');
    const found=await rules(base,svg);
    expect(found.has("box-viewbox")||found.has("edge-viewbox")).toBe(true);
  });

  test("detects low-contrast theme text",async()=>{
    const svg=renderDiagram(base).replace('.sub { fill: #243b53; }','.sub { fill: #5070a0; }');
    expect(await rules(base,svg)).toContain("text-contrast");
  });

  test("detects JSON/SVG title disagreement",async()=>{
    const svg=renderDiagram(base).replace(">fixture<",">different<");
    expect(await rules(base,svg)).toContain("svg-title");
  });

  test("does not mistake matching node text for the footer title",async()=>{
    const graph=clone(base);graph.nodes[0].sub="fixture";
    const svg=renderDiagram(graph).replace(/<text x="360" y="110" text-anchor="middle" class="sub">fixture<\/text>/,'<text x="360" y="110" text-anchor="middle" class="sub">missing</text>');
    expect(await rules(graph,svg)).toContain("svg-title");
  });
});
