// Downloads the English Wiktionary dump from the WordHashX release, then writes
// adjectives.txt and surnames.txt next to this script.
// Only spellings of two or more letters A-Z are kept, with no capital after the first letter.
// Capitalised spellings the dump tags as a demonym or nationality are left out.
// A word listed both as green and Green is kept once, as green.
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
const isDemonym=c=>/^(Demonyms|Nationalities|[A-Z][a-z]+ demonyms|English informal demonyms)$/.test(c)
const adjectives=new Set,surnames=new Set,demonyms=new Set

for await(const l of createInterface({input:createReadStream(dump).pipe(createGunzip())})){
  const e=JSON.parse(l),w=e.word
  if(!/^[A-Za-z][a-z]+$/.test(w))continue
  const cats=[e,...e.senses||[]].flatMap(o=>o.categories||[]).map(c=>c.name??c)
  if(e.pos=='adj')adjectives.add(w)
  if(cats.some(isSurname))surnames.add(w)
  // The tag can sit on any entry of the spelling, so it is matched by spelling
  if(w[0]<'a'&&cats.some(isDemonym))demonyms.add(w)
}

for(const s of[adjectives,surnames])for(const w of[...s])if(w[0]<'a'&&s.has(w[0].toLowerCase()+w.slice(1)))s.delete(w)

for(const[f,s]of Object.entries({adjectives,surnames})){
  const ws=[...s].filter(w=>!demonyms.has(w)).sort()
  writeFileSync(`${dir}/${f}.txt`,ws.join('\n')+'\n')
  console.log(ws.length,f)
}
