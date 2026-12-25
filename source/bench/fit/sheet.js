const fit=require("./fit.js"),D=require("./designs.js"),fs=require("fs");
const which=process.argv[2],J=[],add=(d,o,l)=>{const r=fit(d,o);r.label=l+(r.size?`  ${r.size.map(v=>v.toFixed(0)).join(" x ")} mm`:"");delete r.legs;J.push(r);console.log(r.label,r.ok,JSON.stringify(r.notes),Math.round(r.lengthMM),r.closest)};
if(which=="joins")for(const [n,t] of [["inBox","Box"],["onOval","Oval"]])for(const [j,l] of [[0,"Hidden"],[1,"Touching"],[2,"Strong"]])add(D[n]("FRED","80"),{w:.84,join:j},l);
if(which=="names")for(const n of ["inBox","onOval"])for(const [a,b] of [["JO","5"],["MAXWELL","16"],["KATHERINE","100"]])for(const j of [0,2])add(D[n](a,b),{w:.84,join:j},j?"Strong":"Hidden");
if(which=="needles")for(const n of ["inBox","onOval"])for(const w of [.84,1.19,1.54]){const d=D[n]("FRED","80");add(d,{w,join:0},w+" mm needle, same design");}
if(which=="small")for(const n of ["inBox","onOval"])for(const j of [0,1,2])for(const w of [.84,1.19,1.54]){const d=D[n]("FRED","80"),s=fit.smallest(d,{w,join:j},.6*w/.84);console.log(n,j,w,s);if(s)add(fit.scaled(d,s*1.001),{w,join:j},w+" mm needle, "+["Hidden","Touching","Strong"][j]+", letters "+(11*s).toFixed(1)+" mm;");}
fs.writeFileSync("jobs-"+which+".json",JSON.stringify(J));
