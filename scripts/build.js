import {cp,mkdir,readFile,rm,writeFile} from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});
await mkdir('dist',{recursive:true});
await cp('public','dist',{recursive:true});
const index=await readFile('public/index.html','utf8');
const localizedIndex=(locale,canonicalPath)=>{
  const isZh=locale==='zh';
  const title=isZh?'Atlas 天枢 · 运行时治理基础设施':'Atlas 天枢 · Runtime Governance Infrastructure';
  const description=isZh?'Atlas 天枢运行时治理基础设施——已冻结、已脱敏的调查工作区演示':'Atlas Runtime Governance Infrastructure — frozen, sanitized investigation workspace demonstration';
  const canonical=`https://atlas-investigation-ui.vercel.app/${canonicalPath}/`;
  return index
    .replace('<html lang="en">',`<html lang="${isZh?'zh-CN':'en'}">`)
    .replace(/<title>.*?<\/title>/,`<title>${title}</title>`)
    .replace(/<meta name="description" content=".*?">/,`<meta name="description" content="${description}">`)
    .replace('<link rel="alternate" hreflang="en"',`<link rel="canonical" href="${canonical}">\n  <link rel="alternate" hreflang="en"`);
};
for(const route of ['en','zh','demo/tier1','demo/investigation','demo/sensor-fae','demo/cto']){
  await mkdir(`dist/${route}`,{recursive:true});
  await writeFile(`dist/${route}/index.html`,localizedIndex(route==='zh'?'zh':'en',route));
}
await writeFile('dist/index.html',localizedIndex('en','en'));
console.log('Built bilingual static Atlas frozen-baseline routes; no API or runner included.');
