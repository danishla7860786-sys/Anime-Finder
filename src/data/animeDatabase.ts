import { VerifiedAnimeItem } from '../types';

export const VERIFIED_ANIME_DB: Record<string, VerifiedAnimeItem> = {
  'one piece': {
    id: 'one-piece',
    title: 'One Piece',
    englishTitle: 'One Piece',
    japaneseTitle: 'ワンピース (Wan Pīsu)',
    poster: 'https://cdn.myanimelist.net/images/anime/6/73245l.jpg',
    verificationStatus: 'SUCCESS',
    status: 'Airing',
    rating: 8.72,
    year: 1999,
    seasons: '1 Continuous Series (21+ Story Arcs)',
    episodes: '1,120+ TV Episodes',
    episodeBreakdown: {
      tvSeasons: '1 Continuous Series (21 Arcs: East Blue to Egghead)',
      tvEpisodes: '1,120+ Regular TV Episodes (Ongoing)',
      specials: '13 TV Specials & Recaps',
      movies: '15 Theatrical Movies (Film Red, Stampede, Strong World, etc.)',
      note: 'TV episodes are strictly separated from theatrical movies & OVAs.'
    },
    genres: ['Action', 'Adventure', 'Fantasy', 'Shounen'],
    hindiDub: 'Verified',
    englishDub: 'Verified',
    streaming: [
      { name: 'Crunchyroll', region: 'Global & India', audio: ['Japanese Sub', 'English Dub'], url: 'https://www.crunchyroll.com/series/GRMG8ZQZR/one-piece', verified: true },
      { name: 'Netflix', region: 'India & Global', audio: ['Japanese', 'English Dub', 'Hindi Dub (East Blue & select arcs)'], url: 'https://www.netflix.com/title/80107103', verified: true },
    ],
    seasonsList: [
      {
        seasonNumber: 1,
        title: 'Season 1: East Blue Arc',
        releaseYear: 1999,
        episodes: 61,
        episodeRange: 'Ep 1 - 61',
        status: 'Finished',
        languages: ['Japanese Sub', 'English Dub', 'Hindi Dub'],
        poster: 'https://cdn.myanimelist.net/images/anime/6/73245l.jpg',
        watchUrl: 'https://www.netflix.com/title/80107103',
        synopsis: 'Luffy sets sail, gains his rubber abilities, meets Zoro, Nami, Usopp, Sanji, and defeats Arlong.'
      },
      {
        seasonNumber: 2,
        title: 'Season 2: Alabasta Saga',
        releaseYear: 2001,
        episodes: 74,
        episodeRange: 'Ep 62 - 135',
        status: 'Finished',
        languages: ['Japanese Sub', 'English Dub', 'Hindi Dub'],
        poster: 'https://cdn.myanimelist.net/images/anime/1244/138851l.jpg',
        watchUrl: 'https://www.crunchyroll.com/series/GRMG8ZQZR/one-piece',
        synopsis: 'The Straw Hats enter the Grand Line, team up with Princess Vivi, and overthrow Crocodile.'
      },
      {
        seasonNumber: 3,
        title: 'Season 3: Sky Island / Skypiea',
        releaseYear: 2003,
        episodes: 71,
        episodeRange: 'Ep 136 - 206',
        status: 'Finished',
        languages: ['Japanese Sub', 'English Dub'],
        poster: 'https://cdn.myanimelist.net/images/anime/1105/138852l.jpg',
        watchUrl: 'https://www.crunchyroll.com/series/GRMG8ZQZR/one-piece',
        synopsis: 'The crew rides the Knock Up Stream to the mythical sky island and fights Enel.'
      },
      {
        seasonNumber: 4,
        title: 'Season 4: Water 7 & Enies Lobby',
        releaseYear: 2005,
        episodes: 119,
        episodeRange: 'Ep 207 - 325',
        status: 'Finished',
        languages: ['Japanese Sub', 'English Dub'],
        poster: 'https://cdn.myanimelist.net/images/anime/1908/138853l.jpg',
        watchUrl: 'https://www.crunchyroll.com/series/GRMG8ZQZR/one-piece',
        synopsis: 'The Straw Hats declare war on the World Government to rescue Robin.'
      },
      {
        seasonNumber: 5,
        title: 'Season 5: Summit War (Marineford & Impel Down)',
        releaseYear: 2009,
        episodes: 131,
        episodeRange: 'Ep 385 - 516',
        status: 'Finished',
        languages: ['Japanese Sub', 'English Dub'],
        poster: 'https://cdn.myanimelist.net/images/anime/1487/138854l.jpg',
        watchUrl: 'https://www.crunchyroll.com/series/GRMG8ZQZR/one-piece',
        synopsis: 'Luffy invades the greatest military fortress to rescue his brother Portgas D. Ace.'
      },
      {
        seasonNumber: 6,
        title: 'Season 6: Wano Country Arc',
        releaseYear: 2019,
        episodes: 191,
        episodeRange: 'Ep 892 - 1085',
        status: 'Finished',
        languages: ['Japanese Sub', 'English Dub'],
        poster: 'https://cdn.myanimelist.net/images/anime/1769/137688l.jpg',
        watchUrl: 'https://www.crunchyroll.com/series/GRMG8ZQZR/one-piece',
        synopsis: 'Luffy awakens Gear 5 and confronts the Emperor of the Sea, Kaido, in Wano.'
      },
      {
        seasonNumber: 7,
        title: 'Season 7: Egghead Island Arc',
        releaseYear: 2024,
        episodes: '35+ (Ongoing)',
        episodeRange: 'Ep 1086 - Ongoing',
        status: 'Airing',
        languages: ['Japanese Sub', 'English Dub'],
        poster: 'https://cdn.myanimelist.net/images/anime/1083/140645l.jpg',
        watchUrl: 'https://www.crunchyroll.com/series/GRMG8ZQZR/one-piece',
        synopsis: 'The Straw Hats arrive at the futuristic island of Dr. Vegapunk and uncover the Void Century.'
      }
    ],
    moviesList: [
      { type: 'Movie', title: 'One Piece Film: Red', releaseYear: 2022, runtime: '115 min', poster: 'https://cdn.myanimelist.net/images/anime/1208/123637l.jpg', watchUrl: 'https://www.crunchyroll.com', note: 'Featuring Uta and Shanks' },
      { type: 'Movie', title: 'One Piece: Stampede', releaseYear: 2019, runtime: '101 min', poster: 'https://cdn.myanimelist.net/images/anime/1047/98877l.jpg', watchUrl: 'https://www.netflix.com', note: 'Pirates Expo and Douglas Bullet battle' },
      { type: 'Movie', title: 'One Piece Film: Gold', releaseYear: 2016, runtime: '120 min', poster: 'https://cdn.myanimelist.net/images/anime/3/80004l.jpg', watchUrl: 'https://www.crunchyroll.com' },
      { type: 'Movie', title: 'One Piece Film: Z', releaseYear: 2012, runtime: '108 min', poster: 'https://cdn.myanimelist.net/images/anime/7/43837l.jpg', watchUrl: 'https://www.crunchyroll.com' },
      { type: 'Movie', title: 'One Piece Film: Strong World', releaseYear: 2009, runtime: '113 min', poster: 'https://cdn.myanimelist.net/images/anime/10/18840l.jpg', watchUrl: 'https://www.netflix.com' }
    ],
    specialsList: [
      { type: 'Special', title: 'Episode of East Blue: Luffy and His 4 Friends\' Great Adventure', releaseYear: 2017, runtime: '106 min', episodes: 1 },
      { type: 'Special', title: 'Episode of Sabo: Bond of Three Brothers', releaseYear: 2015, runtime: '107 min', episodes: 1 },
      { type: 'Special', title: 'One Piece: Monsters 103 Mercies Dragon Damnation (ONA)', releaseYear: 2024, runtime: '25 min', episodes: 1 }
    ],
    synopsis: 'Monkey D. Luffy and the Straw Hat Pirates sail across the Grand Line in search of the legendary One Piece to become King of the Pirates.',
    reason: 'World-renowned adventure anime with over 1,120+ weekly episodes and 15 movies.',
    sourceLinks: [
      { title: 'MyAnimeList Entry (ID: 21)', url: 'https://myanimelist.net/anime/21/One_Piece' },
      { title: 'Official Crunchyroll Stream', url: 'https://www.crunchyroll.com/series/GRMG8ZQZR/one-piece' },
    ]
  }
};
