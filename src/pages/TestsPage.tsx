import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client";
import type { TestItem, Topic } from "../types";

export function TestsPage() {
  const { topicId } = useParams();
  const id = Number(topicId);

  const [topic, setTopic] = useState<Topic | null>(null);
  const [tests, setTests] = useState<TestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const [topicData, testsData] = await Promise.all([
        api.getTopic(id),
        api.getTopicTestsAdmin(id),
      ]);
      setTopic(topicData);
      setTests(testsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tests");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [id]);

  async function handleDelete(test: TestItem) {
    const confirmed = window.confirm(`Delete question #${test.question_number}?`);
    if (!confirmed) return;

    try {
      await api.deleteTest(test.id);
      setMessage("Test deleted successfully");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete test");
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Topic Tests</h2>
          <p>{topic ? topic.title : "Loading..."}</p>
        </div>
        <div className="actions">
          <Link className="btn btn-secondary" to={`/topics/${id}/edit`}>
            Edit Topic
          </Link>
          <Link className="btn btn-primary" to={`/topics/${id}/tests/new`}>
            + Add Test
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="card table-wrap">
        {loading ? (
          <div className="empty">Loading tests...</div>
        ) : tests.length === 0 ? (
          <div className="empty">No tests yet. Add the first question.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Question</th>
                <th>Options</th>
                <th>Correct</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tests.map((test) => (
                <tr key={test.id}>
                  <td>
                    <span className="badge">{test.question_number}</span>
                  </td>
                  <td>{test.question}</td>
                  <td>
                    <div>A. {test.options[0]}</div>
                    <div>B. {test.options[1]}</div>
                    <div>C. {test.options[2]}</div>
                    <div>D. {test.options[3]}</div>
                  </td>
                  <td>
                    <strong>{test.correct_option}</strong>
                  </td>
                  <td>
                    <div className="actions">
                      <Link
                        className="btn btn-secondary"
                        to={`/topics/${id}/tests/${test.id}/edit`}
                      >
                        Edit
                      </Link>
                      <button
                        className="btn btn-danger"
                        type="button"
                        onClick={() => handleDelete(test)}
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
