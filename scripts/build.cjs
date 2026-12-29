// Keep source photographs untouched. Ship smaller, same-path assets to Vercel.
const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');
let original = 0, delivered = 0, optimized = 0;
async function copyTree(from, to) {
  await fs.mkdir(to, { recursive: true });
  for (const entry of await fs.readdir(from, { withFileTypes: true })) {
    const source = path.join(from, entry.name), destination = path.join(to, entry.name);
    if (entry.isDirectory()) { await copyTree(source, destination); continue; }
    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name).toLowerCase();
    const isPhoto = /\.(?:jpe?g|png|webp)$/i.test(ext) && !/logo|map_image|capture|getgrubon/i.test(entry.name);
    if (!isPhoto) { await fs.copyFile(source, destination); continue; }
    const input = await fs.readFile(source);
    original += input.length;
    const gallery = source.includes(path.sep + 'gallery_pics' + path.sep);
    const max = gallery ? 1440 : 1600;
    let image = sharp(input).rotate().resize({width:max,height:max,fit:'inside',withoutEnlargement:true});
    if (ext === '.png') image = image.png({compressionLevel:9,palette:true,quality:88});
    else if (ext === '.webp') image = image.webp({quality:80});
    else image = image.jpeg({quality:79,mozjpeg:true,progressive:true});
    let buffer;
    try { buffer = await image.toBuffer(); }
    catch (error) { console.warn('Keeping unprocessable original:',entry.name,error.message); buffer = input; }
    const result = buffer.length < input.length ? buffer : input;
    await fs.writeFile(destination, result);
    delivered += result.length;
    if(result !== input) optimized++;
  }
}
async function build() {
  await fs.rm(output,{recursive:true,force:true});
  await fs.mkdir(output,{recursive:true});
  for (const name of await fs.readdir(root)) {
    if (/\.html$/i.test(name) || ['robots.txt','sitemap.xml','manifest.json'].includes(name))
      await fs.copyFile(path.join(root,name),path.join(output,name));
  }
  await copyTree(path.join(root,'public'),path.join(output,'public'));
  console.log('Optimized '+optimized+' images; '+(original/1048576).toFixed(1)+' MB -> '+(delivered/1048576).toFixed(1)+' MB');
}
build().catch(error=>{console.error(error);process.exitCode=1;});
