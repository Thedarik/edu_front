import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import type { TopicInput } from "../types";

const emptyForm: TopicInput = {
  title: "",
  description: "",
  url: "",
  content: "",
};

export function TopicFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const topicId = Number(id);

  const [form, setForm] = useState<TopicInput>(emptyForm);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isEdit) return;

    async function loadTopic() {
      try {
        const topic = await api.getTopic(topicId);
        setForm({
          title: topic.title,
          description: topic.description,
          url: topic.url,
          content: topic.content,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load topic");
      } finally {
        setLoading(false);
      }
    }

    loadTopic();
  }, [isEdit, topicId]);

  function updateField<K extends keyof TopicInput>(key: K, value: TopicInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    try {
      if (isEdit) {
        await api.updateTopic(topicId, form);
        navigate(`/topics/${topicId}/tests`);
      } else {
        const created = await api.createTopic(form);
        navigate(`/topics/${created.id}/tests`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save topic");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="empty">Loading topic...</div>;
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h2>{isEdit ? "Edit Topic" : "Add Topic"}</h2>
          <p>Title, YouTube URL, description and full topic content</p>
        </div>
        <Link className="btn btn-secondary" to="/topics">
          Back to Topics
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form className="card form-grid" onSubmit={handleSubmit}>
        <label>
          Title
          <input
            value={form.title}
            onChange={(e) => updateField("title", e.target.value)}
            required
          />
        </label>

        <label>
          Short Description
          <textarea
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
            required
          />
        </label>

        <label>
          YouTube Video URL
          <input
            type="url"
            value={form.url}
            onChange={(e) => updateField("url", e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            required
          />
        </label>

        <label>
          Topic Content
          <textarea
            value={form.content}
            onChange={(e) => updateField("content", e.target.value)}
            style={{ minHeight: 220 }}
            required
          />
        </label>

        <div className="form-actions">
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Create Topic"}
          </button>
          {isEdit && (
            <Link className="btn btn-secondary" to={`/topics/${topicId}/tests`}>
              Manage Tests
            </Link>
          )}
        </div>
      </form>
    </>
  );
}
