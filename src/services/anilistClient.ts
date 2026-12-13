import { ApolloClient, InMemoryCache, HttpLink, gql } from '@apollo/client';

const client = new ApolloClient({
  link: new HttpLink({ uri: '/api/anime-graphql' }),
  cache: new InMemoryCache(),
});

export const GET_ANIME_DETAILS = gql`
  query GetAnimeDetails($id: Int) {
    Media(id: $id, type: ANIME) {
      id
      title { romaji english native }
      coverImage { large }
      bannerImage
      description
      genres
      episodes
      status
      format
      startDate { year month day }
      studios(isMain: true) { nodes { name } }
      averageScore
      popularity
      characters(role: MAIN, sort: ROLE) {
        nodes {
          name { full }
          image { large }
        }
      }
      staff(sort: RELEVANCE) {
        nodes {
          name { full }
          role
        }
      }
      trailer { id site }
    }
  }
`;

export default client;
