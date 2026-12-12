import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { loadData, saveData } from "../utils/storage";
import { getMonthKey, getTodayKey } from "../utils/dateUtils";
import { getWeekKey } from "../utils/dateUtils";

const ProductivityContext = createContext(null);

// ----------------------------------
// DATA STRUCTURE
// ----------------------------------

function createMonthData() {
  return {
    monthGoals: [],
    weekGoals: [],
    dailyGoals: [],
    tasks: [],
    dailyScores: {},
  };
}

function createInitialData() {
  const today = getTodayKey();
  const currentMonth = getMonthKey();
  const currentWeek = getWeekKey(new Date());

  return {
    version: 2,
    currentMonth,
    activeDayDate: today,
    activeDayMonth: currentMonth,
    activeWeekKey: currentWeek,

    dailyMustDo: [],
    dailyHistory: {},
    weeklyHistory: {},
    monthlyHistory: {},

    months: {
      [currentMonth]: createMonthData(),
    },

    settings: {
      theme: "dark",
    },
  };
}

function createId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function createDailyTask(habit, date) {
  return {
    id: createId(),
    title: habit.title,
    description: habit.description || "",
    priority: habit.priority || "medium",
    category: habit.category || "Personal",
    date,
    completed: false,
    completedAt: null,
    sourceHabitId: habit.id,
    createdAt: new Date().toISOString(),
  };
}

// ----------------------------------
// DATA NORMALIZATION / MIGRATION
// ----------------------------------


function normalizeData(data) {
  const today = getTodayKey();
  const currentMonth = getMonthKey();

  // Return fresh initial data if saved data is invalid.
  if (
    !data ||
    typeof data !== "object" ||
    !data.months ||
    typeof data.months !== "object"
  ) {
    return createInitialData();
  }

  // Preserve all existing months and their data.
  const currentWeek = getWeekKey(new Date());
  const months = {};

  Object.entries(data.months).forEach(([monthKey, monthData]) => {
    months[monthKey] = {
      ...createMonthData(),
      ...monthData,
      monthGoals: monthData?.monthGoals || [],
      weekGoals: monthData?.weekGoals || [],
      dailyGoals: monthData?.dailyGoals || [],
      tasks: monthData?.tasks || [],
      dailyScores: monthData?.dailyScores || {},
    };
  });

  // Ensure current month exists.
  if (!months[currentMonth]) {
    months[currentMonth] = createMonthData();
  }

  // Migrate old monthly scores into dailyHistory.
  // Existing dailyHistory records always take priority.
  const dailyHistory = {
    ...(data.dailyHistory || {}),
  };

  Object.entries(data.months).forEach(([monthKey, monthData]) => {
    months[monthKey] = {
      ...createMonthData(),
      ...monthData,
      monthGoals: monthData?.monthGoals || [],
      weekGoals: (monthData?.weekGoals || []).map((goal) => ({
        ...goal,
        weekKey:
          goal.weekKey ||
          (goal.createdAt
            ? getWeekKey(new Date(goal.createdAt))
            : currentWeek),
      })),
      dailyGoals: monthData?.dailyGoals || [],
      tasks: monthData?.tasks || [],
      dailyScores: monthData?.dailyScores || {},
    };
  });

  return {
    ...data,
    version: 2,
    currentMonth,
    activeDayDate: data.activeDayDate || today,
    activeDayMonth:
      data.activeDayMonth || data.currentMonth || currentMonth,
    dailyMustDo: Array.isArray(data.dailyMustDo)
      ? data.dailyMustDo
      : [],
    dailyHistory,
    months,
    settings: data.settings || { theme: "dark" },
    activeWeekKey: data.activeWeekKey || currentWeek,
    weeklyHistory: data.weeklyHistory || {},
    monthlyHistory: data.monthlyHistory || {},
  };
}


function getPreviousDate(dateKey) {
  const date = new Date(`${dateKey}T00:00:00`);
  date.setDate(date.getDate() - 1);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// ----------------------------------
// DAILY RESET ENGINE
// ----------------------------------

function processDailyReset(previous) {
  const today = getTodayKey();
  const currentMonth = getMonthKey();

  if (
    previous.activeDayDate === today &&
    previous.activeDayMonth === currentMonth
  ) {
    return previous;
  }

  const previousDate = previous.activeDayDate;
  const previousMonth =
    previous.activeDayMonth || previous.currentMonth;

  const months = { ...previous.months };
  const dailyHistory = { ...(previous.dailyHistory || {}) };

  // Helper: move one calendar day forward.
  const getNextDate = (dateKey) => {
    const date = new Date(`${dateKey}T00:00:00`);
    date.setDate(date.getDate() + 1);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // 1. Archive the previous active day.
  if (previousDate && !dailyHistory[previousDate]) {
    const oldMonthData = {
      ...createMonthData(),
      ...(months[previousMonth] || {}),
    };

    const previousTasks = oldMonthData.tasks || [];

    const totalTasks = previousTasks.length;
    const completedTasks = previousTasks.filter(
      (task) => task.completed
    ).length;
    const incompleteTasks = totalTasks - completedTasks;

    dailyHistory[previousDate] = {
      date: previousDate,
      totalTasks,
      completedTasks,
      incompleteTasks,
      score:
        totalTasks > 0
          ? Math.round((completedTasks / totalTasks) * 100)
          : null,
    };
  }

  // 2. Generate records for missed days.
  const activeHabits = (previous.dailyMustDo || []).filter(
    (habit) => habit.active !== false
  );

  if (previousDate && previousDate < today) {
    let missedDate = getNextDate(previousDate);

    while (missedDate < today) {
      if (!dailyHistory[missedDate]) {
        const missedTotal = activeHabits.length;

        dailyHistory[missedDate] = {
          date: missedDate,
          totalTasks: missedTotal,
          completedTasks: 0,
          incompleteTasks: missedTotal,
          score: missedTotal > 0 ? 0 : null,
        };
      }

      // Move FORWARD, never backward.
      missedDate = getNextDate(missedDate);
    }
  }

  // 3. Clear expired tasks.
  if (previousMonth && months[previousMonth]) {
    months[previousMonth] = {
      ...months[previousMonth],
      tasks: [],
    };
  }

  // 4. Prepare current month.
  const newMonthData = {
    ...createMonthData(),
    ...(months[currentMonth] || {}),
  };

  // 5. Generate fresh tasks for today.
  const freshTasks = activeHabits.map((habit) =>
    createDailyTask(habit, today)
  );

  months[currentMonth] = {
    ...newMonthData,
    tasks: freshTasks,
  };

  return {
    ...previous,
    version: 2,
    currentMonth,
    activeDayDate: today,
    activeDayMonth: currentMonth,
    dailyHistory,
    months,
  };
}


function processWeeklyReset(previous) {
  const currentWeek = getWeekKey(new Date());

  if (previous.activeWeekKey === currentWeek) {
    return previous;
  }

  const months = { ...previous.months };
  const weeklyHistory = { ...(previous.weeklyHistory || {}) };
  const dailyHistory = previous.dailyHistory || {};

  const weekKeys = new Set();

  if (previous.activeWeekKey) {
    weekKeys.add(previous.activeWeekKey);
  }

  Object.values(months).forEach((monthData) => {
    (monthData.weekGoals || []).forEach((goal) => {
      if (goal.weekKey) weekKeys.add(goal.weekKey);
    });
  });

  Object.keys(dailyHistory).forEach((date) => {
    weekKeys.add(getWeekKey(new Date(`${date}T00:00:00`)));
  });

  [...weekKeys]
    .filter((weekKey) => weekKey < currentWeek)
    .sort()
    .forEach((weekKey) => {
      const existingRecord = weeklyHistory[weekKey];

      const weekDailyRecords = Object.entries(dailyHistory).filter(
        ([date]) =>
          getWeekKey(new Date(`${date}T00:00:00`)) === weekKey
      );

      const dailyTaskRecords = weekDailyRecords
        .map(([, record]) => record)
        .filter(
          (record) =>
            typeof record.totalTasks === "number" &&
            Number.isFinite(record.totalTasks)
        );

      const totalDailyTasks = dailyTaskRecords.reduce(
        (sum, record) => sum + record.totalTasks,
        0
      );

      const completedDailyTasks = dailyTaskRecords.reduce(
        (sum, record) =>
          sum + (record.completedTasks || 0),
        0
      );

      const missedDailyTasks = dailyTaskRecords.reduce(
        (sum, record) =>
          sum +
          (typeof record.incompleteTasks === "number"
            ? record.incompleteTasks
            : Math.max(
              0,
              record.totalTasks - (record.completedTasks || 0)
            )),
        0
      );

      const dailyScores = weekDailyRecords
        .map(([, record]) => record.score)
        .filter(
          (score) =>
            typeof score === "number" &&
            Number.isFinite(score)
        );

      const dailyAverage =
        dailyScores.length > 0
          ? dailyScores.reduce((sum, score) => sum + score, 0) /
          dailyScores.length
          : null;

      // Read weekly goals from all months.
      const goalsFromMonths = Object.values(months).flatMap(
        (monthData) =>
          (monthData.weekGoals || []).filter(
            (goal) => goal.weekKey === weekKey
          )
      );

      // Preserve previously archived goals if they are no longer
      // present in the active month data.
      const weeklyGoals =
        goalsFromMonths.length > 0
          ? goalsFromMonths
          : existingRecord?.goals || [];

      const totalGoals = weeklyGoals.length;

      const completedGoals = weeklyGoals.filter(
        (goal) => goal.completed
      ).length;

      const incompleteGoals = totalGoals - completedGoals;

      const goalScore =
        totalGoals > 0
          ? (completedGoals / totalGoals) * 100
          : null;

      // Fixed 70:30 weighting. Missing components contribute zero.
      // Dynamic weighting.
      let finalScore = null;

      if (dailyAverage !== null && goalScore !== null) {
        finalScore = dailyAverage * 0.7 + goalScore * 0.3;
      } else if (dailyAverage !== null) {
        finalScore = dailyAverage;
      } else if (goalScore !== null) {
        finalScore = goalScore;
      }
      weeklyHistory[weekKey] = {
        weekKey,

        totalDailyTasks,
        completedDailyTasks,
        missedDailyTasks,

        totalGoals,
        completedGoals,
        incompleteGoals,

        goalScore:
          goalScore !== null ? Math.round(goalScore) : null,

        dailyAverage:
          dailyAverage !== null ? Math.round(dailyAverage) : null,

        finalScore:
          finalScore !== null ? Math.round(finalScore) : null,

        goals: weeklyGoals,
      };
    });

  // Expired weekly goals should no longer remain active.
  Object.entries(months).forEach(([monthKey, monthData]) => {
    months[monthKey] = {
      ...monthData,
      weekGoals: (monthData.weekGoals || []).filter(
        (goal) => goal.weekKey >= currentWeek
      ),
    };
  });

  return {
    ...previous,
    activeWeekKey: currentWeek,
    weeklyHistory,
    months,
  };
}


function getWeekEndingMonth(weekKey) {
  const [yearPart, weekPart] = weekKey.split("-W");
  const year = Number(yearPart);
  const week = Number(weekPart);

  const januaryFourth = new Date(Date.UTC(year, 0, 4));
  const dayOfWeek = januaryFourth.getUTCDay() || 7;

  const monday = new Date(januaryFourth);
  monday.setUTCDate(
    januaryFourth.getUTCDate() -
    dayOfWeek +
    1 +
    (week - 1) * 7
  );

  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);

  return `${sunday.getUTCFullYear()}-${String(
    sunday.getUTCMonth() + 1
  ).padStart(2, "0")}`;
}

function processMonthlyReset(previous) {
  const currentMonth = getMonthKey();

  const monthlyHistory = {
    ...(previous.monthlyHistory || {}),
  };

  const months = previous.months || {};
  const weeklyHistory = previous.weeklyHistory || {};

  // Finalize every past month that has not already
  // been archived. This also handles months skipped
  // while the app was closed.
  Object.keys(months)
    .filter((monthKey) => monthKey < currentMonth)
    .sort()
    .forEach((monthKey) => {
      // Never overwrite an existing monthly archive.
      if (monthlyHistory[monthKey]) return;

      const monthData = months[monthKey];

      // Monthly Goals Performance (30%).
      const monthGoals = monthData.monthGoals || [];

      const totalGoals = monthGoals.length;

      const completedGoals = monthGoals.filter(
        (goal) => goal.completed
      ).length;

      const goalPerformance =
        totalGoals > 0
          ? (completedGoals / totalGoals) * 100
          : null;

      // Weekly Performance (70%).
      // A week belongs to the month containing its Sunday.
      const weeklyScores = Object.entries(weeklyHistory)
        .filter(([weekKey, record]) => {
          return (
            getWeekEndingMonth(weekKey) === monthKey &&
            typeof record?.finalScore === "number" &&
            Number.isFinite(record.finalScore)
          );
        })
        .map(([, record]) => record.finalScore);

      const weeklyPerformance =
        weeklyScores.length > 0
          ? weeklyScores.reduce(
            (sum, score) => sum + score,
            0
          ) / weeklyScores.length
          : null;

      // Fixed 70:30 weighting.
      // Missing components contribute zero.
      // Dynamic weighting.
      let finalScore = null;

      if (
        weeklyPerformance !== null &&
        goalPerformance !== null
      ) {
        finalScore =
          weeklyPerformance * 0.7 +
          goalPerformance * 0.3;
      } else if (weeklyPerformance !== null) {
        finalScore = weeklyPerformance;
      } else if (goalPerformance !== null) {
        finalScore = goalPerformance;
      }

      if (finalScore !== null) {
        finalScore = Math.round(finalScore);
      }

      monthlyHistory[monthKey] = {
        monthKey,
        weeklyPerformance:
          weeklyPerformance !== null
            ? Math.round(weeklyPerformance)
            : null,
        goalPerformance:
          goalPerformance !== null
            ? Math.round(goalPerformance)
            : null,
        finalScore,
        totalWeeks: weeklyScores.length,
        totalGoals,
        completedGoals,
        finalizedAt: new Date().toISOString(),
      };
    });

  return {
    ...previous,
    monthlyHistory,
  };
}


function migrateHistoricalScores(previous) {
  const weeklyHistory = {
    ...(previous.weeklyHistory || {}),
  };

  const monthlyHistory = {
    ...(previous.monthlyHistory || {}),
  };

  // Correct existing weekly archives where only
  // one performance component had data.
  Object.entries(weeklyHistory).forEach(([weekKey, record]) => {
    if (!record) return;

    const daily = record.dailyAverage;
    const goals = record.goalScore;

    if (daily !== null && daily !== undefined &&
      goals !== null && goals !== undefined) {
      return;
    }

    let finalScore = null;

    if (typeof daily === "number") {
      finalScore = daily;
    } else if (typeof goals === "number") {
      finalScore = goals;
    }

    weeklyHistory[weekKey] = {
      ...record,
      finalScore,
    };
  });

  // Correct existing monthly archives.
  Object.entries(monthlyHistory).forEach(([monthKey, record]) => {
    if (!record) return;

    const weekly = record.weeklyPerformance;
    const goals = record.goalPerformance;

    if (weekly !== null && weekly !== undefined &&
      goals !== null && goals !== undefined) {
      return;
    }

    let finalScore = null;

    if (typeof weekly === "number") {
      finalScore = weekly;
    } else if (typeof goals === "number") {
      finalScore = goals;
    }

    monthlyHistory[monthKey] = {
      ...record,
      finalScore,
    };
  });

  return {
    ...previous,
    weeklyHistory,
    monthlyHistory,
  };
}



// ----------------------------------
// PROVIDER
// ----------------------------------

export function ProductivityProvider({ children }) {
  const [data, setData] = useState(() => {
    const savedData = loadData();
    const normalized = normalizeData(savedData);

    // Daily reset must run first so the last day's score
    // is archived before the previous week is finalized.
    const afterDailyReset = processDailyReset(normalized);

    const afterWeeklyReset = processWeeklyReset(afterDailyReset);

    return processMonthlyReset(afterWeeklyReset);
  });

  const currentMonth = data.currentMonth;

  const currentMonthData =
    data.months[currentMonth] || createMonthData();

  // Save whenever application data changes.
  useEffect(() => {
    saveData(data);
  }, [data]);

  // Check for a date change when the app becomes active.
  useEffect(() => {
    function checkForNewDay() {
      setData((previous) => {
        const afterDailyReset = processDailyReset(previous);
        const afterWeeklyReset = processWeeklyReset(afterDailyReset);
        const afterMonthlyReset = processMonthlyReset(afterWeeklyReset);

        return migrateHistoricalScores(afterMonthlyReset);
      });
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        checkForNewDay();
      }
    }

    window.addEventListener("focus", checkForNewDay);
    window.addEventListener("pageshow", checkForNewDay);
    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      window.removeEventListener("focus", checkForNewDay);
      window.removeEventListener("pageshow", checkForNewDay);
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, []);

  // ----------------------------------
  // GOAL OPERATIONS
  // ----------------------------------

  function addGoal(type, goalData) {
    const allowedTypes = [
      "monthGoals",
      "weekGoals",
      "dailyGoals",
    ];

    if (!allowedTypes.includes(type)) {
      throw new Error("Invalid goal type");
    }

    if (!goalData.title?.trim()) return;

    const newGoal = {
      id: createId(),
      title: goalData.title.trim(),
      description: goalData.description?.trim() || "",
      targetDate: goalData.targetDate || null,
      weekKey:
        type === "weekGoals"
          ? goalData.weekKey || getWeekKey(new Date())
          : goalData.weekKey || null,
      date: goalData.date || null,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setData((previous) => ({
      ...previous,
      months: {
        ...previous.months,
        [previous.currentMonth]: {
          ...previous.months[previous.currentMonth],
          [type]: [
            ...(previous.months[previous.currentMonth][type] || []),
            newGoal,
          ],
        },
      },
    }));

    return newGoal;
  }

  function updateGoal(type, goalId, updates) {
    setData((previous) => {
      const monthData = previous.months[previous.currentMonth];

      return {
        ...previous,
        months: {
          ...previous.months,
          [previous.currentMonth]: {
            ...monthData,
            [type]: (monthData[type] || []).map((goal) =>
              goal.id === goalId ? { ...goal, ...updates } : goal
            ),
          },
        },
      };
    });
  }

  function deleteGoal(type, goalId) {
    setData((previous) => {
      const monthData = previous.months[previous.currentMonth];

      return {
        ...previous,
        months: {
          ...previous.months,
          [previous.currentMonth]: {
            ...monthData,
            [type]: (monthData[type] || []).filter(
              (goal) => goal.id !== goalId
            ),
          },
        },
      };
    });
  }

  function toggleGoal(type, goalId) {
    setData((previous) => {
      const monthData = previous.months[previous.currentMonth];
      const currentWeek = getWeekKey(new Date());

      return {
        ...previous,
        months: {
          ...previous.months,
          [previous.currentMonth]: {
            ...monthData,
            [type]: (monthData[type] || []).map((goal) =>
              goal.id === goalId
                ? {
                  ...goal,
                  completed: !goal.completed,
                  ...(type === "weekGoals" && !goal.weekKey
                    ? { weekKey: currentWeek }
                    : {}),
                }
                : goal
            ),
          },
        },
      };
    });
  }

  // ----------------------------------
  // DAILY MUST DO OPERATIONS
  // ----------------------------------

  function addDailyMustDo(habitData) {
    if (!habitData.title?.trim()) return;

    const newHabit = {
      id: createId(),
      title: habitData.title.trim(),
      description: habitData.description?.trim() || "",
      priority: habitData.priority || "medium",
      category: habitData.category || "Personal",
      active: true,
      createdAt: new Date().toISOString(),
    };

    setData((previous) => {
      const today = getTodayKey();
      const monthData = previous.months[previous.currentMonth];

      // Adding a reusable habit also adds today's commitment.
      const todayTask = createDailyTask(newHabit, today);

      return {
        ...previous,
        dailyMustDo: [...(previous.dailyMustDo || []), newHabit],
        months: {
          ...previous.months,
          [previous.currentMonth]: {
            ...monthData,
            tasks: [...(monthData.tasks || []), todayTask],
          },
        },
      };
    });

    return newHabit;
  }

  function updateDailyMustDo(habitId, updates) {
    setData((previous) => ({
      ...previous,
      dailyMustDo: (previous.dailyMustDo || []).map((habit) =>
        habit.id === habitId
          ? { ...habit, ...updates }
          : habit
      ),
    }));
  }

  function deleteDailyMustDo(habitId) {
    // Remove the reusable template.
    // Existing today's commitment remains unchanged.
    setData((previous) => ({
      ...previous,
      dailyMustDo: (previous.dailyMustDo || []).filter(
        (habit) => habit.id !== habitId
      ),
    }));
  }

  function toggleDailyMustDo(habitId) {
    setData((previous) => ({
      ...previous,
      dailyMustDo: (previous.dailyMustDo || []).map((habit) =>
        habit.id === habitId
          ? { ...habit, active: habit.active === false }
          : habit
      ),
    }));
  }

  // ----------------------------------
  // DAILY TASK OPERATIONS
  // ----------------------------------

  function addTask(taskData) {
    if (!taskData.title?.trim()) return;

    const today = getTodayKey();

    const newTask = {
      id: createId(),
      title: taskData.title.trim(),
      description: taskData.description?.trim() || "",
      priority: taskData.priority || "medium",
      category: taskData.category || "Personal",
      date: today,
      completed: false,
      completedAt: null,
      sourceHabitId: null,
      createdAt: new Date().toISOString(),
    };

    setData((previous) => ({
      ...previous,
      months: {
        ...previous.months,
        [previous.currentMonth]: {
          ...previous.months[previous.currentMonth],
          tasks: [
            ...(previous.months[previous.currentMonth].tasks || []),
            newTask,
          ],
        },
      },
    }));

    return newTask;
  }

  function updateTask(taskId, updates) {
    setData((previous) => {
      const monthData = previous.months[previous.currentMonth];

      return {
        ...previous,
        months: {
          ...previous.months,
          [previous.currentMonth]: {
            ...monthData,
            tasks: (monthData.tasks || []).map((task) =>
              task.id === taskId
                ? { ...task, ...updates, date: getTodayKey() }
                : task
            ),
          },
        },
      };
    });
  }

  function deleteTask(taskId) {
    setData((previous) => {
      const monthData = previous.months[previous.currentMonth];

      return {
        ...previous,
        months: {
          ...previous.months,
          [previous.currentMonth]: {
            ...monthData,
            tasks: (monthData.tasks || []).filter(
              (task) => task.id !== taskId
            ),
          },
        },
      };
    });
  }

  function toggleTask(taskId) {
    setData((previous) => {
      const monthData = previous.months[previous.currentMonth];

      return {
        ...previous,
        months: {
          ...previous.months,
          [previous.currentMonth]: {
            ...monthData,
            tasks: (monthData.tasks || []).map((task) => {
              if (task.id !== taskId) return task;

              const completed = !task.completed;

              return {
                ...task,
                completed,
                completedAt: completed
                  ? new Date().toISOString()
                  : null,
              };
            }),
          },
        },
      };
    });
  }

  // ----------------------------------
  // CONTEXT VALUE
  // ----------------------------------

  const value = useMemo(
    () => ({
      data,
      currentMonth,
      currentMonthData,

      dailyMustDo: data.dailyMustDo || [],
      dailyHistory: data.dailyHistory || {},
      weeklyHistory: data.weeklyHistory || {},
      todayTasks: currentMonthData.tasks || [],

      addGoal,
      updateGoal,
      deleteGoal,
      toggleGoal,

      addTask,
      updateTask,
      deleteTask,
      toggleTask,

      addDailyMustDo,
      updateDailyMustDo,
      deleteDailyMustDo,
      toggleDailyMustDo,
    }),
    [data]
  );

  return (
    <ProductivityContext.Provider value={value}>
      {children}
    </ProductivityContext.Provider>
  );
}

export function useProductivityContext() {
  const context = useContext(ProductivityContext);

  if (!context) {
    throw new Error(
      "useProductivityContext must be used inside ProductivityProvider"
    );
  }

  return context;
}
