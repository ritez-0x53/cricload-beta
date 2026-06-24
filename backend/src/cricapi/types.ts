// Raw CricAPI response shapes (subset that we actually use).
export interface CricApiTeamInfo {
  name: string;
  shortname?: string;
  img?: string;
}

export interface CricApiScore {
  r: number;
  w: number;
  o: number;
  inning: string;
}

// export interface CricApiMatch {
//   id: string;
//   name?: string;
//   matchType?: string;
//   status?: string;
//   venue?: string;
//   date?: string;
//   dateTimeGMT?: string;
//   teams?: string[];
//   teamInfo?: CricApiTeamInfo[];
//   score?: CricApiScore[];
//   series_id?: string;
//   matchStarted?: boolean;
//   matchEnded?: boolean;
// }

export interface CricApiMatch {
  id: string;
  name?: string;
  matchType?: string;
  status?: string;
  venue?: string;
  date?: string;
  dateTimeGMT?: string;
  teams?: string[];
  teamInfo?: CricApiTeamInfo[];
  score?: CricApiScore[];
  series_id?: string;

  matchStarted?: boolean;
  matchEnded?: boolean;

  // Very important
  ms?: "fixture" | "live" | "result" | string;
}



export interface CricApiCricScore {
  id: string;
  dateTimeGMT: string;
  matchType: string;
  status: string;
  ms: "fixture" | "live" | "result" | string;
  t1: string;
  t2: string;
  t1s?: string;
  t2s?: string;
  t1img?: string;
  t2img?: string;
  series: string;
}

export interface CricApiEnvelope<T> {
  apikey?: string;
  data: T;
  status?: string;
  info?: { hitsToday?: number; hitsLimit?: number };
}