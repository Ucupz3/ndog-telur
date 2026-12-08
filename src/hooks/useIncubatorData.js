import { useState, useEffect, useCallback, useRef } from 'react';

const GAS_URL = "https://script.google.com/macros/s/AKfycbzXvCaNRVCGKj4srHwqeq4LzzMhEC1FqpfR7_8P85QW_8HIVhI6y-O_J1Xm9PJrQhXgCg/exec";
const FETCH_TIMEOUT_MS = 15000;

const DEFAULT_CONFIG = {
  mode: 'AUTO',
  manual_pct: 0,
  target: 37.7,
  max_safe: 41.0,
};

async function fetchJson(url, timeoutMs = FETCH_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { cache: 'no-store', signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export function useIncubatorData(pollingIntervalMs = 10000) {
  const [data, setData] = useState({
    latest: null,
    history: [],
    config: { ...DEFAULT_CONFIG },
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const mountedRef = useRef(true);
  const inFlightRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const fetchData = useCallback(async () => {
    if (inFlightRef.current) return; // hindari request ganda
    inFlightRef.current = true;

    try {
      const url = `${GAS_URL}?action=status&_t=${Date.now()}`;
      const result = await fetchJson(url);

      if (result.status !== 'success') {
        throw new Error(result.message || 'Respons tidak valid');
      }

      if (!mountedRef.current) return;

      setData({
        latest: result.latest || null,
        history: Array.isArray(result.history) ? result.history : [],
        config: {
          mode: String(result.mode ?? result.latest?.mode ?? DEFAULT_CONFIG.mode).toUpperCase(),
          manual_pct: Number(result.manual_pct ?? result.latest?.heat ?? DEFAULT_CONFIG.manual_pct),
          target: Number(result.target ?? DEFAULT_CONFIG.target),
          max_safe: Number(result.max_safe ?? DEFAULT_CONFIG.max_safe),
        },
      });
      setError(null);
      setLastUpdated(new Date());
    } catch (err) {
      if (!mountedRef.current) return;
      if (err.name === 'AbortError') {
        setError('Timeout mengambil data');
      } else {
        setError(err.message || 'Gagal mengambil data');
      }
    } finally {
      inFlightRef.current = false;
      if (mountedRef.current) setLoading(false);
    }
  }, []);

  const sendCommand = useCallback(async (cmd) => {
    setSending(true);
    try {
      const params = new URLSearchParams({ action: 'control', ...cmd });
      const result = await fetchJson(
        `${GAS_URL}?${params.toString()}&_t=${Date.now()}`,
        FETCH_TIMEOUT_MS
      );
      if (result.status !== 'success') {
        throw new Error(result.message || 'Perintah ditolak server');
      }
      await new Promise((r) => setTimeout(r, 1000)); // beri Sheet waktu update
      await fetchData();
    } catch (err) {
      if (mountedRef.current) setError(err.message || 'Gagal mengirim perintah');
      throw err;
    } finally {
      if (mountedRef.current) setSending(false);
    }
  }, [fetchData]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, pollingIntervalMs);
    return () => clearInterval(interval);
  }, [fetchData, pollingIntervalMs]);

  return { ...data, loading, error, sending, lastUpdated, refetch: fetchData, sendCommand };
}