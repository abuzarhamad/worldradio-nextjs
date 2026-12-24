"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AudioLines, Globe2, Heart, LoaderCircle, Pause, Play, Radio, Search, Volume2, Waves } from "lucide-react";
import type { RadioCountry, RadioStation } from "@/types/radio";

type Mode = "popular" | "country" | "favorites" | "genre";
const PAGE_SIZE = 50;
const GENRES = ["Pop", "Rock", "News", "Jazz", "Classical", "Talk", "Sports", "Electronic", "World", "Religious"];

export function RadioExperience() {
  const [stations, setStations] = useState<RadioStation[]>([]);
  const [countries, setCountries] = useState<RadioCountry[]>([]);
  const [country, setCountry] = useState("");
  const [genre, setGenre] = useState("");
  const [mode, setMode] = useState<Mode>("popular");
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [current, setCurrent] = useState<RadioStation | null>(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [hasMore, setHasMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [streamError, setStreamError] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const requestRef = useRef(0);
  const offsetRef = useRef(0);

  useEffect(() => {
    try { setFavorites(JSON.parse(localStorage.getItem("worldradio:favorites") || "[]")); } catch { setFavorites([]); }
    fetch("/api/countries").then((r) => r.ok ? r.json() : Promise.reject()).then(setCountries).catch(() => setCountries([]));
  }, []);

  const loadStations = useCallback(async (reset = true) => {
    const requestId = reset ? ++requestRef.current : requestRef.current;
    if (reset) {
      setLoading(true);
      setStations([]);
      setCurrentPage(0);
      offsetRef.current = 0;
      setHasMore(false);
      setError("");
    }
    else setLoadingMore(true);
    const start = reset ? 0 : offsetRef.current;
    const params = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String(start), order: "clickcount" });
    if (submittedQuery) params.set("search", submittedQuery);
    else if (mode === "country" && country) params.set("country", country);
    else if (mode === "genre" && genre) params.set("tag", genre.toLowerCase());
    try {
      const response = await fetch(`/api/stations?${params.toString()}`);
      if (!response.ok) throw new Error("The radio directory is temporarily unavailable.");
      const data = await response.json() as RadioStation[];
      if (requestId !== requestRef.current) return;
      setStations((previous) => reset ? data : [...previous, ...data]);
      offsetRef.current = start + data.length;
      setHasMore(data.length === PAGE_SIZE);
      setError("");
    } catch (err) {
      if (requestId === requestRef.current) setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      if (requestId === requestRef.current) { setLoading(false); setLoadingMore(false); }
    }
  }, [country, genre, mode, submittedQuery]);

  useEffect(() => {
    if (mode === "favorites") {
      requestRef.current += 1;
      setLoading(false);
      setLoadingMore(false);
      setError("");
      setCurrentPage(0);
    }
    else void loadStations(true);
  }, [mode, country, genre, submittedQuery, loadStations]);

  useEffect(() => {
    if (mode !== "favorites" && !loading && !loadingMore && !error && hasMore && stations.length === (currentPage + 1) * PAGE_SIZE) {
      void loadStations(false);
    }
  }, [currentPage, error, hasMore, loadStations, loading, loadingMore, mode, stations.length]);

  const visibleStations = useMemo(() => {
    const results = mode === "favorites" ? stations.filter((station) => favorites.includes(station.stationuuid)) : stations;
    return results.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);
  }, [currentPage, stations, favorites, mode]);
  const canGoNext = mode === "favorites"
    ? stations.filter((station) => favorites.includes(station.stationuuid)).length > (currentPage + 1) * PAGE_SIZE
    : hasMore && stations.length >= (currentPage + 1) * PAGE_SIZE;

  function toggleFavorite(id: string) {
    setFavorites((previous) => {
      const next = previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id];
      localStorage.setItem("worldradio:favorites", JSON.stringify(next));
      return next;
    });
  }

  async function playStation(station: RadioStation) {
    const audio = audioRef.current;
    if (!audio) return;
    setCurrent(station); setStreamError(false); audio.src = station.url_resolved || station.url;
    try { await audio.play(); setPlaying(true); }
    catch { setPlaying(false); setStreamError(true); }
  }

  async function togglePlayback() {
    const audio = audioRef.current;
    if (!audio || !current) return;
    if (audio.paused) { try { await audio.play(); setPlaying(true); setStreamError(false); } catch { setStreamError(true); } }
    else { audio.pause(); setPlaying(false); }
  }

  function chooseMode(next: Mode) {
    setMode(next); setCountry(""); setGenre(""); setSubmittedQuery(""); setQuery("");
  }

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setMode("popular"); setCountry(""); setGenre(""); setSubmittedQuery(query.trim());
  }

  useEffect(() => { if (audioRef.current) audioRef.current.volume = volume; }, [volume]);

  return <main className="app-shell">
    <header className="topbar"><a className="brand" href="#top" aria-label="WorldRadio home"><span className="brand-mark"><Radio size={22}/></span><span>WORLD<span className="brand-accent">RADIO</span></span></a><div className="top-status"><span className="live-dot"/> GLOBAL RADIO DIRECTORY</div></header>

    <section className="hero" id="top"><div className="hero-copy"><div className="eyebrow"><Waves size={15}/> ONE PLANET. A MILLION SOUNDS.</div><h1>Hear the world.<br/><span>Live.</span></h1><p className="hero-description">Discover radio stations from every corner of the planet. Find your frequency, explore new cultures, and tune in instantly.</p>
      <form className="search-form" onSubmit={submitSearch}><Search size={19}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search stations, countries, cities..." aria-label="Search radio stations"/><button type="submit">Explore stations</button></form>
      <div className="hero-stats"><div><strong>{countries.length ? `${countries.length}+` : "Worldwide"}</strong><small>countries</small></div><div><strong>24 / 7</strong><small>listen anytime</small></div><div><strong>Live</strong><small>radio streams</small></div></div>
    </div><div className="hero-art" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="planet"><div className="planet-shine"/></div><span className="orbit-satellite"/><span className="art-spark spark-one">✦</span><span className="art-spark spark-two">✧</span></div></section>

    <section className="discovery"><div className="section-heading"><div><div className="eyebrow muted-eyebrow">TUNE INTO SOMETHING NEW</div><h2>Explore the frequencies</h2><p>Find your next favorite station.</p></div><div className="directory-count"><AudioLines size={17}/><span>Global directory</span></div></div>
      <nav className="mode-tabs" aria-label="Station filters"><button className={mode === "popular" ? "active" : ""} onClick={() => chooseMode("popular")}>✦ <span>Popular</span></button><button className={mode === "country" ? "active" : ""} onClick={() => chooseMode("country")}><Globe2 size={15}/> <span>By country</span></button><button className={mode === "genre" ? "active" : ""} onClick={() => chooseMode("genre")}><AudioLines size={15}/> <span>Genres</span></button><button className={mode === "favorites" ? "active" : ""} onClick={() => chooseMode("favorites")}><Heart size={15}/> <span>Favorites</span><span className="fav-count">{favorites.length}</span></button></nav>
      {mode === "country" && <div className="filter-select"><label htmlFor="country">Choose a country</label><select id="country" value={country} onChange={(e) => setCountry(e.target.value)}><option value="">Select a country...</option>{countries.map((item) => <option key={item.iso_3166_1 || item.name} value={item.name}>{item.name} · {item.stationcount.toLocaleString()} stations</option>)}</select></div>}
      {mode === "genre" && <div className="genre-chips">{GENRES.map((item) => <button key={item} className={genre === item ? "selected" : ""} onClick={() => setGenre(item)}>{item}</button>)}</div>}
      <div className="results-heading"><h3>{mode === "favorites" ? "Your favorites" : submittedQuery ? `Results for “${submittedQuery}”` : mode === "country" && country ? `Radio in ${country}` : mode === "genre" && genre ? `${genre} stations` : "Popular around the world"}</h3><span>{mode === "favorites" ? `${visibleStations.length} saved` : `${stations.length} stations loaded`}</span></div>
      {loading ? <div className="state-panel"><LoaderCircle className="spinner" size={24}/><span>Finding your frequency...</span></div> : error && stations.length === 0 ? <div className="state-panel error-state"><strong>We couldn't reach the radio directory.</strong><span>{error}</span><button onClick={() => void loadStations(true)}>Try again</button></div> : visibleStations.length === 0 && loadingMore ? <div className="state-panel"><LoaderCircle className="spinner" size={24}/><span>Loading this page...</span></div> : visibleStations.length === 0 && error ? <div className="state-panel error-state"><strong>We couldn't load this page.</strong><span>{error}</span><button onClick={() => void loadStations(false)}>Try again</button></div> : visibleStations.length === 0 ? <div className="state-panel"><Radio size={25}/><strong>{mode === "favorites" ? "No favorites yet" : mode === "country" && !country ? "Choose a country to explore" : mode === "genre" && !genre ? "Choose a genre to explore" : "No stations found"}</strong><span>{mode === "favorites" ? "Tap the heart on any station to save it here." : "Try another search or filter."}</span></div> : <div className="station-grid">{visibleStations.map((station) => <article className="station-card" key={station.stationuuid}><div className="station-art">{station.favicon ? <img src={station.favicon} alt="" onError={(e) => { e.currentTarget.style.display = "none"; }}/> : <span>{station.countrycode || "♫"}</span>}<span className="art-fallback">♫</span></div><div className="station-details"><strong title={station.name}>{station.name || "Untitled station"}</strong><span>{[station.country, station.state, station.tags?.split(",").slice(0, 1).join("")].filter(Boolean).join(" · ") || "Online radio"}</span><small>{station.codec || "STREAM"}{station.bitrate ? ` · ${station.bitrate} kbps` : ""}</small></div><div className="station-actions"><button className={`favorite-button ${favorites.includes(station.stationuuid) ? "is-favorite" : ""}`} onClick={() => toggleFavorite(station.stationuuid)} aria-label={favorites.includes(station.stationuuid) ? "Remove favorite" : "Add favorite"}><Heart size={17} fill={favorites.includes(station.stationuuid) ? "currentColor" : "none"}/></button><button className="play-button" onClick={() => void playStation(station)} aria-label={`Play ${station.name}`}><Play size={15} fill="currentColor"/></button></div></article>)}</div>}
      {(mode === "favorites" ? stations.filter((station) => favorites.includes(station.stationuuid)).length > PAGE_SIZE : stations.length > PAGE_SIZE || hasMore) && <div className="station-pagination"><button className="load-more" disabled={currentPage === 0} onClick={() => setCurrentPage((page) => page - 1)}>Previous</button><span>Page {currentPage + 1}{!canGoNext ? " · Last page" : ""}{loadingMore && <><LoaderCircle size={14} className="spinner"/> Fetching next page...</>}</span><button className="load-more" disabled={!canGoNext} onClick={() => setCurrentPage((page) => page + 1)}>Next</button></div>}
      {error && stations.length > 0 && visibleStations.length > 0 && <div className="page-error">{error} <button onClick={() => void loadStations(false)}>Retry</button></div>}
    </section>
    <footer className="footer"><span>WORLD<span className="brand-accent">RADIO</span></span><span>Streams are provided by independent broadcasters. Availability may vary.</span></footer>

    <section className="player-bar" aria-label="Audio player"><div className="player-station-art"><AudioLines size={21}/></div><div className="player-track"><strong>{current?.name || "Choose a station to begin"}</strong><span>{streamError ? "This stream could not be played. Try another station." : current ? [current.country, current.state].filter(Boolean).join(" · ") || "Live radio" : "Your world, your soundtrack"}</span></div><div className="player-controls"><button className="main-play" onClick={() => void togglePlayback()} disabled={!current} aria-label={playing ? "Pause" : "Play"}>{playing ? <Pause size={19} fill="currentColor"/> : <Play size={19} fill="currentColor"/>}</button></div><div className="volume-control"><Volume2 size={17}/><input type="range" min="0" max="1" step="0.01" value={volume} onChange={(e) => setVolume(Number(e.target.value))} aria-label="Volume"/></div><div className={`player-live ${playing ? "is-playing" : ""}`}><span/>{playing ? "LIVE" : "READY"}</div></section>
    <audio ref={audioRef} onPlaying={() => { setPlaying(true); setStreamError(false); }} onPause={() => setPlaying(false)} onError={() => { setPlaying(false); setStreamError(true); }} />
  </main>;
}
