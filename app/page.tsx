"use client";

import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";

type Task = {
  id: number;
  date: string;
  time: string;
  end_time?: string | null;
  member: string;
  title: string;
  done: boolean;
  is_all_day?: boolean;
};

type WeatherItem = {
  max: number;
  min: number;
  code: number;
  precipitation: number;
};

type Weather = {
  today: WeatherItem;
  tomorrow: WeatherItem;
};

const memberColors = [
  "bg-blue-100 text-blue-800",
  "bg-pink-100 text-pink-800",
  "bg-green-100 text-green-800",
  "bg-orange-100 text-orange-800",
  "bg-purple-100 text-purple-800",
  "bg-yellow-100 text-yellow-800",
];

const cardClass =
  "bg-white/95 backdrop-blur p-4 rounded-2xl shadow-xl border border-white/40";

export default function Home() {
  const [members, setMembers] = useState<string[]>([]);
  const [newMember, setNewMember] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [weather, setWeather] = useState<Weather | null>(null);
  const [viewDate, setViewDate] = useState(new Date());

  const [task, setTask] = useState({
    date: "",
    time: "",
    end_time: "",
    member: "",
    title: "",
    is_all_day: false,
  });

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

  useEffect(() => {
    const loadMembers = async () => {
      const { data, error } = await supabase
        .from("members")
        .select("*")
        .order("id");

      if (!error && data) {
        setMembers(data.map((m) => m.name));
      }
    };

    const loadTasks = async () => {
      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .order("date")
        .order("time");

      if (!error && data) {
        setTasks(
          data.map((t) => ({
            ...t,
            done: t.done ?? false,
            is_all_day: t.is_all_day ?? false,
            end_time: t.end_time ?? "",
          }))
        );
      }
    };

    loadMembers();
    loadTasks();
  }, []);

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const res = await fetch(
          "https://api.open-meteo.com/v1/forecast?latitude=35.708&longitude=139.752&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FTokyo"
        );

        const data = await res.json();

        setWeather({
          today: {
            max: data.daily.temperature_2m_max[0],
            min: data.daily.temperature_2m_min[0],
            code: data.daily.weather_code[0],
            precipitation: data.daily.precipitation_probability_max[0],
          },
          tomorrow: {
            max: data.daily.temperature_2m_max[1],
            min: data.daily.temperature_2m_min[1],
            code: data.daily.weather_code[1],
            precipitation: data.daily.precipitation_probability_max[1],
          },
        });
      } catch {
        setWeather(null);
      }
    };

    fetchWeather();
  }, []);

  const weatherLabel = (code: number) => {
    if (code === 0) return "快晴";
    if ([1, 2, 3].includes(code)) return "晴れ〜くもり";
    if ([45, 48].includes(code)) return "霧";
    if ([51, 53, 55, 56, 57].includes(code)) return "霧雨";
    if ([61, 63, 65, 80, 81, 82].includes(code)) return "雨";
    if ([71, 73, 75, 85, 86].includes(code)) return "雪";
    if ([95, 96, 99].includes(code)) return "雷雨";
    return "不明";
  };

  const weatherIcon = (code: number) => {
    if (code === 0) return "☀️";
    if ([1, 2, 3].includes(code)) return "🌤️";
    if ([45, 48].includes(code)) return "🌫️";
    if ([51, 53, 55, 56, 57, 61, 63, 65, 80, 81, 82].includes(code))
      return "☔";
    if ([71, 73, 75, 85, 86].includes(code)) return "❄️";
    if ([95, 96, 99].includes(code)) return "⛈️";
    return "🌡️";
  };

  const getColor = (member: string) => {
    const index = members.indexOf(member);
    return memberColors[index % memberColors.length];
  };

  const displayTime = (t: Task) => {
    if (t.is_all_day) return "終日";
    if (t.time && t.end_time) return `${t.time}〜${t.end_time}`;
    if (t.time) return t.time;
    return "時間なし";
  };

  const addMember = async () => {
    if (!newMember.trim()) return;

    const names = newMember
      .split(/[、,，\s]+/)
      .map((m) => m.trim())
      .filter(Boolean);

    const uniqueNames = names.filter((m) => !members.includes(m));

    if (uniqueNames.length === 0) {
      setNewMember("");
      return;
    }

    const { error } = await supabase
      .from("members")
      .insert(uniqueNames.map((name) => ({ name })));

    if (error) {
      alert("メンバー追加に失敗しました");
      return;
    }

    setMembers([...members, ...uniqueNames]);
    setNewMember("");
  };

  const deleteMember = async (member: string) => {
    await supabase.from("members").delete().eq("name", member);
    await supabase.from("tasks").delete().eq("member", member);

    setMembers(members.filter((m) => m !== member));
    setTasks(tasks.filter((t) => t.member !== member));
  };

  const addTask = async () => {
    if (!task.date || !task.member || !task.title) return;

    const newTask = {
      date: task.date,
      time: task.is_all_day ? "" : task.time,
      end_time: task.is_all_day ? "" : task.end_time,
      member: task.member,
      title: task.title,
      done: false,
      is_all_day: task.is_all_day,
    };

    const { data, error } = await supabase
      .from("tasks")
      .insert(newTask)
      .select()
      .single();

    if (error) {
      console.error("タスク追加エラー", error);
      alert("タスク追加に失敗しました");
      return;
    }

    setTasks([...tasks, data]);

    setTask({
      date: "",
      time: "",
      end_time: "",
      member: "",
      title: "",
      is_all_day: false,
    });
  };

  const deleteTask = async (id: number) => {
    await supabase.from("tasks").delete().eq("id", id);
    setTasks(tasks.filter((t) => t.id !== id));
  };

  const toggleDone = async (id: number) => {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;

    const nextDone = !target.done;

    await supabase.from("tasks").update({ done: nextDone }).eq("id", id);

    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: nextDone } : t)));
  };

  const sortTasks = (list: Task[]) =>
    [...list].sort((a, b) => {
      if (a.is_all_day && !b.is_all_day) return -1;
      if (!a.is_all_day && b.is_all_day) return 1;
      return a.time.localeCompare(b.time);
    });

  const todayTasks = sortTasks(tasks.filter((t) => t.date === today));
  const tomorrowTasks = sortTasks(tasks.filter((t) => t.date === tomorrow));
  const selectedDateTasks = sortTasks(
    tasks.filter((t) => t.date === selectedDate)
  );

  const currentYear = viewDate.getFullYear();
  const currentMonth = viewDate.getMonth();

  const firstDay = new Date(currentYear, currentMonth, 1);
  const lastDay = new Date(currentYear, currentMonth + 1, 0);
  const startDay = firstDay.getDay();
  const daysInMonth = lastDay.getDate();

  const calendarCells: (number | null)[] = [];
  for (let i = 0; i < startDay; i++) calendarCells.push(null);
  for (let day = 1; day <= daysInMonth; day++) calendarCells.push(day);

  const moveMonth = (amount: number) => {
    setViewDate(new Date(currentYear, currentMonth + amount, 1));
    setSelectedDate("");
  };

  const goToday = () => {
    setViewDate(new Date());
    setSelectedDate(today);
  };

  const getTasksByDate = (date: string) => {
    return tasks.filter((t) => t.date === date);
  };

  const TaskList = ({ title, list }: { title: string; list: Task[] }) => {
    const doneCount = list.filter((t) => t.done).length;

    return (
      <div className={cardClass}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-lg text-slate-900">{title}</h2>
          {list.length > 0 && (
            <span className="text-sm text-slate-700">
              {doneCount}/{list.length} 完了
            </span>
          )}
        </div>

        {list.length === 0 ? (
          <p className="text-slate-600">タスクはありません</p>
        ) : (
          <div className="space-y-2">
            {list.map((t) => (
              <div
                key={t.id}
                className={`flex items-center justify-between border rounded-xl p-3 ${
                  t.done ? "bg-slate-50" : "bg-white"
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
                        t.done
                          ? "line-through text-slate-500"
                          : "text-slate-900"
                      }`}
                    >
                      {displayTime(t)}　{t.title}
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
                  className="text-red-600 text-sm font-bold"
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

  const WeatherMini = ({
    label,
    data,
  }: {
    label: string;
    data: WeatherItem;
  }) => (
    <div className="rounded-2xl bg-white/15 p-4 text-white border border-white/20">
      <div className="text-sm text-cyan-100">{label}</div>
      <div className="text-2xl font-black mt-1">
        {weatherIcon(data.code)} {data.max}℃
      </div>
      <div className="text-xs text-slate-200 mt-1">
        {weatherLabel(data.code)} / 降水 {data.precipitation}%
      </div>
    </div>
  );

  const WeatherCard = ({
    title,
    data,
  }: {
    title: string;
    data: WeatherItem;
  }) => (
    <div>
      <h3 className="font-bold mb-2 text-slate-900">{title}</h3>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-blue-50 rounded-xl p-3">
          <div className="text-sm text-slate-700">天気</div>
          <div className="text-lg font-bold text-slate-900">
            {weatherIcon(data.code)} {weatherLabel(data.code)}
          </div>
        </div>

        <div className="bg-red-50 rounded-xl p-3">
          <div className="text-sm text-slate-700">最高気温</div>
          <div className="text-lg font-bold text-slate-900">{data.max}℃</div>
        </div>

        <div className="bg-sky-50 rounded-xl p-3">
          <div className="text-sm text-slate-700">最低気温</div>
          <div className="text-lg font-bold text-slate-900">{data.min}℃</div>
        </div>

        <div className="bg-slate-50 rounded-xl p-3">
          <div className="text-sm text-slate-700">降水確率</div>
          <div className="text-lg font-bold text-slate-900">
            {data.precipitation}%
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 p-4 md:p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-white">
          <p className="text-sm text-cyan-200">Family Schedule Board</p>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight">
            家族タスク管理アプリ
          </h1>
          <p className="text-sm text-slate-300 mt-2">
            今日やること、明日の予定、天気をひと目で確認
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 p-5 text-white shadow-xl">
            <div className="text-sm opacity-90">今日のタスク</div>
            <div className="text-3xl font-black mt-1">{todayTasks.length}件</div>
            <div className="text-sm mt-2">
              完了 {todayTasks.filter((t) => t.done).length}/{todayTasks.length}
            </div>
          </div>

          <div className="rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 p-5 text-white shadow-xl">
            <div className="text-sm opacity-90">明日のタスク</div>
            <div className="text-3xl font-black mt-1">
              {tomorrowTasks.length}件
            </div>
            <div className="text-sm mt-2">
              完了 {tomorrowTasks.filter((t) => t.done).length}/
              {tomorrowTasks.length}
            </div>
          </div>
        </div>

        {weather && (
          <div className="grid md:grid-cols-2 gap-4">
            <WeatherMini label="今日の天気" data={weather.today} />
            <WeatherMini label="明日の天気" data={weather.tomorrow} />
          </div>
        )}

        <div className="rounded-3xl bg-white/95 backdrop-blur p-5 shadow-2xl border border-white/40">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-blue-700 font-bold">Today&apos;s Focus</p>
              <h2 className="text-2xl font-black text-slate-900">
                本日の重要タスク
              </h2>
            </div>

            <div className="text-right">
              <div className="text-3xl font-black text-blue-700">
                {todayTasks.length}
              </div>
              <div className="text-xs text-slate-600">件</div>
            </div>
          </div>

          {todayTasks.length === 0 ? (
            <p className="text-slate-600">今日は登録されたタスクがありません</p>
          ) : (
            <div className="space-y-3">
              {todayTasks.slice(0, 5).map((t) => (
                <div
                  key={t.id}
                  className={`flex items-center justify-between rounded-2xl p-4 border ${
                    t.done
                      ? "bg-slate-50 border-slate-200"
                      : "bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-100"
                  }`}
                >
                  <div>
                    <div
                      className={`text-lg font-black ${
                        t.done
                          ? "line-through text-slate-500"
                          : "text-slate-900"
                      }`}
                    >
                      {displayTime(t)}　{t.title}
                    </div>

                    <span
                      className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-bold ${getColor(
                        t.member
                      )}`}
                    >
                      {t.member}
                    </span>
                  </div>

                  <input
                    type="checkbox"
                    checked={t.done}
                    onChange={() => toggleDone(t.id)}
                    className="h-6 w-6"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={cardClass}>
          <h2 className="font-bold mb-3 text-slate-900">メンバー登録</h2>

          <div className="flex gap-2">
            <input
              className="border p-2 rounded-xl flex-1 text-slate-900"
              value={newMember}
              onChange={(e) => setNewMember(e.target.value)}
              placeholder="例：父、母、息子、娘"
            />

            <button
              onClick={addMember}
              className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white px-4 rounded-xl font-bold shadow"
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

        <div className={cardClass}>
          <h2 className="font-bold mb-3 text-slate-900">タスク登録</h2>

          <div className="grid md:grid-cols-5 gap-2">
            <input
              type="date"
              className="border p-2 rounded-xl text-slate-900"
              value={task.date}
              onChange={(e) => setTask({ ...task, date: e.target.value })}
            />

            <input
              type="time"
              disabled={task.is_all_day}
              className="border p-2 rounded-xl text-slate-900 disabled:bg-slate-100"
              value={task.time}
              onChange={(e) => setTask({ ...task, time: e.target.value })}
            />

            <input
              type="time"
              disabled={task.is_all_day}
              className="border p-2 rounded-xl text-slate-900 disabled:bg-slate-100"
              value={task.end_time}
              onChange={(e) => setTask({ ...task, end_time: e.target.value })}
            />

            <select
              className="border p-2 rounded-xl text-slate-900"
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
              className="border p-2 rounded-xl text-slate-900"
              value={task.title}
              placeholder="内容"
              onChange={(e) => setTask({ ...task, title: e.target.value })}
            />
          </div>

          <label className="mt-3 flex items-center gap-2 text-slate-800 font-bold">
            <input
              type="checkbox"
              checked={task.is_all_day}
              onChange={(e) =>
                setTask({
                  ...task,
                  is_all_day: e.target.checked,
                  time: e.target.checked ? "" : task.time,
                  end_time: e.target.checked ? "" : task.end_time,
                })
              }
            />
            時間なし・終日予定
          </label>

          <button
            onClick={addTask}
            className="mt-3 bg-gradient-to-r from-emerald-600 to-teal-500 text-white px-4 py-2 rounded-xl font-bold shadow"
          >
            タスク追加
          </button>
        </div>

        <TaskList title="今日のタスク" list={todayTasks} />
        <TaskList title="明日のタスク" list={tomorrowTasks} />

        <div className={cardClass}>
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => moveMonth(-1)}
              className="px-3 py-2 bg-slate-100 rounded-xl font-bold text-slate-800"
            >
              ← 前月
            </button>

            <div className="text-center">
              <h2 className="font-black text-lg text-slate-900">
                {currentYear}年 {currentMonth + 1}月
              </h2>
              <button onClick={goToday} className="text-sm text-blue-700 mt-1">
                今日へ戻る
              </button>
            </div>

            <button
              onClick={() => moveMonth(1)}
              className="px-3 py-2 bg-slate-100 rounded-xl font-bold text-slate-800"
            >
              翌月 →
            </button>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-sm mb-2 font-bold">
            <div className="text-red-600">日</div>
            <div>月</div>
            <div>火</div>
            <div>水</div>
            <div>木</div>
            <div>金</div>
            <div className="text-blue-600">土</div>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {calendarCells.map((day, index) => {
              if (day === null) return <div key={index} />;

              const date = `${currentYear}-${String(currentMonth + 1).padStart(
                2,
                "0"
              )}-${String(day).padStart(2, "0")}`;

              const isToday = date === today;
              const isSelected = date === selectedDate;
              const dayTasks = getTasksByDate(date);
              const doneCount = dayTasks.filter((t) => t.done).length;

              return (
                <button
                  key={date}
                  onClick={() => setSelectedDate(date)}
                  className={`
                    min-h-16 rounded-xl border p-1 text-left
                    ${isToday ? "border-blue-600 border-2" : "border-slate-200"}
                    ${isSelected ? "bg-blue-50" : "bg-white"}
                  `}
                >
                  <div className="font-bold text-slate-900">{day}</div>

                  {dayTasks.length > 0 && (
                    <div className="mt-1 text-xs bg-emerald-100 text-emerald-800 rounded px-1 font-bold">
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

        <div className={cardClass}>
          <h2 className="font-bold text-lg mb-4 text-slate-900">文京区の天気</h2>

          {weather ? (
            <div className="space-y-5">
              <WeatherCard title="今日" data={weather.today} />
              <WeatherCard title="明日" data={weather.tomorrow} />
            </div>
          ) : (
            <p className="text-slate-600">天気を取得中です</p>
          )}
        </div>

        <p className="text-center text-xs text-slate-400 pb-6">
          Created by 伊藤直顕
        </p>
      </div>
    </main>
  );
}