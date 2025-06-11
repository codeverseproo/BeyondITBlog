'use client';

import { useState, useEffect } from 'react';

export default function IndexingDashboard() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    successful: 0,
    failed: 0,
    lastUpdate: null
  });

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const response = await fetch('/api/indexing/logs');
      const data = await response.json();
      setLogs(data.logs || []);
      calculateStats(data.logs || []);
    } catch (error) {
      console.error('Failed to fetch logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (logEntries) => {
    const today = new Date().toDateString();
    const todayLogs = logEntries.filter(log => 
      new Date(log.timestamp).toDateString() === today
    );

    const successful = todayLogs.filter(log => log.level === 'success').length;
    const failed = todayLogs.filter(log => log.level === 'error').length;
    const lastUpdate = logEntries.length > 0 ? logEntries[0].timestamp : null;

    setStats({
      total: todayLogs.length,
      successful,
      failed,
      lastUpdate
    });
  };

  const triggerBulkIndexing = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/indexing/trigger-bulk', {
        method: 'POST'
      });
      const result = await response.json();
      
      if (response.ok) {
        alert(`Bulk indexing completed: ${result.summary.successful} successful, ${result.summary.failed} failed`);
        fetchLogs(); // Refresh logs
      } else {
        alert(`Error: ${result.error}`);
      }
    } catch (error) {
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-8">Loading...</div>;
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Indexing Dashboard</h1>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Today's Total</h3>
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Successful</h3>
          <p className="text-2xl font-bold text-green-600">{stats.successful}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Failed</h3>
          <p className="text-2xl font-bold text-red-600">{stats.failed}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Last Update</h3>
          <p className="text-sm text-gray-900">
            {stats.lastUpdate ? new Date(stats.lastUpdate).toLocaleString() : 'Never'}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="mb-8">
        <button
          onClick={triggerBulkIndexing}
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-2 rounded-lg font-medium"
        >
          {loading ? 'Processing...' : 'Trigger Bulk Indexing'}
        </button>
      </div>

      {/* Recent Logs */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b">
          <h2 className="text-lg font-semibold">Recent Activity</h2>
        </div>
        <div className="divide-y">
          {logs.slice(0, 50).map((log, index) => (
            <div key={index} className="px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className={`inline-block w-2 h-2 rounded-full ${
                    log.level === 'success' ? 'bg-green-500' :
                    log.level === 'error' ? 'bg-red-500' : 'bg-blue-500'
                  }`}></span>
                  <span className="text-sm font-medium">{log.message}</span>
                </div>
                <span className="text-xs text-gray-500">
                  {new Date(log.timestamp).toLocaleString()}
                </span>
              </div>
              {log.data && (
                <div className="mt-2 text-xs text-gray-600 bg-gray-50 p-2 rounded">
                  <pre>{JSON.stringify(log.data, null, 2)}</pre>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
