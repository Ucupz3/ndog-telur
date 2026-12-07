import { useState, useEffect, useCallback } from 'react';

const GAS_URL = "https://script.google.com/macros/s/AKfycbytJj6CHW90TjbVDhPlbrF_93fZAS18Wy9A_qqxqUuyoP8RlhYK46W-X6trtIvETK4fZw/exec";

export function useIncubatorData(pollingIntervalMs = 10000) {
  const [data, setData] = useState({ latest: null, history: [], config: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const response = await fetch(GAS_URL, { cache: 'no-store' });
      if (!response.ok) throw new Error('Gagal mengambil data dari Google Sheets');
      const result = await response.json();

      if (result.status === 'success') {
        setData({
          latest: result.latest,
          history: result.history || [],
          // baca field config yang dipakai ESP32 (fallback kalau kosong)
          config: {
            mode: String(result.mode ?? result.latest?.mode ?? 'AUTO').toUpperCase(),
            manual_pct: Number(result.manual_pct ?? result.latest?.heat ?? 0),
            target: Number(result.target ?? 37.7),
            max_safe: Number(result.max_safe ?? 41.0),
          },
        });
        setError(null);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Kirim perintah kontrol ke Apps Script → Apps Script tulis ke Sheet → ESP32 baca via sync
  const sendCommand = useCallback(async (cmd) => {
    setSending(true);
    try {
      const params = new URLSearchParams({ action: 'control', ...cmd });
      const response = await fetch(`${GAS_URL}?${params.toString()}`, { cache: 'no-store' });
      if (!response.ok) throw new Error('Gagal mengirim perintah ke server');
      // beri jeda supaya Sheet selesai update sebelum refresh
      await new Promise((r) => setTimeout(r, 800));
      await fetchData();
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setSending(false);
    }
  }, [fetchData]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, pollingIntervalMs);
    return () => clearInterval(interval);
  }, [fetchData, pollingIntervalMs]);

  return { ...data, loading, error, sending, refetch: fetchData, sendCommand };
}