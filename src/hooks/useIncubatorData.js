import { useState, useEffect } from 'react';

const GAS_URL = "https://script.google.com/macros/s/AKfycbytJj6CHW90TjbVDhPlbrF_93fZAS18Wy9A_qqxqUuyoP8RlhYK46W-X6trtIvETK4fZw/exec";

export function useIncubatorData(pollingIntervalMs = 10000) {
  const [data, setData] = useState({ latest: null, history: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      const response = await fetch(GAS_URL);
      if (!response.ok) throw new Error('Gagal mengambil data dari Google Sheets');
      const result = await response.json();
      
      if (result.status === 'success') {
        setData({
          latest: result.latest,
          history: result.history
        });
        setError(null);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, pollingIntervalMs);
    return () => clearInterval(interval);
  }, [pollingIntervalMs]);

  return { ...data, loading, error, refetch: fetchData };
}