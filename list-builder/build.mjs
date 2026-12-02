// Downloads the English Wiktionary dump from the WordHashX release, then writes
// adjectives.txt and surnames.txt next to this script.
// Only spellings made purely of the letters A-Z are kept, with no capital after the first letter.
// Run: bun list-builder/build.mjs
import{createReadStream,createWriteStream,existsSync,writeFileSync}from'fs'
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

const isSurname=c=>/^English (.+ )?surnames$/.test(c)&&!c.includes('given names')
const adjectives=new Set,surnames=new Set

for await(const l of createInterface({input:createReadStream(dump).pipe(createGunzip())})){
  const e=JSON.parse(l)
  if(!/^[A-Za-z][a-z]*$/.test(e.word))continue
  if(e.pos=='adj')adjectives.add(e.word)
  if([e,...e.senses||[]].some(o=>o.categories?.some(c=>isSurname(c.name??c))))surnames.add(e.word)
}

for(const[f,s]of Object.entries({adjectives,surnames})){
  writeFileSync(`${dir}/${f}.txt`,[...s].sort().join('\n')+'\n')
  console.log(s.size,f)
}
