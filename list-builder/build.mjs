// Downloads the English Wiktionary dump from the WiktionaryDump release, then writes
// adjectives.txt and surnames.txt next to this script.
// Only spellings of two or more letters A-Z are kept, with no capital after the first letter.
// Spellings that contain pedo or paedo are left out.
// Capitalised spellings the dump tags as a demonym or nationality are left out.
// Every word then gets a capital first letter and each list is deduplicated, so green and Green are one word.
// Run: bun list-builder/build.mjs
import{createReadStream,createWriteStream,existsSync,writeFileSync}from'fs'
import{createGunzip}from'zlib'
import{createInterface}from'readline'
import{createHash}from'crypto'
import{pipeline}from'stream/promises'
import{Readable}from'stream'

const dir=import.meta.dirname
const name='kaikki.org-dictionary-English.jsonl.gz'
const url=`https://github.com/CRYPTOSOMA/WiktionaryDump/releases/download/dump-2026-10-30/${name}`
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
  if(!/^[A-Za-z][a-z]+$/.test(w)||/pa?edo/i.test(w))continue
  const cats=[e,...e.senses||[]].flatMap(o=>o.categories||[]).map(c=>c.name??c)
  if(e.pos=='adj')adjectives.add(w)
  if(cats.some(isSurname))surnames.add(w)
  // The tag can sit on any entry of the spelling, so it is matched by spelling
  if(w[0]<'a'&&cats.some(isDemonym))demonyms.add(w)
}

const cap=w=>w[0].toUpperCase()+w.slice(1)
for(const[f,s]of Object.entries({adjectives,surnames})){
  const l=[...new Set([...s].filter(w=>!demonyms.has(w)).map(cap))].sort()
  writeFileSync(`${dir}/${f}.txt`,l.join('\n')+'\n')
  console.log(l.length,f)
}
