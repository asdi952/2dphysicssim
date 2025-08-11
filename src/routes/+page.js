import { redirect } from '@sveltejs/kit';
 
export function load() {
  
  redirect(302, '/sim0'); // needs `throw` in v1
}