// Builds the hash for a list of adjectives A and a list of surnames S.
// h(message, n) must give n hash bytes, with hashes of different lengths unrelated.
export const make=(A,S,h)=>{
  // N names in all. k is the fewest bytes that can count to N. Of the `span` values k bytes
  // can take, only the first `even` are used: a whole number of passes over the names.
  const N=A.length*S.length
  if(N>2**48)throw RangeError('too many names for exact arithmetic')
  let k=1,span=256
  while(span<N)span*=256,k++
  const even=span-span%N
  // A value past `even` is thrown away and the hash is asked again, one byte longer each time,
  // so every name keeps exactly the same share of the values.
  return m=>{
    for(let n=k;;n++){
      let v=0
      for(const b of h(m,n).subarray(0,k))v=v*256+b
      if(v<even)return A[Math.floor(v%N/S.length)]+S[v%N%S.length]
    }
  }
}
