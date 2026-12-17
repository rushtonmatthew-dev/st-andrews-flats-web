"use client";

import { useEffect, useState } from "react";

type Stats = {
  active: number;
  pending: number;
  unsubscribed: number;
  total: number;
  byType: Record<string, number>;
};

export default function SubscriberStats() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/subscribers")
      .then((r) => r.json())
      .then(setStats)
      .catch(() => setError("Failed to load"));
  }, []);

  return (
    <main className="max-w-lg mx-auto py-16 px-6">
      <h1 className="text-2xl font-bold mb-8">Subscriber Stats</h1>
      {error && <p className="text-red-600">{error}</p>}
      {!stats && !error && <p className="text-gray-500">Loading…</p>}
      {stats && (
        <div className="space-y-4">
          <Stat label="Active (confirmed)" value={stats.active} accent />
          <Stat label="Pending (unconfirmed)" value={stats.pending} />
          <Stat label="Unsubscribed" value={stats.unsubscribed} />
          <Stat label="Total ever" value={stats.total} />
          {Object.keys(stats.byType).length > 0 && (
            <div className="pt-4 border-t">
              <p className="text-sm text-gray-500 mb-2">Active by type</p>
              {Object.entries(stats.byType).map(([type, count]) => (
                <Stat key={type} label={type} value={count} />
              ))}
            </div>
          )}
        </div>
      )}
    </main>
  );
}

function Stat({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  return (
    <div className="flex justify-between items-center py-3 border-b">
      <span className="text-gray-700">{label}</span>
      <span className={`text-xl font-semibold ${accent ? "text-blue-700" : ""}`}>{value}</span>
    </div>
  );
}
