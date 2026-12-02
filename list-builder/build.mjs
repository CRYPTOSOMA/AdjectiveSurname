// Downloads the English Wiktionary dump from the WordHashX release, then writes
// adjectives.txt, surnames.txt and animals.txt next to this script.
// Nothing is filtered out. Run: bun list-builder/build.mjs
import{createReadStream,createWriteStream,existsSync,readFileSync,writeFileSync}from'fs'
import{createGunzip}from'zlib'
import{createInterface}from'readline'
import{createHash}from'crypto'
import{pipeline}from'stream/promises'
import{Readable}from'stream'

const dir=import.meta.dirname
const name='kaikki.org-dictionary-English.jsonl.gz'
const url=`https://github.com/CRYPTOSOMA/WordHashX/releases/download/dump-2026-10-30/${name}`
const sha='4d03b6cba283744756c57ff661c2c6cbfe34fcf8ff513a966576cf7d97e91a99'
const dump=`${dir}/../${name}`

if(!existsSync(dump)){
  console.log('downloading',url)
  const r=await fetch(url)
  if(!r.ok)throw Error(`download failed: ${r.status}`)
  await pipeline(Readable.fromWeb(r.body),createWriteStream(dump))
}
const h=createHash('sha256')
for await(const c of createReadStream(dump))h.update(c)
if(h.digest('hex')!=sha)throw Error('dump checksum mismatch')

// A noun is an animal when it sits in one of the categories listed in animal-categories.txt
const animalCats=new Set(readFileSync(`${dir}/animal-categories.txt`,'utf8').split('\n').filter(Boolean))
const isSurname=c=>/^English (.+ )?surnames$/.test(c)&&!c.includes('given names')
const adjectives=new Set,surnames=new Set,animals=new Set

for await(const l of createInterface({input:createReadStream(dump).pipe(createGunzip())})){
  const e=JSON.parse(l)
  const cats=[e,...e.senses||[]].flatMap(o=>o.categories||[]).map(c=>c.name??c)
  if(e.pos=='adj')adjectives.add(e.word)
  if(cats.some(isSurname))surnames.add(e.word)
  if(e.pos=='noun'&&cats.some(c=>animalCats.has(c)))animals.add(e.word)
}

for(const[f,s]of Object.entries({adjectives,surnames,animals})){
  writeFileSync(`${dir}/${f}.txt`,[...s].sort().join('\n')+'\n')
  console.log(s.size,f)
}
