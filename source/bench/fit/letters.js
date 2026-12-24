const fit=require("./fit.js"),D=require("./designs.js"),fs=require("fs");
const J=[];for(const k of ["tile","stand"]){for(const c of "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"){const r=fit(D[k](c),{w:.84,join:0});r.label=r.ok?"":c;J.push(r);if(!r.ok)console.log(k,c,JSON.stringify(r.notes))}}
fs.writeFileSync("jobs-letters.json",JSON.stringify(J));
