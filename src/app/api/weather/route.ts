import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

interface WeatherPayload {
  location: string;
  tempC: number;
  humidity: number | null;
  condition: string;
  emoji: string;
  source: 'live' | 'fallback';
  updatedAt: string;
}

let cachedWeather: { data: WeatherPayload; expiresAt: number } | null = null;

function mapWmoCode(code: number): { condition: string; emoji: string } {
  if (code === 0) return { condition: '맑음', emoji: '☀️' };
  if (code === 1 || code === 2) return { condition: '구름 조금', emoji: '⛅' };
  if (code === 3) return { condition: '흐림', emoji: '☁️' };
  if (code === 45 || code === 48) return { condition: '안개', emoji: '🌫️' };
  if ([51, 53, 55, 56, 57].includes(code)) return { condition: '이슬비', emoji: '🌦️' };
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { condition: '비', emoji: '🌧️' };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { condition: '눈', emoji: '🌨️' };
  if ([95, 96, 99].includes(code)) return { condition: '뇌우', emoji: '⛈️' };
  return { condition: '맑음', emoji: '🌤️' };
}

function getSeasonalFallback(): WeatherPayload {
  const month = new Date().getMonth() + 1;
  const tempByMonth: Record<number, number> = {
    1: -2,
    2: 1,
    3: 8,
    4: 15,
    5: 20,
    6: 24,
    7: 27,
    8: 28,
    9: 22,
    10: 16,
    11: 8,
    12: 2,
  };
  return {
    location: '구리·남양주',
    tempC: tempByMonth[month] ?? 15,
    humidity: 50,
    condition: '맑음',
    emoji: '🌤️',
    source: 'fallback',
    updatedAt: new Date().toISOString(),
  };
}

export async function GET() {
  const now = Date.now();
  if (cachedWeather && cachedWeather.expiresAt > now) {
    return NextResponse.json(cachedWeather.data);
  }

  // 의정부교구 동부지역 (구리·남양주) 좌표: 37.5943, 127.1296
  const url =
    'https://api.open-meteo.com/v1/forecast?latitude=37.5943&longitude=127.1296&current=temperature_2m,relative_humidity_2m,weather_code&timezone=Asia%2FSeoul';

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(url, {
      signal: controller.signal,
      cache: 'no-store',
    });
    clearTimeout(timeout);

    if (!res.ok) throw new Error('Weather API failed');

    const json = (await res.json()) as {
      current?: {
        temperature_2m?: number;
        relative_humidity_2m?: number;
        weather_code?: number;
      };
    };

    const temp = json.current?.temperature_2m;
    const code = json.current?.weather_code;
    if (typeof temp !== 'number' || typeof code !== 'number') {
      throw new Error('Malformed weather response');
    }

    const mapped = mapWmoCode(code);
    const payload: WeatherPayload = {
      location: '구리·남양주',
      tempC: Math.round(temp),
      humidity:
        typeof json.current?.relative_humidity_2m === 'number'
          ? Math.round(json.current.relative_humidity_2m)
          : null,
      condition: mapped.condition,
      emoji: mapped.emoji,
      source: 'live',
      updatedAt: new Date().toISOString(),
    };

    cachedWeather = {
      data: payload,
      expiresAt: now + 5 * 60 * 1000,
    };

    return NextResponse.json(payload);
  } catch {
    const fallback = getSeasonalFallback();
    return NextResponse.json(fallback);
  }
}
