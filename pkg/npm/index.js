import{shx}from'speckhashx'
import{adjectives,surnames}from'./lists.js'
import{make}from'./core.js'

// Hashes a message to an AdjectiveSurname name. Every name is equally likely.
export const adjectiveSurname=make(adjectives,surnames,shx)
