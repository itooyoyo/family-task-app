"use client";

import { useEffect, useRef, useState } from "react";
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

type TaskForm = {
  date: string;
  time: string;
  end_time: string;
  member: string;
  title: string;
  location: string;
  memo: string;
  is_all_day: boolean;
};

const emptyTaskForm: TaskForm = {
  date: "",
  time: "",
  end_time: "",
  member: "",
  title: "",
  location: "",
  memo: "",
  is_all_day: false,
};

type MemberTheme = {
  badge: string;
  card: string;
  dot: string;
  calendarText: string;
};

const memberThemes: MemberTheme[] = [
  {
    badge: "border-sky-200 bg-sky-100 text-sky-800",
    card: "border-sky-200 bg-sky-50/70",
    dot: "bg-sky-500",
    calendarText: "text-sky-800",
  },
  {
    badge: "border-rose-200 bg-rose-100 text-rose-800",
    card: "border-rose-200 bg-rose-50/70",
    dot: "bg-rose-500",
    calendarText: "text-rose-800",
  },
  {
    badge: "border-emerald-200 bg-emerald-100 text-emerald-800",
    card: "border-emerald-200 bg-emerald-50/70",
    dot: "bg-emerald-500",
    calendarText: "text-emerald-800",
  },
  {
    badge: "border-amber-200 bg-amber-100 text-amber-800",
    card: "border-amber-200 bg-amber-50/70",
    dot: "bg-amber-500",
    calendarText: "text-amber-800",
  },
  {
    badge: "border-violet-200 bg-violet-100 text-violet-800",
    card: "border-violet-200 bg-violet-50/70",
    dot: "bg-violet-500",
    calendarText: "text-violet-800",
  },
  {
    badge: "border-teal-200 bg-teal-100 text-teal-800",
    card: "border-teal-200 bg-teal-50/70",
    dot: "bg-teal-500",
    calendarText: "text-teal-800",
  },
  {
    badge: "border-orange-200 bg-orange-100 text-orange-800",
    card: "border-orange-200 bg-orange-50/70",
    dot: "bg-orange-500",
    calendarText: "text-orange-800",
  },
  {
    badge: "border-indigo-200 bg-indigo-100 text-indigo-800",
    card: "border-indigo-200 bg-indigo-50/70",
    dot: "bg-indigo-500",
    calendarText: "text-indigo-800",
  },
];

const cardClass =
  "bg-white/90 backdrop-blur rounded-3xl p-5 shadow-sm border border-stone-200";

type TaskListProps = {
  title: string;
  list: Task[];
  getMemberTheme: (member: string) => MemberTheme;
  displayTaskTime: (task: Task) => string;
  onToggle: (id: number) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: number) => void;
};

function TaskList({
  title,
  list,
  getMemberTheme,
  displayTaskTime,
  onToggle,
  onEdit,
  onDelete,
}: TaskListProps) {
  const doneCount = list.filter((task) => task.done).length;

  return (
    <div className={cardClass}>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-stone-900">{title}</h2>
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
          {list.map((task) => {
            const memberTheme = getMemberTheme(task.member);

            return (
              <div
                key={task.id}
                className={`rounded-2xl border p-3 ${memberTheme.card} ${
                  task.done ? "opacity-65" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-2 sm:gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <input
                      type="checkbox"
                      checked={task.done}
                      onChange={() => onToggle(task.id)}
                      aria-label={`${task.title}を完了にする`}
                      className="mt-1 h-5 w-5 shrink-0"
                    />

                    <div className="min-w-0">
                      <div
                        className={`break-words font-semibold ${
                          task.done
                            ? "text-stone-400 line-through"
                            : "text-stone-900"
                        }`}
                      >
                        {displayTaskTime(task)}　{task.title}
                      </div>

                      <span
                        className={`mt-2 inline-block rounded-full border px-3 py-1 text-xs font-semibold ${memberTheme.badge}`}
                      >
                        {task.member}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => onEdit(task)}
                      className="min-h-11 rounded-xl px-3 text-sm font-semibold text-sky-700 hover:bg-sky-50"
                    >
                      編集
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(task.id)}
                      className="min-h-11 rounded-xl px-3 text-sm font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      削除
                    </button>
                  </div>
                </div>

                {(task.location || task.memo) && (
                  <div className="mt-3 ml-8 space-y-1 text-sm text-stone-600">
                    {task.location && <div>📍 {task.location}</div>}
                    {task.memo && (
                      <div className="whitespace-pre-wrap">🎒 {task.memo}</div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function WeatherMini({
  label,
  icon,
  temperature,
  weather,
  precipitation,
}: {
  label: string;
  icon: string;
  temperature: number;
  weather: string;
  precipitation: number;
}) {
  return (
    <div className="rounded-3xl border border-stone-200 bg-white/80 p-3 shadow-sm sm:p-4">
      <div className="text-xs text-stone-500 sm:text-sm">{label}</div>
      <div className="mt-1 text-xl font-semibold text-stone-900 sm:text-2xl">
        {icon} {temperature}℃
      </div>
      <div className="mt-1 text-xs text-stone-500">
        {weather} / 降水 {precipitation}%
      </div>
    </div>
  );
}

export default function Home() {
  const [members, setMembers] = useState<string[]>([]);
  const [newMember, setNewMember] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [familyNotes, setFamilyNotes] = useState<FamilyNote[]>([]);
  const [newNote, setNewNote] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [weather, setWeather] = useState<Weather | null>(null);
  const [viewDate, setViewDate] = useState(new Date());
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [task, setTask] = useState<TaskForm>({ ...emptyTaskForm });
  const taskFormRef = useRef<HTMLDivElement>(null);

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
    const loadAll = async () => {
      const { data: memberData } = await supabase
        .from("members")
        .select("*")
        .order("id");

      if (memberData) setMembers(memberData.map((member) => member.name));

      const { data: taskData } = await supabase
        .from("tasks")
        .select("*")
        .order("date")
        .order("time");

      if (taskData) {
        setTasks(
          taskData.map((savedTask) => ({
            ...savedTask,
            done: savedTask.done ?? false,
            is_all_day: savedTask.is_all_day ?? false,
            end_time: savedTask.end_time ?? "",
            location: savedTask.location ?? "",
            memo: savedTask.memo ?? "",
          }))
        );
      }

      const { data: noteData } = await supabase
        .from("family_notes")
        .select("*")
        .order("id");

      if (noteData) setFamilyNotes(noteData);
    };

    loadAll();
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

  const getMemberTheme = (member: string) => {
    if (/(お父|父|パパ|dad)/i.test(member)) return memberThemes[0];
    if (/(お母|母|ママ|mom)/i.test(member)) return memberThemes[1];
    if (/(息子|長男|次男|三男|男の子)/.test(member)) return memberThemes[2];
    if (/(娘|長女|次女|三女|女の子)/.test(member)) return memberThemes[3];

    const memberIndex = members.indexOf(member);
    if (memberIndex >= 0) {
      return memberThemes[memberIndex % memberThemes.length];
    }

    const nameHash = Array.from(member).reduce(
      (total, character) => total + character.charCodeAt(0),
      0
    );
    return memberThemes[nameHash % memberThemes.length];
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
    const shouldDelete = window.confirm(
      `${member}を削除しますか？\nこのメンバーに登録されている予定もすべて削除されます。`
    );
    if (!shouldDelete) return;

    await supabase.from("members").delete().eq("name", member);
    await supabase.from("tasks").delete().eq("member", member);

    setMembers(members.filter((m) => m !== member));
    setTasks(tasks.filter((t) => t.member !== member));
    if (editingTaskId !== null && task.member === member) {
      setEditingTaskId(null);
      setTask({ ...emptyTaskForm });
    }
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
    if (!window.confirm("この家族メモを削除しますか？")) return;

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

    setTask({ ...emptyTaskForm });
  };

  const startEditingTask = (target: Task) => {
    setEditingTaskId(target.id);
    setTask({
      date: target.date,
      time: target.time ?? "",
      end_time: target.end_time ?? "",
      member: target.member,
      title: target.title,
      location: target.location ?? "",
      memo: target.memo ?? "",
      is_all_day: target.is_all_day ?? false,
    });

    requestAnimationFrame(() => {
      taskFormRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  const cancelEditingTask = () => {
    setEditingTaskId(null);
    setTask({ ...emptyTaskForm });
  };

  const updateTask = async () => {
    if (
      editingTaskId === null ||
      !task.date ||
      !task.member ||
      !task.title
    ) {
      return;
    }

    const updates = {
      date: task.date,
      time: task.is_all_day ? "" : task.time,
      end_time: task.is_all_day ? "" : task.end_time,
      member: task.member,
      title: task.title,
      location: task.location,
      memo: task.memo,
      is_all_day: task.is_all_day,
    };

    const { data, error } = await supabase
      .from("tasks")
      .update(updates)
      .eq("id", editingTaskId)
      .select()
      .single();

    if (error) {
      alert("予定の更新に失敗しました");
      return;
    }

    setTasks(
      tasks.map((savedTask) =>
        savedTask.id === editingTaskId
          ? {
              ...savedTask,
              ...data,
              done: data.done ?? savedTask.done,
              is_all_day: data.is_all_day ?? false,
              end_time: data.end_time ?? "",
              location: data.location ?? "",
              memo: data.memo ?? "",
            }
          : savedTask
      )
    );
    cancelEditingTask();
  };

  const deleteTask = async (id: number) => {
    const target = tasks.find((savedTask) => savedTask.id === id);
    const taskName = target ? `「${target.title}」` : "この予定";
    if (!window.confirm(`${taskName}を削除しますか？`)) return;

    await supabase.from("tasks").delete().eq("id", id);
    setTasks(tasks.filter((t) => t.id !== id));
    if (editingTaskId === id) cancelEditingTask();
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

  return (
    <main className="min-h-screen bg-gradient-to-br from-stone-50 via-sky-50 to-rose-50 p-3 sm:p-4 md:p-6">
      <div className="mx-auto max-w-5xl space-y-4 sm:space-y-6">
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

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          <div className="rounded-3xl border border-stone-200 bg-white/80 p-3 shadow-sm sm:p-5">
            <div className="text-sm text-stone-500">今日のタスク</div>
            <div className="text-3xl font-semibold text-sky-600 mt-1">
              {todayTasks.length}件
            </div>
          </div>

          <div className="rounded-3xl border border-stone-200 bg-white/80 p-3 shadow-sm sm:p-5">
            <div className="text-sm text-stone-500">明日のタスク</div>
            <div className="text-3xl font-semibold text-emerald-600 mt-1">
              {tomorrowTasks.length}件
            </div>
          </div>

          {weather && (
            <>
              <WeatherMini
                label="今日の天気"
                icon={weatherIcon(weather.today.code)}
                temperature={weather.today.max}
                weather={weatherLabel(weather.today.code)}
                precipitation={weather.today.precipitation}
              />
              <WeatherMini
                label="明日の天気"
                icon={weatherIcon(weather.tomorrow.code)}
                temperature={weather.tomorrow.max}
                weather={weatherLabel(weather.tomorrow.code)}
                precipitation={weather.tomorrow.precipitation}
              />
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

          <div className="mb-3 flex flex-col gap-2 sm:flex-row">
            <input
              className="min-h-11 flex-1 rounded-2xl border border-stone-300 bg-white p-2 text-stone-900"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="例：9月から登園時間変更、引っ越し準備など"
            />
            <button
              type="button"
              onClick={addFamilyNote}
              className="min-h-11 w-full rounded-2xl bg-stone-900 px-4 font-semibold text-white sm:w-auto"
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
                  className="flex items-center justify-between gap-2 rounded-2xl border border-rose-100 bg-rose-50 p-3 text-stone-800"
                >
                  <span className="min-w-0 break-words">{note.content}</span>
                  <button
                    type="button"
                    onClick={() => deleteFamilyNote(note.id)}
                    className="min-h-11 shrink-0 rounded-xl px-3 text-sm font-semibold text-rose-600 hover:bg-rose-100"
                  >
                    削除
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <TaskList
          title="今日の予定"
          list={todayTasks}
          getMemberTheme={getMemberTheme}
          displayTaskTime={displayTime}
          onToggle={toggleDone}
          onEdit={startEditingTask}
          onDelete={deleteTask}
        />

        <div className="grid md:grid-cols-2 gap-4">
          <div className={cardClass}>
            <h2 className="font-semibold mb-3 text-stone-900">
              メンバー登録
            </h2>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                className="min-h-11 flex-1 rounded-2xl border border-stone-300 bg-white p-2 text-stone-900"
                value={newMember}
                onChange={(e) => setNewMember(e.target.value)}
                placeholder="例：父、母、息子、娘"
              />

              <button
                type="button"
                onClick={addMember}
                className="min-h-11 w-full rounded-2xl bg-stone-900 px-4 font-semibold text-white sm:w-auto"
              >
                追加
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {members.map((m) => (
                <span
                  key={m}
                  className={`rounded-full border px-3 py-1 text-sm font-semibold ${
                    getMemberTheme(m).badge
                  }`}
                >
                  {m}
                  <button
                    type="button"
                    onClick={() => deleteMember(m)}
                    aria-label={`${m}を削除`}
                    className="-my-2 ml-1 inline-flex h-11 w-11 items-center justify-center rounded-full font-bold hover:bg-black/5"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div ref={taskFormRef} className={`${cardClass} scroll-mt-4`}>
            <div className="mb-3">
              <p className="text-sm font-medium text-rose-500">
                {editingTaskId === null ? "New Schedule" : "Editing Schedule"}
              </p>
              <h2 className="font-semibold text-stone-900">
                {editingTaskId === null ? "予定登録" : "予定を編集中"}
              </h2>
              {editingTaskId !== null && (
                <p className="mt-1 text-sm text-stone-500">
                  内容を変更して「変更を保存」を押してください
                </p>
              )}
            </div>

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

            {editingTaskId === null ? (
              <button
                type="button"
                onClick={addTask}
                className="mt-3 min-h-12 w-full rounded-2xl bg-rose-500 px-4 py-2 font-semibold text-white"
              >
                予定を追加
              </button>
            ) : (
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={updateTask}
                  className="min-h-12 w-full rounded-2xl bg-sky-600 px-4 py-2 font-semibold text-white"
                >
                  変更を保存
                </button>
                <button
                  type="button"
                  onClick={cancelEditingTask}
                  className="min-h-12 w-full rounded-2xl border border-stone-300 bg-white px-4 py-2 font-semibold text-stone-700"
                >
                  キャンセル
                </button>
              </div>
            )}
          </div>
        </div>

        <TaskList
          title="明日の予定"
          list={tomorrowTasks}
          getMemberTheme={getMemberTheme}
          displayTaskTime={displayTime}
          onToggle={toggleDone}
          onEdit={startEditingTask}
          onDelete={deleteTask}
        />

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

          <div className="mb-2 grid grid-cols-7 gap-1 text-center text-xs font-semibold sm:gap-2 sm:text-sm">
            <div className="text-rose-500">日</div>
            <div>月</div>
            <div>火</div>
            <div>水</div>
            <div>木</div>
            <div>金</div>
            <div className="text-sky-500">土</div>
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-2">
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
              const dayMembers = Array.from(
                new Set(dayTasks.map((taskItem) => taskItem.member))
              );
              const firstTask = dayTasks[0];
              const firstTaskTheme = firstTask
                ? getMemberTheme(firstTask.member)
                : null;

              return (
                <button
                  key={date}
                  onClick={() => setSelectedDate(date)}
                  className={`min-h-14 rounded-xl border bg-white p-1 text-left sm:min-h-20 sm:rounded-2xl sm:p-2 ${
                    isToday ? "border-sky-500 border-2" : "border-stone-200"
                  } ${isSelected ? "bg-sky-50" : ""}`}
                >
                  <div className="font-semibold text-stone-900">{day}</div>

                  {dayTasks.length > 0 && (
                    <>
                      <div className="mt-1 flex items-center gap-0.5">
                        {dayMembers.slice(0, 4).map((member) => (
                          <span
                            key={member}
                            title={member}
                            className={`h-2 w-2 rounded-full ${getMemberTheme(member).dot}`}
                          />
                        ))}
                        {dayMembers.length > 4 && (
                          <span className="text-[9px] font-semibold text-stone-500">
                            +{dayMembers.length - 4}
                          </span>
                        )}
                      </div>
                      <div className="mt-1 rounded-full bg-stone-100 px-1 py-0.5 text-center text-[10px] font-semibold text-stone-600 sm:px-2 sm:text-xs">
                        {doneCount}/{dayTasks.length}
                      </div>
                    </>
                  )}

                  {firstTask && firstTaskTheme && (
                    <div
                      className={`mt-1 hidden truncate text-xs font-medium sm:block ${firstTaskTheme.calendarText}`}
                    >
                      {firstTask.title}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {selectedDate && (
          <TaskList
            title={`${selectedDate} の予定`}
            list={selectedDateTasks}
            getMemberTheme={getMemberTheme}
            displayTaskTime={displayTime}
            onToggle={toggleDone}
            onEdit={startEditingTask}
            onDelete={deleteTask}
          />
        )}

        <p className="text-center text-xs text-stone-400 pb-6">
          Created by Dr. Ito
        </p>
      </div>
    </main>
  );
}
