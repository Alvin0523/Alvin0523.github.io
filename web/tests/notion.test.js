import {test} from 'node:test'
import assert from 'node:assert/strict'
import {notionNotes} from '../src/lib/notionNotes.js'
test('no Notion access without explicitly selected page IDs and a token',async()=>{
 const request=()=>assert.fail('No request expected')
 assert.deepEqual(await notionNotes({request}),[])
 assert.deepEqual(await notionNotes({token:'test',ids:'malformed',request}),[])
})
test('only selected, published pages produce titles and public links',async()=>{
 const ids=['a','b','c','d'].map(x=>x.repeat(32))
 const responses=[{public_url:null},{public_url:'javascript:void(0)'},{public_url:'https://example.notion.site/draft',archived:true},{public_url:'https://example.notion.site/note'}]
 let count=0
 const request=async url=>{
  assert.equal(url,'https://api.notion.com/v1/pages/'+ids[count])
  return {ok:true,json:async()=>({...responses[count++],properties:{Name:{type:'title',title:[{plain_text:'Lab note'}]},Private:{rich_text:['private']}}})}
 }
 assert.deepEqual(await notionNotes({ids:ids.join(','),token:'test',request}),[{title:'Lab note',href:'https://example.notion.site/note'}])
})
