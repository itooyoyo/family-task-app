"use client";

import { useEffect, useState } from "react";

type Task = {
  id: number;
  date: string;
  time: string;
  member: string;
  title: string;
  done: boolean;
};

const memberColors = [
  "bg-blue-100 text-blue-800",
  "bg-pink-100 text-pink-800",
  "bg-green-100 text-green-800",
  "bg-orange-100 text-orange-800",
  "bg-purple-100 text-purple-800",
  "bg-yellow-100 text-yellow-800",
];

export default function Home() {
  const [members, setMembers] = useState<string[]>([]);
  const [newMember, setNewMember] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedDate, setSelectedDate] = useState("");

  const [task, setTask] = useState({
    date: "",
    time: "",
    member: "",
    title: "",
  });

  useEffect(() => {
    const savedMembers = localStorage.getItem("members");
    const savedTasks = localStorage.getItem("tasks");

    if (savedMembers) setMembers(JSON.parse(savedMembers));

    if (savedTasks) {
      const parsedTasks = JSON.parse(savedTasks).map((t: Task) => ({
        ...t,
        done: t.done ?? false,
      }));

      setTasks(parsedTasks);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("members", JSON.stringify(members));
  }, [members]);

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  const getColor = (member: string) => {
    const index = members.indexOf(member);
    return memberColors[index % memberColors.length];
  };

  const addMember = () => {
    if (!newMember.trim()) return;

    const names = newMember
      .split(/[、,，\s]+/)
      .map((m) => m.trim())
      .filter(Boolean);

    const uniqueNames = names.filter((m) => !members.includes(m));

    setMembers([...members, ...uniqueNames]);
    setNewMember("");
  };

  const deleteMember = (member: string) => {
    setMembers(members.filter((m) => m !== member));
    setTasks(tasks.filter((t) => t.member !== member));
  };

  const addTask = () => {
    if (!task.date || !task.time || !task.member || !task.title) return;

    setTasks([
      ...tasks,
      {
        id: Date.now(),
        ...task,
        done: false,
      },
    ]);

    setTask({
      date: "",
      time: "",
      member: "",
      title: "",
    });
  };

  const deleteTask = (id: number) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  const toggleDone = (id: number) => {
    setTasks(
      tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              done: !t.done,
            }
          : t
      )
    );
  };

  const toDateString = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const today = toDateString(new Date());

  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = toDateString(tomorrowDate);

  const sortTasks = (list: Task[]) =>
    [...list].sort((a, b) => a.time.localeCompare(b.time));

  const todayTasks = sortTasks(tasks.filter((t) => t.date === today));
  const tomorrowTasks = sortTasks(tasks.filter((t) => t.date === tomorrow));

  const selectedDateTasks = sortTasks(
    tasks.filter((t) => t.date === selectedDate)
  );

  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  const firstDay = new Date(currentYear, currentMonth, 1);
  const lastDay = new Date(currentYear, currentMonth + 1, 0);

  const startDay = firstDay.getDay();
  const daysInMonth = lastDay.getDate();

  const calendarCells = [];

  for (let i = 0; i < startDay; i++) {
    calendarCells.push(null);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    calendarCells.push(day);
  }

  const hasTask = (date: string) => {
    return tasks.some((t) => t.date === date);
  };

  const getTasksByDate = (date: string) => {
    return tasks.filter((t) => t.date === date);
  };

  const TaskList = ({ title, list }: { title: string; list: Task[] }) => {
    const doneCount = list.filter((t) => t.done).length;

    return (
      <div className="bg-white p-4 rounded-xl shadow">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-lg">{title}</h2>

          {list.length > 0 && (
            <span className="text-sm text-gray-500">
              {doneCount}/{list.length} 完了
            </span>
          )}
        </div>

        {list.length === 0 ? (
          <p className="text-gray-400">タスクはありません</p>
        ) : (
          <div className="space-y-2">
            {list.map((t) => (
              <div
                key={t.id}
                className={`flex items-center justify-between border rounded-lg p-3 ${
                  t.done ? "bg-gray-50 opacity-70" : "bg-white"
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={t.done}
                    onChange={() => toggleDone(t.id)}
                    className="mt-1 h-5 w-5"
                  />

                  <div>
                    <div
                      className={`font-bold ${
                        t.done ? "line-through text-gray-400" : ""
                      }`}
                    >
                      {t.time}　{t.title}
                    </div>

                    <span
                      className={`inline-block mt-1 px-2 py-1 rounded-full text-sm ${getColor(
                        t.member
                      )}`}
                    >
                      {t.member}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => deleteTask(t.id)}
                  className="text-red-500 text-sm"
                >
                  削除
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <main className="min-h-screen bg-gray-100 p-4 md:p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold">家族タスク管理アプリ</h1>

        <div className="bg-white p-4 rounded-xl shadow">
          <h2 className="font-bold mb-3">メンバー登録</h2>

          <div className="flex gap-2">
            <input
              className="border p-2 rounded flex-1"
              value={newMember}
              onChange={(e) => setNewMember(e.target.value)}
              placeholder="例：父、母、息子、娘"
            />

            <button
              onClick={addMember}
              className="bg-blue-600 text-white px-4 rounded"
            >
              追加
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {members.map((m) => (
              <span
                key={m}
                className={`px-3 py-1 rounded-full text-sm ${getColor(m)}`}
              >
                {m}
                <button
                  onClick={() => deleteMember(m)}
                  className="ml-2 font-bold"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow">
          <h2 className="font-bold mb-3">タスク登録</h2>

          <div className="grid md:grid-cols-4 gap-2">
            <input
              type="date"
              className="border p-2 rounded"
              value={task.date}
              onChange={(e) => setTask({ ...task, date: e.target.value })}
            />

            <input
              type="time"
              className="border p-2 rounded"
              value={task.time}
              onChange={(e) => setTask({ ...task, time: e.target.value })}
            />

            <select
              className="border p-2 rounded"
              value={task.member}
              onChange={(e) => setTask({ ...task, member: e.target.value })}
            >
              <option value="">担当者選択</option>
              {members.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>

            <input
              className="border p-2 rounded"
              value={task.title}
              placeholder="内容"
              onChange={(e) => setTask({ ...task, title: e.target.value })}
            />
          </div>

          <button
            onClick={addTask}
            className="mt-3 bg-green-600 text-white px-4 py-2 rounded"
          >
            タスク追加
          </button>
        </div>

        <TaskList title="今日のタスク" list={todayTasks} />
        <TaskList title="明日のタスク" list={tomorrowTasks} />

        <div className="bg-white p-4 rounded-xl shadow">
          <h2 className="font-bold text-lg mb-3">
            {currentYear}年 {currentMonth + 1}月 カレンダー
          </h2>

          <div className="grid grid-cols-7 gap-2 text-center text-sm mb-2 font-bold">
            <div className="text-red-500">日</div>
            <div>月</div>
            <div>火</div>
            <div>水</div>
            <div>木</div>
            <div>金</div>
            <div className="text-blue-500">土</div>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {calendarCells.map((day, index) => {
              if (day === null) {
                return <div key={index} />;
              }

              const date = `${currentYear}-${String(currentMonth + 1).padStart(
                2,
                "0"
              )}-${String(day).padStart(2, "0")}`;

              const isToday = date === today;
              const isSelected = date === selectedDate;
              const dayTasks = getTasksByDate(date);
              const doneCount = dayTasks.filter((t) => t.done).length;
              const taskExists = hasTask(date);

              return (
                <button
                  key={date}
                  onClick={() => setSelectedDate(date)}
                  className={`
                    min-h-16 rounded-lg border p-1 text-left
                    ${isToday ? "border-blue-600 border-2" : ""}
                    ${isSelected ? "bg-blue-50" : "bg-white"}
                  `}
                >
                  <div className="font-bold">{day}</div>

                  {taskExists && (
                    <div className="mt-1 text-xs bg-green-100 text-green-700 rounded px-1">
                      {doneCount}/{dayTasks.length} 完了
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {selectedDate && (
          <TaskList title={`${selectedDate} のタスク`} list={selectedDateTasks} />
        )}
      </div>
    </main>
  );
}