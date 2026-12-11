// Writes lists.js from the list files in list-builder/, which hold one Capitalised word per line,
// and copies LICENSE and THIRD_PARTY_NOTICES in from the repo root so the package ships them.
// The build fails if a list has a word twice.
import{readFileSync,writeFileSync,copyFileSync}from'fs'

const dir=import.meta.dirname,root=`${dir}/../..`
const lists=Object.fromEntries(['adjectives','surnames'].map(f=>
  [f,readFileSync(`${root}/list-builder/${f}.txt`,'utf8').trim().split('\n')]))

for(const[k,l]of Object.entries(lists)){
  if(new Set(l).size!=l.length)throw Error(`${k} has duplicates`)
  if(!l.every(w=>/^[A-Z][a-z]+$/.test(w)))throw Error(`${k} has a word that is not Capitalised letters`)
}
writeFileSync(`${dir}/lists.js`,'// Word lists from Wiktionary, under CC BY-SA 4.0 and the GFDL, not CC0: see THIRD_PARTY_NOTICES\n'
  +Object.entries(lists).map(([k,l])=>`export const ${k}=${JSON.stringify(l.join(' '))}.split(' ')\n`).join(''))
for(const f of['LICENSE','THIRD_PARTY_NOTICES'])copyFileSync(`${root}/${f}`,`${dir}/${f}`)
console.log(lists.adjectives.length,'adjectives,',lists.surnames.length,'surnames')
