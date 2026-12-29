
const json=(x,s=200)=>new Response(JSON.stringify({ok:true,preview:true,...x}),{status:s,headers:{'content-type':'application/json','cache-control':'no-store','x-robots-tag':'noindex, nofollow'}});
const now=new Date().toISOString();
const notifications=[
 {id:1,type:'clase_recordatorio',title:'Sesión 6 · Quiero que…',body:'Vista previa: tu próxima clase de prueba.',link:'/es/clase/b11-s06-quiero-que/',created_at:now,read_at:null},
 {id:2,type:'tarea_nueva',title:'Tarea de prueba',body:'Habla un minuto usando quiero que…',link:'/mis-tareas/',created_at:now,read_at:null},
 {id:3,type:'feedback',title:'Comentario de prueba',body:'Buen trabajo hablando.',link:'/notificaciones/',created_at:now,read_at:now}];
async function api(req,url){
 const p=url.pathname;
 if(p==='/api/me')return json({student:{full_name:'Alumno de prueba',email:'preview@spanishwithmo.local',level:'B1.1',grupo:'Grupo preview',group_id:1,status:'active'},access:{state:'active_b11',level:'B1.1'},profile:{name:'Alumno de prueba',phone:'',prefs:{}}});
 if(p==='/api/my-notifications')return json({items:notifications,unread:2});
 if(p.startsWith('/api/my-notifications/'))return json({updated:true});
 if(p==='/api/my-activity')return json({resumen:{hoy:3,respuestas:24,aciertos:19,total:42},por_sesion:[{session_num:6,secciones:4,respuestas:12,aciertos:10,completada:0}],errores_repetidos:[]});
 if(p==='/api/my-tasks')return json({tasks:[{id:1,title:'Habla un minuto',task_title:'Habla un minuto',category:'Conversación',task_type:'audio',session_num:6,due_at:now,status:'pending'}],submissions:[{id:1,tarea:'Tarea de prueba',session_num:6,submitted_at:now,status:'reviewed',score:9,answer_text:'Quiero que practiquemos hablando.',feedback:'Muy bien.',audio_available:0}]});
 if(p.startsWith('/api/my-tasks/')||p==='/api/my-session-submission')return json({saved:false,message:'Preview: no se guardó ningún dato.'});
 if(p==='/api/community/posts')return json({posts:[{id:1,author_name:'Alumno de prueba',body:'Hoy practiqué: quiero que hablemos más.',created_at:now}],comments:{}});
 if(p.startsWith('/api/community/posts/'))return json({saved:false,message:'Preview: publicación desactivada.'});
 if(p==='/api/chat/rooms')return json({rooms:[{id:1,name:'Grupo preview'}]});
 if(p.startsWith('/api/chat/'))return json({messages:[],ticket:'preview-disabled'});
 if(p==='/api/my-payments')return json({payments:[],installments:[]});
 if(p==='/api/search')return json({results:[{title:'Sesión 6 · Quiero que…',url:'/es/clase/b11-s06-quiero-que/',snippet:'Vista previa'}]});
 if(p==='/api/ai/usage')return json({usage:{},limits:{}});
 if(p.startsWith('/api/ai/'))return json({answer:'Preview: IA desactivada.',text:'Preview: IA desactivada.',translation:'Preview: IA desactivada.'});
 if(p==='/api/auth-mode')return json({staff:false});
 if(p==='/api/access-request'||p==='/api/reserva')return json({message:'Preview: solicitud no enviada ni guardada.'});
 if(p==='/api/access-cookie')return json({});
 return json({items:[],results:[],message:'Preview synthetic API'});
}
export default{async fetch(req,env){
 const url=new URL(req.url);
 if(url.pathname.startsWith('/api/'))return api(req,url);
 let res=await env.ASSETS.fetch(req);
 const ct=res.headers.get('content-type')||'';
 const headers=new Headers(res.headers);headers.set('x-robots-tag','noindex, nofollow');headers.set('cache-control','private, no-store');
 res=new Response(res.body,{status:res.status,statusText:res.statusText,headers});
 if(ct.includes('text/html')){
  return new HTMLRewriter().on('body',{element(e){e.prepend('<div role="status" style="position:sticky;top:0;z-index:9999;background:#0F2744;color:#fff;padding:10px 16px;text-align:center;font:600 14px system-ui">PREVIEW PRIVADO · Datos de prueba · No es producción</div>',{html:true})}}).transform(res);
 }
 return res;
}};
