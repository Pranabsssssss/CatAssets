export async function onRequest({ next }) {
  const response = await next();
  if (response.status === 404) {
    return Response.redirect('https://catstate.xyz', 302);
  }
  return response;
}