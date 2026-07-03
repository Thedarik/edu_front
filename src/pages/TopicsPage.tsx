import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import type { Topic } from "../types";

export function TopicsPage() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function loadTopics() {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getTopics();
      setTopics(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load topics");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTopics();
  }, []);

  async function handleDelete(topic: Topic) {
    const confirmed = window.confirm(`Delete topic "${topic.title}"?`);
    if (!confirmed) return;

    try {
      await api.deleteTopic(topic.id);
      setMessage("Topic deleted successfully");
      await loadTopics();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete topic");
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Topics</h2>
          <p>Create, edit, and manage learning topics</p>
        </div>
        <Link className="btn btn-primary" to="/topics/new">
          + Add Topic
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="card table-wrap">
        {loading ? (
          <div className="empty">Loading topics...</div>
        ) : topics.length === 0 ? (
          <div className="empty">No topics yet. Create your first topic.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Description</th>
                <th>Video URL</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {topics.map((topic) => (
                <tr key={topic.id}>
                  <td>{topic.id}</td>
                  <td>
                    <strong>{topic.title}</strong>
                  </td>
                  <td>{topic.description}</td>
                  <td>
                    <a href={topic.url} target="_blank" rel="noreferrer">
                      Open video
                    </a>
                  </td>
                  <td>
                    <div className="actions">
                      <Link className="btn btn-secondary" to={`/topics/${topic.id}/edit`}>
                        Edit
                      </Link>
                      <Link className="btn btn-secondary" to={`/topics/${topic.id}/tests`}>
                        Tests
                      </Link>
                      <button
                        className="btn btn-danger"
                        type="button"
                        onClick={() => handleDelete(topic)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
