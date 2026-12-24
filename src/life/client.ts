import {createClient} from '@supabase/supabase-js';
import type {LifeRecord} from './model';
const env = (import.meta as unknown as {env?:Record<string,string>}).env??{};
const url = env.VITE_SUPABASE_URL;
const key = env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const client = url&&key&&!url.includes('YOUR_PROJECT')&&!key.includes('YOUR_PUBLISHABLE') ? createClient(url,key,{auth:{flowType:'pkce',autoRefreshToken:true,persistSession:true,detectSessionInUrl:true}}) : null;
export async function readRecords() { if(!client)throw new Error('Database not configured'); const result:LifeRecord[]=[]; for(let from=0;;from+=500){const {data,error}=await client.from('life_records').select('id,kind,date,value').order('id').range(from,from+499);if(error)throw error;result.push(...(data??[]) as LifeRecord[]);if(!data||data.length<500)break;}return result; }
export async function writeRecord(record:LifeRecord) { if(!client)throw new Error('Database not configured'); const {data:{session},error:authError}=await client.auth.getSession();if(authError)throw authError;if(!session)throw new Error('Please sign in again');const {error}=await client.from('life_records').upsert({...record,user_id:session.user.id,updated_at:new Date().toISOString()},{onConflict:'user_id,id'});if(error)throw error; }
export async function deleteRecord(id:string) { if(!client)throw new Error('Database not configured'); const {error}=await client.from('life_records').delete().eq('id',id);if(error)throw error; }
export async function signIn() { if(!client)throw new Error('Database not configured');const redirectTo=new URL(import.meta.env.BASE_URL,window.location.origin).href;const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo}});if(error)throw error; }
