import { sql, ensureDb } from './_db.js';

export default async function handler(req,res){
  if(req.method!=='GET') return res.status(405).json({ok:false,error:'Method not allowed'});
  try{
    const db=sql();
    await db`SELECT 1`;
    await ensureDb(db);
    return res.status(200).json({ok:true,database:true,openai:Boolean(process.env.OPENAI_API_KEY),model:process.env.OPENAI_MODEL||'gpt-5.5'});
  }catch(e){
    return res.status(500).json({ok:false,database:false,openai:Boolean(process.env.OPENAI_API_KEY),model:process.env.OPENAI_MODEL||'gpt-5.5',error:e.message});
  }
}
