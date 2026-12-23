"use client";

import { useEffect, useState } from "react";

const KEY = "todo-app:tasks";
const PRIORITIES = { high: "高", mid: "中", low: "低" };
const CATEGORIES = { work: "仕事", private: "プライベート", other: "その他" };

// 端末の時間帯での今日 (YYYY-MM-DD)
const localDate = () => new Date().toLocaleDateString("sv-SE");
const rate = (list) =>
  list.length ? Math.round((list.filter((t) => t.done).length / list.length) * 100) : 0;

function Select({ label, value, onChange, options, all }) {
  return (
    <label className="field">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {all && <option value="all">すべて</option>}
        {Object.entries(options).map(([k, v]) => (
          <option key={k} value={k}>{v}</option>
        ))}
      </select>
    </label>
  );
}

export default function Home() {
  const [tasks, setTasks] = useState([]);
  const [ready, setReady] = useState(false);
  const [text, setText] = useState("");
  const [priority, setPriority] = useState("mid");
  const [category, setCategory] = useState("work");
  const [due, setDue] = useState("");
  const [fCategory, setFCategory] = useState("all");
  const [fPriority, setFPriority] = useState("all");
  const [removing, setRemoving] = useState([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      // 以前の版のタスクには初期値を補う
      if (Array.isArray(saved))
        setTasks(saved.map((t) => ({ priority: "mid", category: "other", due: "", ...t })));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(tasks));
    } catch {}
  }, [tasks, ready]);

  function addTask(e) {
    e.preventDefault();
    const title = text.trim();
    if (!title) return;
    const id = `${Date.now()}-${Math.random()}`;
    setTasks((list) => [{ id, title, done: false, priority, category, due }, ...list]);
    setText("");
    setDue("");
    // 追加したタスクがフィルターで隠れないようにする
    setFCategory("all");
    setFPriority("all");
  }

  const toggle = (id) =>
    setTasks((list) => list.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  // 消えるアニメーションの後に削除する
  function remove(id) {
    setRemoving((r) => [...r, id]);
    setTimeout(() => setTasks((list) => list.filter((t) => t.id !== id)), 250);
  }

  const shown = tasks.filter(
    (t) =>
      (fCategory === "all" || t.category === fCategory) &&
      (fPriority === "all" || t.priority === fPriority)
  );
  const total = rate(tasks);
  const today = ready ? localDate() : "";

  return (
    <main>
      <h1>ToDo</h1>

      <section className="card stats" aria-label="完了率">
        <div className="donut">
          <svg viewBox="0 0 36 36" aria-hidden="true">
            <circle cx="18" cy="18" r="15.9155" />
            <circle
              className="value" cx="18" cy="18" r="15.9155"
              style={{ strokeDasharray: `${total} 100`, opacity: total ? 1 : 0 }}
            />
          </svg>
          <strong>{total}%</strong>
        </div>
        <div className="bars">
          {Object.entries(CATEGORIES).map(([key, name]) => {
            const list = tasks.filter((t) => t.category === key);
            return (
              <div key={key}>
                <p>
                  <span>{name}</span>
                  <span>{list.filter((t) => t.done).length}/{list.length}</span>
                </p>
                <div className="bar"><i style={{ width: `${rate(list)}%` }} /></div>
              </div>
            );
          })}
        </div>
      </section>

      <form className="card" onSubmit={addTask}>
        <div className="row">
          <input
            className="title" value={text} placeholder="新しいタスク" aria-label="新しいタスク"
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.nativeEvent.isComposing || e.keyCode === 229))
                e.preventDefault();
            }}
          />
          <button className="add" disabled={!ready || !text.trim()}>追加</button>
        </div>
        <div className="row">
          <Select label="優先度" value={priority} onChange={setPriority} options={PRIORITIES} />
          <Select label="カテゴリ" value={category} onChange={setCategory} options={CATEGORIES} />
          <label className="field">
            締め切り日
            <input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
          </label>
        </div>
      </form>

      <div className="row filters">
        <Select label="カテゴリで絞り込み" value={fCategory} onChange={setFCategory} options={CATEGORIES} all />
        <Select label="優先度で絞り込み" value={fPriority} onChange={setFPriority} options={PRIORITIES} all />
      </div>

      <ul>
        {shown.map((t) => (
          <li
            key={t.id}
            className={`card ${t.priority} ${t.done ? "done" : ""} ${removing.includes(t.id) ? "out" : ""}`}
          >
            <label className="task">
              <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} />
              <span>
                <b>{t.title}</b>
                <small>
                  <em>優先度 {PRIORITIES[t.priority]}</em>
                  <em>{CATEGORIES[t.category]}</em>
                  {t.due && (
                    <em className={!t.done && t.due < today ? "late" : ""}>
                      {!t.done && t.due < today ? "期限切れ " : t.due === today ? "今日まで " : "締切 "}
                      {t.due.replaceAll("-", "/")}
                    </em>
                  )}
                </small>
              </span>
            </label>
            <button className="del" onClick={() => remove(t.id)} aria-label={`「${t.title}」を削除`}>
              削除
            </button>
          </li>
        ))}
      </ul>
      {ready && shown.length === 0 && (
        <p className="empty">
          {tasks.length ? "条件に合うタスクはありません" : "タスクを追加してみましょう"}
        </p>
      )}
    </main>
  );
}
