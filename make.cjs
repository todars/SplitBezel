const fs=require('node:fs'),read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'');
const core=read('core.mjs').replaceAll('export ','');
const code=['src/en','src/i18n','src/engine','src/data','src/render','src/move','src/studio','picker','src/presets','src/design','src/style4','src/finish4','src/input','src/pad','src/ui','src/extras','editor','src/finish5','src/onboarding','src/live'].map(n=>read(n+'.js')).join('\n;\n');
const layouts=JSON.stringify(JSON.parse(read('src/layouts.json'))).replaceAll('<','\\u003c');
const bundle='const layouts8='+layouts+';\n'+'const P7=(()=>{'+core+';return {Workspace,layout,record,target,appearance}})();\n'+code+'\nboot7();addExtras7();startI18n8();';
new (require('node:vm').Script)(bundle);
const html=read('src/page.html').replace(/<script src=engine>[\s\S]*?<\/html>/,()=>'<script>'+bundle+'</script></html>').replace('</style>',()=>read('src/ui.css')+'</style>');
fs.writeFileSync('overlay.html',html);
