"use client";

import { useEffect, useState } from "react";

const KEY = "todo-app:tasks";

export default function Home() {
  const [tasks, setTasks] = useState([]);
  const [text, setText] = useState("");
  const [today, setToday] = useState("");
  const [ready, setReady] = useState(false);

  // 初回表示時にブラウザから読み込む
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(saved)) setTasks(saved);
    } catch {}
    setToday(
      new Date().toLocaleDateString("ja-JP", {
        month: "long",
        day: "numeric",
        weekday: "long",
      })
    );
    setReady(true);
  }, []);

  // 変更のたびに保存する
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
    setTasks([...tasks, { id, title, done: false }]);
    setText("");
  }

  const toggleTask = (id) =>
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const deleteTask = (id) => setTasks(tasks.filter((t) => t.id !== id));

  const remaining = tasks.filter((t) => !t.done).length;

  return (
    <main>
      <header>
        <h1>{today || "\u00a0"}</h1>
        <p aria-live="polite">
          {!ready
            ? "読み込み中…"
            : tasks.length === 0
              ? "タスクを追加してみましょう"
              : remaining === 0
                ? "すべて完了しました"
                : `残り${remaining}件`}
        </p>
      </header>

      <form onSubmit={addTask}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            // 日本語変換を確定するEnterでは追加しない
            if (e.key === "Enter" && (e.nativeEvent.isComposing || e.keyCode === 229)) {
              e.preventDefault();
            }
          }}
          placeholder="新しいタスク"
          aria-label="新しいタスク"
        />
        <button type="submit" disabled={!ready || !text.trim()}>追加</button>
      </form>

      <ul>
        {tasks.map((task) => (
          <li key={task.id} className={task.done ? "done" : ""}>
            <label>
              <input type="checkbox" checked={task.done} onChange={() => toggleTask(task.id)} />
              <span>{task.title}</span>
            </label>
            <button onClick={() => deleteTask(task.id)} aria-label={`「${task.title}」を削除`}>
              削除
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
