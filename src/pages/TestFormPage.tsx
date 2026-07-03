import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import type { TestInput } from "../types";

const emptyForm: TestInput = {
  question_number: 1,
  question: "",
  option_a: "",
  option_b: "",
  option_c: "",
  option_d: "",
  correct_option: "A",
};

export function TestFormPage() {
  const { topicId, testId } = useParams();
  const topicIdNum = Number(topicId);
  const isEdit = Boolean(testId);
  const testIdNum = Number(testId);
  const navigate = useNavigate();

  const [form, setForm] = useState<TestInput>(emptyForm);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isEdit) return;

    async function loadTest() {
      try {
        const tests = await api.getTopicTestsAdmin(topicIdNum);
        const current = tests.find((test) => test.id === testIdNum);
        if (!current) {
          throw new Error("Test not found");
        }

        setForm({
          question_number: current.question_number,
          question: current.question,
          option_a: current.options[0],
          option_b: current.options[1],
          option_c: current.options[2],
          option_d: current.options[3],
          correct_option: current.correct_option,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load test");
      } finally {
        setLoading(false);
      }
    }

    loadTest();
  }, [isEdit, topicIdNum, testIdNum]);

  useEffect(() => {
    if (isEdit) return;

    async function suggestNumber() {
      try {
        const tests = await api.getTopicTestsAdmin(topicIdNum);
        const nextNumber =
          tests.length === 0
            ? 1
            : Math.max(...tests.map((test) => test.question_number)) + 1;
        setForm((prev) => ({ ...prev, question_number: nextNumber }));
      } catch {
        // ignore
      }
    }

    suggestNumber();
  }, [isEdit, topicIdNum]);

  function updateField<K extends keyof TestInput>(key: K, value: TestInput[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    try {
      if (isEdit) {
        await api.updateTest(testIdNum, form);
      } else {
        await api.createTest(topicIdNum, form);
      }
      navigate(`/topics/${topicIdNum}/tests`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save test");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="empty">Loading test...</div>;
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h2>{isEdit ? "Edit Test" : "Add Test"}</h2>
          <p>Create multiple-choice questions for this topic</p>
        </div>
        <Link className="btn btn-secondary" to={`/topics/${topicIdNum}/tests`}>
          Back to Tests
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <form className="card form-grid" onSubmit={handleSubmit}>
        <label>
          Question Number
          <input
            type="number"
            min={1}
            max={100}
            value={form.question_number}
            onChange={(e) => updateField("question_number", Number(e.target.value))}
            required
          />
        </label>

        <label>
          Question
          <textarea
            value={form.question}
            onChange={(e) => updateField("question", e.target.value)}
            required
          />
        </label>

        <label>
          Option A
          <input
            value={form.option_a}
            onChange={(e) => updateField("option_a", e.target.value)}
            required
          />
        </label>

        <label>
          Option B
          <input
            value={form.option_b}
            onChange={(e) => updateField("option_b", e.target.value)}
            required
          />
        </label>

        <label>
          Option C
          <input
            value={form.option_c}
            onChange={(e) => updateField("option_c", e.target.value)}
            required
          />
        </label>

        <label>
          Option D
          <input
            value={form.option_d}
            onChange={(e) => updateField("option_d", e.target.value)}
            required
          />
        </label>

        <label>
          Correct Answer
          <select
            value={form.correct_option}
            onChange={(e) =>
              updateField("correct_option", e.target.value as TestInput["correct_option"])
            }
          >
            <option value="A">A</option>
            <option value="B">B</option>
            <option value="C">C</option>
            <option value="D">D</option>
          </select>
        </label>

        <div className="form-actions">
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? "Saving..." : isEdit ? "Save Test" : "Create Test"}
          </button>
        </div>
      </form>
    </>
  );
}
