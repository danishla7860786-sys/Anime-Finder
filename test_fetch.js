async function test() {
  const res = await fetch('https://kitsu.io/api/edge/anime?filter[text]=naruto');
  const data = await res.json();
  console.log(data.data[0].attributes.canonicalTitle);
}
test();
