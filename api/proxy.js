export const config = {
  runtime: 'edge',
};

const UPSTREAM = 'https://thecursedisle.com';

export default async function handler(request) {
  const url = new URL(request.url);
  const targetPath = url.pathname.replace('/api/proxy', '');
  const targetUrl = UPSTREAM + targetPath + url.search;
  
  const headers = new Headers(request.headers);
  headers.delete('x-forwarded-for');
  headers.delete('x-real-ip');
  
  const randomIP = () => `${Math.floor(Math.random()*223+1)}.${Math.floor(Math.random()*256)}.${Math.floor(Math.random()*256)}.${Math.floor(Math.random()*254+1)}`;
  headers.set('x-forwarded-for', randomIP());
  headers.set('x-real-ip', randomIP());
  
  try {
    const response = await fetch(targetUrl, {
      method: request.method,
      headers: headers,
      body: request.body,
    });
    
    return new Response(response.body, {
      status: response.status,
      headers: response.headers,
    });
  } catch (err) {
    return new Response(JSON.stringify({error: err.message}), {status: 502});
  }
}
