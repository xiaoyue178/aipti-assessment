import {newSession,publicConfig,submitAssessment} from './assessment.js';

const apiHeaders={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
export async function handleApi(request){
  const url=new URL(request.url);
  const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:apiHeaders});
  if(url.pathname==='/api/config'&&request.method==='GET')return json(publicConfig());
  if(url.pathname==='/api/assessment-sessions'&&request.method==='POST')return json(newSession());
  if(url.pathname==='/api/assessment/submit'&&request.method==='POST'){
    if(request.headers.get('Origin')&&request.headers.get('Origin')!==url.origin)return json({message:'请求来源不匹配。'},403);
    try{
      if(+(request.headers.get('Content-Length')||0)>32768)return json({message:'提交内容过大。'},413);
      const text=await request.text();if(text.length>32768)return json({message:'提交内容过大。'},413);
      const body=JSON.parse(text);if(!body||typeof body!=='object'||Array.isArray(body))return json({message:'提交格式不正确。'},400);
      const result=await submitAssessment(body);return json(result,result.status);
    }catch{return json({message:'提交格式不正确，请重试。'},400);}
  }
  return json({message:'此接口不存在。'},404);
}
