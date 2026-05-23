import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { Cloud, Sun, CloudRain, Wind } from "lucide-react";

type NewsItem = {
  title: string;
  link: string;
};

type WeatherItem = {
  city: string;
  temp: number;
  condition: string;
};

// Open-Meteo mappings
const getWeatherIcon = (code: number) => {
  if (code <= 3) return <Sun className="w-4 h-4 text-yellow-400" />;
  if (code <= 48) return <Cloud className="w-4 h-4 text-gray-300" />;
  if (code <= 67 || code >= 80) return <CloudRain className="w-4 h-4 text-blue-300" />;
  return <Wind className="w-4 h-4 text-gray-200" />;
};

const CITIES = [
  { name: "القاهرة", lat: 30.0444, lon: 31.2357 },
  { name: "الرياض", lat: 24.7136, lon: 46.6753 },
  { name: "دبي", lat: 25.2048, lon: 55.2708 },
  { name: "الكويت", lat: 29.3759, lon: 47.9774 },
  { name: "الدوحة", lat: 25.2854, lon: 51.5310 },
  { name: "مسقط", lat: 23.5859, lon: 58.4059 },
  { name: "المنامة", lat: 26.2235, lon: 50.5876 },
  { name: "لندن", lat: 51.5074, lon: -0.1278 },
  { name: "نيويورك", lat: 40.7128, lon: -74.0060 }
];

const NEWS_SOURCES = [
  { prefix: "مصر", url: "https://news.google.com/rss/headlines/section/geo/EG?hl=ar&gl=EG&ceid=EG:ar" },
  { prefix: "السعودية", url: "https://news.google.com/rss/headlines/section/geo/SA?hl=ar&gl=SA&ceid=SA:ar" },
  { prefix: "الإمارات", url: "https://news.google.com/rss/headlines/section/geo/AE?hl=ar&gl=AE&ceid=AE:ar" },
  { prefix: "الكويت", url: "https://news.google.com/rss/headlines/section/geo/KW?hl=ar&gl=KW&ceid=KW:ar" },
  { prefix: "رياضة", url: "https://news.google.com/rss/headlines/section/topic/SPORTS?hl=ar&gl=EG&ceid=EG:ar" },
  { prefix: "فن وثقافة", url: "https://news.google.com/rss/headlines/section/topic/ENTERTAINMENT?hl=ar&gl=EG&ceid=EG:ar" },
  { prefix: "العالم", url: "https://news.google.com/rss/headlines/section/topic/WORLD?hl=ar&gl=EG&ceid=EG:ar" }
];

export function RealTimeTicker() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [weather, setWeather] = useState<WeatherItem[]>([]);

  useEffect(() => {
    // Fetch News
    const fetchNews = async () => {
      try {
        let allNewsItems: NewsItem[] = [];
        
        for (const source of NEWS_SOURCES) {
          try {
            const proxyUrl = `/api/rss-proxy?url=${encodeURIComponent(source.url)}`;
            const res = await fetch(proxyUrl);
            if (!res.ok) continue;
            const xmlText = await res.text();
            if (!xmlText) continue;
            const parser = new DOMParser();
            const xml = parser.parseFromString(xmlText, "text/xml");
            const items = Array.from(xml.querySelectorAll("item")).slice(0, 3);
            items.forEach(item => {
              const title = item.querySelector("title")?.textContent || "";
              const link = item.querySelector("link")?.textContent || "";
              if (title) allNewsItems.push({ title: `${source.prefix}: ${title}`, link });
            });
          } catch { continue; }
        }
        
        // Shuffle or sort? Let's just put Egypt first, then others mixed.
        setNews(allNewsItems);
      } catch (err) {
        console.error("Failed to fetch news", err);
      }
    };

    // Fetch Weather for selected cities
    const fetchWeather = async () => {
      try {
        const weatherPromises = CITIES.map(async (city) => {
          try {
            const res = await fetch(`/api/weather?lat=${city.lat}&lon=${city.lon}`);
            if (!res.ok) return null;
            const data = await res.json();
            if (!data?.current_weather) return null;
            return {
              city: city.name,
              temp: Math.round(data.current_weather.temperature),
              condition: data.current_weather.weathercode,
            };
          } catch {
            return null;
          }
        });
        
        const results = (await Promise.all(weatherPromises)).filter(Boolean) as WeatherItem[];
        setWeather(results);
      } catch (err) {
        console.error("Failed to fetch weather", err);
      }
    };

    fetchNews();
    fetchWeather();

    // Refresh news every 10 minutes
    const intervalId = setInterval(() => {
      fetchNews();
      fetchWeather();
    }, 10 * 60 * 1000);

    return () => clearInterval(intervalId);
  }, []);

  if (news.length === 0 && weather.length === 0) return null;

  return (
    <div className="bg-[#1a1a2e] text-white border-b border-white/10 overflow-hidden relative flex items-center h-12 z-20 w-full" dir="rtl">
      <div className="bg-destructive text-destructive-foreground font-bold px-4 py-3 flex items-center gap-2 z-10 shrink-0 h-full shadow-xl">
        <span className="w-2.5 h-2.5 rounded-full bg-white animate-pulse"></span>
        عاجل وحول العالم
      </div>
      
      <div className="flex-1 overflow-hidden relative h-full flex items-center">
        <motion.div
          className="whitespace-nowrap absolute right-0 flex items-center gap-10"
          animate={{ x: [0, -10000] }} // Very long translation
          transition={{ repeat: Infinity, ease: "linear", duration: 150 }} // Slower, continuous scroll
        >
          {/* Render 3 identical blocks to ensure a very long seamless loop */}
          {[1, 2, 3].map((blockIdx) => (
            <div key={`block-${blockIdx}`} className="flex items-center gap-10">
              <div className="flex items-center gap-6 px-8 border-l border-white/20">
                {weather.map((w, idx) => (
                  <div key={`w-${blockIdx}-${idx}`} className="flex items-center gap-2 text-sm font-bold text-white/90 bg-white/10 px-3 py-1 rounded-full">
                    {getWeatherIcon(w.condition as unknown as number)}
                    <span>{w.city}: {w.temp}°C</span>
                  </div>
                ))}
              </div>

              {news.map((item, idx) => (
                <div key={`n-${blockIdx}-${idx}`} className="flex items-center gap-4">
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span>
                  <a href={item.link} target="_blank" rel="noopener noreferrer" className="hover:text-secondary hover:underline font-medium text-white transition-colors text-base">
                    {item.title}
                  </a>
                </div>
              ))}
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
