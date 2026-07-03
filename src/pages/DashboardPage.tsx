import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";

export function DashboardPage() {
  const [topicsCount, setTopicsCount] = useState(0);
  const [testsCount, setTestsCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const topics = await api.getTopics();
        const testsPerTopic = await Promise.all(
          topics.map((topic) => api.getTopicTestsAdmin(topic.id)),
        );
        setTopicsCount(topics.length);
        setTestsCount(testsPerTopic.reduce((sum, tests) => sum + tests.length, 0));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load dashboard");
      }
    }

    load();
  }, []);

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Dashboard</h2>
          <p>Manage topics, videos, content and tests</p>
        </div>
        <Link className="btn btn-primary" to="/topics/new">
          + New Topic
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <span>Total Topics</span>
          <strong>{topicsCount}</strong>
        </div>
        <div className="stat-card">
          <span>Total Tests</span>
          <strong>{testsCount}</strong>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Quick Actions</h3>
        <div className="actions">
          <Link className="btn btn-secondary" to="/topics">
            View Topics
          </Link>
          <Link className="btn btn-secondary" to="/topics/new">
            Add Topic
          </Link>
        </div>
      </div>
    </>
  );
}
