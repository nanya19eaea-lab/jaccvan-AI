import { sql, ensureDb } from './_db.js';
export default async function handler(req,res){
  if(!['GET','DELETE'].includes(req.method)) return res.status(405).json({error:'Method not allowed'});
  try{
    const db=sql(); await ensureDb(db);
    if(req.method==='GET'){
      const rows=await db`SELECT id,role,message,created_at FROM chat_messages ORDER BY id ASC LIMIT 200`;
      return res.status(200).json({messages:rows});
    }
    await db`TRUNCATE TABLE chat_messages RESTART IDENTITY`;
    return res.status(200).json({ok:true});
  }catch(e){return res.status(500).json({error:e.message});}
}
