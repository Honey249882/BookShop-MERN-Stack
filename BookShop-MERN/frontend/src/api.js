const BASE=import.meta.env.VITE_API_URL||'http://localhost:8080/api';
export function token(){return localStorage.getItem('bookshop_token')}
export async function api(path,options={}){const headers={'Content-Type':'application/json',...(options.headers||{})};if(token())headers.Authorization=`Bearer ${token()}`;const res=await fetch(`${BASE}${path}`,{...options,headers});const text=await res.text();let data;try{data=text?JSON.parse(text):null}catch{data=text}if(!res.ok)throw new Error(data?.error||data?.message||data||`Request failed (${res.status})`);return data}
