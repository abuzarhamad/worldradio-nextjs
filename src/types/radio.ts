export type RadioStation = {
  stationuuid: string;
  name: string;
  url: string;
  url_resolved: string;
  homepage: string;
  favicon: string;
  country: string;
  countrycode: string;
  state: string;
  language: string;
  tags: string;
  votes: number;
  clickcount: number;
  codec: string;
  bitrate: number;
  hls: number;
};

export type RadioCountry = { name: string; stationcount: number; iso_3166_1: string };
