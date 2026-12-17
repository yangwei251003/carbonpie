import { TRANSPORT_SINGLE_ENTRY_KM_MAX as limit } from '@/constants/carbon';
import { calculateAvoided } from './calculateAvoided';

// A hypothetical first trip, independent of the user's actual daily allowance.
const freshDay = { transportKmIncludedToday: 0, standbyIncludedCountToday: 0 };

export function compareCommute(input: string, roundTrip: boolean, variation: 10 | 20) {
  const text = input.trim().replace(',', '.');
  const km = Number(text);
  if (!/^(?:\d+\.?\d{0,2}|\.\d{1,2})$/.test(text) || !(km > 0 && km <= limit)) return null;
  const total = km * (roundTrip ? 2 : 1);
  const estimate = (type: 'bike' | 'transport_bus') => {
    const at = (percent: number) => calculateAvoided(
      type, { mode: 'transport', km: km * percent / 100, roundTrip }, freshDay,
    ).avoidedKg;
    return { value: at(100), low: at(100 - variation), high: at(100 + variation) };
  };
  const bus = estimate('transport_bus');
  const bike = estimate('bike');
  return {
    total, included: Math.min(total, limit), bus, bike,
    highCapped: total * (100 + variation) > limit * 100,
    difference: Number((bike.value - bus.value).toFixed(4)),
  };
}
