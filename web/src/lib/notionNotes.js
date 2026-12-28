// Build only. No search or traversal. Only explicitly selected public pages
// can supply their title and public URL. No private blocks enter the site.
export async function notionNotes({ids='',token='',request=fetch}={}){
 if(!token||!ids)return []
 const result=[]
 const unique=new Set(ids.split(',').map(id=>id.trim().replaceAll('-','').toLowerCase()))
 for(const id of unique){
  if(!/^[a-f0-9]{32}$/.test(id))continue
  try{
   const response=await request('https://api.notion.com/v1/pages/'+id,{
    headers:{Authorization:'Bearer '+token,'Notion-Version':'2025-09-03'},
    redirect:'error',signal:AbortSignal.timeout(8000)
   })
   if(!response.ok)throw Error()
   const page=await response.json()
   if(!page.public_url||page.archived||page.in_trash)continue
   const href=new URL(page.public_url)
   if(href.protocol!=='https:'||href.username||href.password)continue
   const prop=Object.values(page.properties).find(item=>item.type==='title'||Array.isArray(item.title))
   const title=prop?.title.map(item=>item.plain_text).join('').trim()
   if(title)result.push({title,href:href.href})
  }catch{console.warn('A selected Notion note could not be verified and was skipped.')}
 }
 return result
}
