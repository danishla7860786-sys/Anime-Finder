async function test() {
  const query = `
  query ($search: String) {
    Media (search: $search, type: ANIME) {
      id
      title { romaji english native }
      episodes
      status
      description
      coverImage { large }
      genres
      averageScore
      startDate { year }
    }
  }
  `;
  const res = await fetch('https://graphql.anilist.co', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({ query, variables: { search: "naruto" } })
  });
  const data = await res.json();
  console.log(data.data.Media.title.romaji);
}
test();
