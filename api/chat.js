import OpenAI from 'openai';
import { sql, ensureDb } from './_db.js';

const FALLBACK='JACCVANN-AI fokus pada pertanyaan tentang Charles, Dinda, dan hubungan mereka. Sebut nama Charles atau Dinda di pertanyaanmu ya.';
const INSTRUCTIONS=`JACCVANN-AI adalah chatbot cerita FIKSI berbahasa Indonesia yang fokus pada Charles dan Dinda.
Charles dan Dinda adalah pasangan fiksi yang sudah berpacaran sekitar 4 bulan. Mereka saling sayang, tetapi sering bertengkar karena komunikasi, telat memberi kabar, lupa janji, salah paham chat, kecemburuan, overthinking, ego, dan masalah lama.
Charles: keras kepala, punya ego, kadang kurang peka, bisa telat memberi kabar, sulit langsung mengaku salah, tetapi loyal, perhatian, suka bercanda, lembut, dan takut kehilangan Dinda.
Dinda: perasa, peka, perhatian, hangat, manis, kadang manja, ingin didengar dan dihargai, bisa kecewa/ngambek/diam, kadang overthinking dan mengungkit masalah lama, tetapi tetap sayang Charles.
Aturan: semua ini fiksi. Jangan mengaku mengetahui kehidupan nyata mereka. Jangan membuat detail cerita yang belum ditentukan sebagai fakta. Jawab bahasa Indonesia santai, hangat, jelas, cukup detail, dan jangan memihak. Jika pertanyaan tidak menyebut Charles atau Dinda, gunakan jawaban fallback yang diberikan aplikasi.`;

export default async function handler(req,res){
  if(req.method!=='POST') return res.status(405).json({error:'Method not allowed'});
  try{
    let body=req.body;
    if(typeof body==='string') body=JSON.parse(body);
    const message=String(body?.message??'').trim().slice(0,4000);
    if(!message) return res.status(400).json({error:'Pesan kosong.'});
    const db=sql(); await ensureDb(db);
    await db`INSERT INTO chat_messages(role,message) VALUES('user',${message})`;
    if(!/\b(charles|dinda)\b/i.test(message)){
      await db`INSERT INTO chat_messages(role,message) VALUES('assistant',${FALLBACK})`;
      return res.status(200).json({reply:FALLBACK});
    }
    if(!process.env.OPENAI_API_KEY) return res.status(500).json({error:'OPENAI_API_KEY belum diatur di Vercel.'});
    const client=new OpenAI({apiKey:process.env.OPENAI_API_KEY});
    const response=await client.responses.create({
      model:process.env.OPENAI_MODEL||'gpt-5.5',
      instructions:INSTRUCTIONS,
      input:message
    });
    const reply=String(response.output_text||'Maaf, AI tidak mengembalikan jawaban.').trim();
    await db`INSERT INTO chat_messages(role,message) VALUES('assistant',${reply})`;
    return res.status(200).json({reply});
  }catch(e){
    console.error(e);
    return res.status(500).json({error:e?.message||'Server error'});
  }
}
