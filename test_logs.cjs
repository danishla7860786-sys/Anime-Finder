const test = async () => {
  const fetch = (await import('node-fetch')).default;
  const res = await fetch('http://localhost:3000/api/recommend', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt: '10 anime like One Piece', conversationContext: [] })
  });
  const data = await res.json();
  console.log(JSON.stringify(data, null, 2));
}
test();
