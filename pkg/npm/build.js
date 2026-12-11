// Writes lists.js from the list files in list-builder/, which hold one Capitalised word per line.
// The build fails if a list has a word twice.
import{readFileSync,writeFileSync}from'fs'

const dir=import.meta.dirname
const lists=Object.fromEntries(['adjectives','surnames'].map(f=>
  [f,readFileSync(`${dir}/../../list-builder/${f}.txt`,'utf8').trim().split('\n')]))

for(const[k,l]of Object.entries(lists)){
  if(new Set(l).size!=l.length)throw Error(`${k} has duplicates`)
  if(!l.every(w=>/^[A-Z][a-z]+$/.test(w)))throw Error(`${k} has a word that is not Capitalised letters`)
}
writeFileSync(`${dir}/lists.js`,Object.entries(lists)
  .map(([k,l])=>`export const ${k}=${JSON.stringify(l.join(' '))}.split(' ')\n`).join(''))
console.log(lists.adjectives.length,'adjectives,',lists.surnames.length,'surnames')
