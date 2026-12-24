const UNB=require('../../engine/core.js'),fs=require('fs'),vm=require('vm');
const sb={window:{}};vm.runInNewContext(fs.readFileSync('../../engine/fonts.js','utf8'),sb);let F=sb.window.UNB_FONTS||sb.UNB_FONTS;
const o={};for(const f of['sans','pebble']){o[f]={};for(const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'){const g=UNB.textLayout(c,F[f],{cap:1});o[f][c]=g.strokes.map(s=>{const r=[];for(let i=0;i<s.length;i+=2)r.push([s[i],s[i+1]]);return r});}}
fs.writeFileSync('glyphs.json',JSON.stringify(o));
