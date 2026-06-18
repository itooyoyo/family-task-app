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
  location?: string | null;
  memo?: string | null;
  done: boolean;
  is_all_day?: boolean;
};

type FamilyNote = {
  id: number;
  content: string;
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
  "bg-sky-100 text-sky-700 border-sky-200",
  "bg-rose-100 text-rose-700 border-rose-200",
  "bg-emerald-100 text-emerald-700 border-emerald-200",
  "bg-amber-100 text-amber-700 border-amber-200",
  "bg-violet-100 text-violet-700 border-violet-200",
  "bg-stone-100 text-stone-700 border-stone-200",
];

const cardClass =
  "bg-white/90 backdrop-blur rounded-3xl p-5 shadow-sm border border-stone-200";

export default function Home() {
  const [members, setMembers] = useState<string[]>([]);
  const [newMember, setNewMember] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [familyNotes, setFamilyNotes] = useState<FamilyNote[]>([]);
  const [newNote, setNewNote] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [weather, setWeather] = useState<Weather | null>(null);
  const [viewDate, setViewDate] = useState(new Date());

  const [task, setTask] = useState({
    date: "",
    time: "",
    end_time: "",
    member: "",
    title: "",
    location: "",
    memo: "",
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
    loadAll();
  }, []);

  const loadAll = async () => {
    const { data: memberData } = await supabase
      .from("members")
      .select("*")
      .order("id");

    if (memberData) setMembers(memberData.map((m) => m.name));

    const { data: taskData } = await supabase
      .from("tasks")
      .select("*")
      .order("date")
      .order("time");

    if (taskData) {
      setTasks(
        taskData.map((t) => ({
          ...t,
          done: t.done ?? false,
          is_all_day: t.is_all_day ?? false,
          end_time: t.end_time ?? "",
          location: t.location ?? "",
          memo: t.memo ?? "",
        }))
      );
    }

    const { data: noteData } = await supabase
      .from("family_notes")
      .select("*")
      .order("id");

    if (noteData) setFamilyNotes(noteData);
  };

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

  const addFamilyNote = async () => {
    if (!newNote.trim()) return;

    const { data, error } = await supabase
      .from("family_notes")
      .insert({ content: newNote.trim() })
      .select()
      .single();

    if (error) {
      alert("家族メモ追加に失敗しました");
      return;
    }

    setFamilyNotes([...familyNotes, data]);
    setNewNote("");
  };

  const deleteFamilyNote = async (id: number) => {
    await supabase.from("family_notes").delete().eq("id", id);
    setFamilyNotes(familyNotes.filter((n) => n.id !== id));
  };

  const addTask = async () => {
    if (!task.date || !task.member || !task.title) return;

    const newTask = {
      date: task.date,
      time: task.is_all_day ? "" : task.time,
      end_time: task.is_all_day ? "" : task.end_time,
      member: task.member,
      title: task.title,
      location: task.location,
      memo: task.memo,
      done: false,
      is_all_day: task.is_all_day,
    };

    const { data, error } = await supabase
      .from("tasks")
      .insert(newTask)
      .select()
      .single();

    if (error) {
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
      location: "",
      memo: "",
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

  const TaskCard = ({ t }: { t: Task }) => (
    <div
      className={`rounded-2xl border p-3 ${
        t.done ? "bg-stone-50 border-stone-200" : "bg-white border-stone-200"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            checked={t.done}
            onChange={() => toggleDone(t.id)}
            className="mt-1 h-5 w-5"
          />

          <div>
            <div
              className={`font-semibold ${
                t.done ? "line-through text-stone-400" : "text-stone-900"
              }`}
            >
              {displayTime(t)}　{t.title}
            </div>

            <span
              className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold border ${getColor(
                t.member
              )}`}
            >
              {t.member}
            </span>
          </div>
        </div>

        <button
          onClick={() => deleteTask(t.id)}
          className="text-rose-500 text-sm font-semibold"
        >
          削除
        </button>
      </div>

      {(t.location || t.memo) && (
        <div className="mt-3 ml-8 space-y-1 text-sm text-stone-600">
          {t.location && <div>📍 {t.location}</div>}
          {t.memo && (
            <div className="whitespace-pre-wrap">🎒 {t.memo}</div>
          )}
        </div>
      )}
    </div>
  );

  const TaskList = ({ title, list }: { title: string; list: Task[] }) => {
    const doneCount = list.filter((t) => t.done).length;

    return (
      <div className={cardClass}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-lg text-stone-900">{title}</h2>
          {list.length > 0 && (
            <span className="text-sm text-stone-500">
              {doneCount}/{list.length} 完了
            </span>
          )}
        </div>

        {list.length === 0 ? (
          <p className="text-stone-500">タスクはありません</p>
        ) : (
          <div className="space-y-2">
            {list.map((t) => (
              <TaskCard key={t.id} t={t} />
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
    <div className="rounded-3xl bg-white/80 p-4 border border-stone-200 shadow-sm">
      <div className="text-sm text-stone-500">{label}</div>
      <div className="text-2xl font-semibold text-stone-900 mt-1">
        {weatherIcon(data.code)} {data.max}℃
      </div>
      <div className="text-xs text-stone-500 mt-1">
        {weatherLabel(data.code)} / 降水 {data.precipitation}%
      </div>
    </div>
  );

  return (
    <main className="min-h-screen bg-gradient-to-br from-stone-50 via-sky-50 to-rose-50 p-4 md:p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-sky-600 font-medium">
              Family Life Board
            </p>
            <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-stone-900">
              家族タスク管理アプリ
            </h1>
            <p className="text-sm text-stone-500 mt-2">
              今日の予定、持ち物、家族メモをやさしく共有
            </p>
          </div>

          <div className="hidden md:block rounded-3xl bg-white/80 border border-stone-200 p-4 shadow-sm text-right">
            <div className="text-sm text-stone-500">Created by</div>
            <div className="text-lg font-semibold text-stone-900">Dr. Ito</div>
          </div>
        </header>

        <div className="grid md:grid-cols-4 gap-4">
          <div className="rounded-3xl bg-white/80 border border-stone-200 p-5 shadow-sm">
            <div className="text-sm text-stone-500">今日のタスク</div>
            <div className="text-3xl font-semibold text-sky-600 mt-1">
              {todayTasks.length}件
            </div>
          </div>

          <div className="rounded-3xl bg-white/80 border border-stone-200 p-5 shadow-sm">
            <div className="text-sm text-stone-500">明日のタスク</div>
            <div className="text-3xl font-semibold text-emerald-600 mt-1">
              {tomorrowTasks.length}件
            </div>
          </div>

          {weather && (
            <>
              <WeatherMini label="今日の天気" data={weather.today} />
              <WeatherMini label="明日の天気" data={weather.tomorrow} />
            </>
          )}
        </div>

        <div className={cardClass}>
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm text-rose-500 font-medium">Family Notes</p>
              <h2 className="text-2xl font-semibold text-stone-900">
                📌 家族メモ
              </h2>
            </div>
          </div>

          <div className="flex gap-2 mb-3">
            <input
              className="border border-stone-300 p-2 rounded-2xl flex-1 text-stone-900 bg-white"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="例：9月から登園時間変更、引っ越し準備など"
            />
            <button
              onClick={addFamilyNote}
              className="bg-stone-900 text-white px-4 rounded-2xl font-semibold"
            >
              追加
            </button>
          </div>

          {familyNotes.length === 0 ? (
            <p className="text-stone-500">家族メモはありません</p>
          ) : (
            <div className="space-y-2">
              {familyNotes.map((note) => (
                <div
                  key={note.id}
                  className="flex items-center justify-between bg-rose-50 border border-rose-100 rounded-2xl p-3 text-stone-800"
                >
                  <span>{note.content}</span>
                  <button
                    onClick={() => deleteFamilyNote(note.id)}
                    className="text-rose-500 text-sm font-semibold"
                  >
                    削除
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <TaskList title="今日の予定" list={todayTasks} />

        <div className="grid md:grid-cols-2 gap-4">
          <div className={cardClass}>
            <h2 className="font-semibold mb-3 text-stone-900">
              メンバー登録
            </h2>

            <div className="flex gap-2">
              <input
                className="border border-stone-300 p-2 rounded-2xl flex-1 text-stone-900 bg-white"
                value={newMember}
                onChange={(e) => setNewMember(e.target.value)}
                placeholder="例：父、母、息子、娘"
              />

              <button
                onClick={addMember}
                className="bg-stone-900 text-white px-4 rounded-2xl font-semibold"
              >
                追加
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {members.map((m) => (
                <span
                  key={m}
                  className={`px-3 py-1 rounded-full text-sm font-semibold border ${getColor(
                    m
                  )}`}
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
            <h2 className="font-semibold mb-3 text-stone-900">予定登録</h2>

            <div className="grid grid-cols-1 gap-2">
              <input
                type="date"
                className="border border-stone-300 p-2 rounded-2xl text-stone-900 bg-white"
                value={task.date}
                onChange={(e) => setTask({ ...task, date: e.target.value })}
              />

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="time"
                  disabled={task.is_all_day}
                  className="border border-stone-300 p-2 rounded-2xl text-stone-900 bg-white disabled:bg-stone-100"
                  value={task.time}
                  onChange={(e) => setTask({ ...task, time: e.target.value })}
                />

                <input
                  type="time"
                  disabled={task.is_all_day}
                  className="border border-stone-300 p-2 rounded-2xl text-stone-900 bg-white disabled:bg-stone-100"
                  value={task.end_time}
                  onChange={(e) =>
                    setTask({ ...task, end_time: e.target.value })
                  }
                />
              </div>

              <label className="flex items-center gap-2 text-stone-700 text-sm">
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
                終日・時間なし予定
              </label>

              <select
                className="border border-stone-300 p-2 rounded-2xl text-stone-900 bg-white"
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
                className="border border-stone-300 p-2 rounded-2xl text-stone-900 bg-white"
                value={task.title}
                placeholder="予定名：体操教室、幼稚園、講演会など"
                onChange={(e) => setTask({ ...task, title: e.target.value })}
              />

              <input
                className="border border-stone-300 p-2 rounded-2xl text-stone-900 bg-white"
                value={task.location}
                placeholder="場所：幼稚園、体育館、病院など"
                onChange={(e) =>
                  setTask({ ...task, location: e.target.value })
                }
              />

              <textarea
                className="border border-stone-300 p-2 rounded-2xl text-stone-900 bg-white"
                value={task.memo}
                placeholder="持ち物メモ：水筒、タオル、体操服など"
                rows={3}
                onChange={(e) => setTask({ ...task, memo: e.target.value })}
              />
            </div>

            <button
              onClick={addTask}
              className="mt-3 bg-rose-500 text-white px-4 py-2 rounded-2xl font-semibold w-full"
            >
              予定を追加
            </button>
          </div>
        </div>

        <TaskList title="明日の予定" list={tomorrowTasks} />

        <div className={cardClass}>
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => moveMonth(-1)}
              className="px-3 py-2 bg-stone-100 rounded-2xl font-medium text-stone-700"
            >
              ← 前月
            </button>

            <div className="text-center">
              <h2 className="font-semibold text-lg text-stone-900">
                {currentYear}年 {currentMonth + 1}月
              </h2>
              <button onClick={goToday} className="text-sm text-sky-600 mt-1">
                今日へ戻る
              </button>
            </div>

            <button
              onClick={() => moveMonth(1)}
              className="px-3 py-2 bg-stone-100 rounded-2xl font-medium text-stone-700"
            >
              翌月 →
            </button>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-sm mb-2 font-semibold">
            <div className="text-rose-500">日</div>
            <div>月</div>
            <div>火</div>
            <div>水</div>
            <div>木</div>
            <div>金</div>
            <div className="text-sky-500">土</div>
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
                  className={`min-h-20 rounded-2xl border p-2 text-left bg-white ${
                    isToday ? "border-sky-500 border-2" : "border-stone-200"
                  } ${isSelected ? "bg-sky-50" : ""}`}
                >
                  <div className="font-semibold text-stone-900">{day}</div>

                  {dayTasks.length > 0 && (
                    <div className="mt-1 text-xs bg-rose-100 text-rose-700 rounded-full px-2 py-0.5 font-semibold">
                      {doneCount}/{dayTasks.length}
                    </div>
                  )}

                  {dayTasks.slice(0, 1).map((t) => (
                    <div
                      key={t.id}
                      className="mt-1 truncate text-xs text-stone-600"
                    >
                      {t.title}
                    </div>
                  ))}
                </button>
              );
            })}
          </div>
        </div>

        {selectedDate && (
          <TaskList title={`${selectedDate} の予定`} list={selectedDateTasks} />
        )}

        <p className="text-center text-xs text-stone-400 pb-6">
          Created by Dr. Ito
        </p>
      </div>
    </main>
  );
}