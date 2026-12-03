// Writes lists.js from the list files in list-builder/. Adjectives get a capital first letter,
// and the build fails if two entries of a list would then be the same word.
import{readFileSync,writeFileSync}from'fs'

const dir=import.meta.dirname
const cap=w=>w[0].toUpperCase()+w.slice(1)
const list=f=>readFileSync(`${dir}/../../list-builder/${f}.txt`,'utf8').trim().split('\n').map(cap).sort()
const lists={adjectives:list('adjectives'),surnames:list('surnames')}

for(const[k,l]of Object.entries(lists)){
  if(new Set(l).size!=l.length)throw Error(`${k} has duplicates`)
  if(!l.every(w=>/^[A-Z][a-z]+$/.test(w)))throw Error(`${k} has a word that is not Capitalised letters`)
}
writeFileSync(`${dir}/lists.js`,Object.entries(lists)
  .map(([k,l])=>`export const ${k}=${JSON.stringify(l.join(' '))}.split(' ')\n`).join(''))
console.log(lists.adjectives.length,'adjectives,',lists.surnames.length,'surnames')
