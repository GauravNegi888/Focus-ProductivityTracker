
# Focus – Productivity Tracker

**Stay Consistent. Track Progress. Improve Every Day.**

Focus is a personal productivity and goal-tracking application designed to help users manage daily tasks, build habits, set goals, and track their productivity over time.

**Current Version:** `v1.0.0`

---

## ✨ Features

### 📋 Daily Task Management
- Create, update, and delete daily tasks.
- Mark tasks as completed or incomplete.
- Set task priorities and categories.
- Automatically calculate daily productivity scores.
- Uncompleted tasks expire at the end of the day.

### 🎯 Daily Must-Do Habits
- Create reusable daily habits.
- Automatically generate daily tasks from active habits.
- Activate, deactivate, or delete habit templates.
- Track daily habit consistency.

### 📅 Goal Management
- Create daily, weekly, and monthly goals.
- Track goal completion status.
- Automatically handle weekly goal expiry.

### 📊 Statistics Dashboard
- Today's productivity score.
- Weekly performance tracking.
- Monthly performance tracking.
- Monthly productivity heatmap.
- Goal completion statistics.
- Visual performance summaries.

### 📈 Reports
- Monthly productivity overview.
- Daily performance history.
- Weekly performance breakdown.
- Monthly goals completion report.
- Productivity consistency statistics.

### 💾 Local Data Storage
- Uses browser LocalStorage to persist application data.
- Data remains available after refreshing or reopening the browser.
- No backend or database setup required for Version 1.0.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend UI |
| Vite | Development server and build tool |
| Tailwind CSS | Styling and responsive UI |
| JavaScript | Application logic |
| Recharts | Data visualization |
| Lucide React | Icons |
| LocalStorage | Client-side data persistence |

---

## 📸 Screenshots

<!-- Add your application screenshots here -->

| Dashboard | Statistics |
|---|---|
| Add Dashboard Screenshot | Add Statistics Screenshot |

| Goals | Reports |
|---|---|
| Add Goals Screenshot | Add Reports Screenshot |

---

## 🚀 Getting Started

Follow these steps to run Focus locally.

### 1. Clone the repository

```bash
git clone https://github.com/GauravNegi888/Focus-ProductivityTracker.git
```

### 2. Navigate to the project directory

```bash
cd Focus-ProductivityTracker/frontend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

### 5. Open the application

Open the local URL displayed in your terminal, usually:

`http://localhost:5173`

---

## 🧮 Productivity Scoring

### Daily Performance

Daily score is calculated based on completed tasks.

`Daily Score = (Completed Tasks / Total Tasks) × 100`

### Weekly Performance

Weekly performance combines daily productivity and weekly goal completion.

- Daily Performance: 70%
- Weekly Goals Performance: 30%

If only one component has recorded data, that component receives 100% weight.

### Monthly Performance

Monthly performance combines weekly performance and monthly goal completion.

- Weekly Performance: 70%
- Monthly Goals Performance: 30%

If only one component has recorded data, that component receives 100% weight.

---

## 📂 Project Structure

```text
frontend/
├── public/
├── src/
│   ├── components/
│   │   ├── common/
│   │   ├── goals/
│   │   ├── layout/
│   │   ├── stats/
│   │   └── tasks/
│   ├── context/
│   ├── hooks/
│   ├── pages/
│   ├── utils/
│   ├── App.jsx
│   └── index.css
├── index.html
├── package.json
└── vite.config.js
```

---

## 🔮 Future Improvements

- [ ] Backend integration using Node.js and Express.js.
- [ ] MongoDB database integration.
- [ ] User authentication and authorization.
- [ ] Cloud-based data synchronization.
- [ ] Yearly productivity reports.
- [ ] Advanced analytics dashboard.
- [ ] PDF and CSV report exports.
- [ ] Notifications and daily reminders.

---

## ⚠️ Current Limitations

- Application data is stored in browser LocalStorage.
- Data is browser- and device-specific.
- Clearing browser storage can permanently remove saved data.
- Cloud synchronization and user accounts are not available in Version 1.0.

---

## 👨‍💻 Author

**Gaurav Singh Negi**

- GitHub: [@GauravNegi888](https://github.com/GauravNegi888)

---

## 📄 License

No open-source license has been specified yet.

---

**Focus – Stay Consistent. Track Progress. Improve Every Day.**
