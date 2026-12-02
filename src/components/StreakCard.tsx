import "./StreakCard.css";

interface StreakProps {
  current_streak: number;
  week_progress: number;
  week_days: boolean[];
  week_dates: number[];
}

export default function StreakCard({
  current_streak,
  week_progress,
  week_days,
  week_dates,
}: StreakProps) {
  const dayNames = ["M", "T", "W", "T", "F", "S", "S"];

  return (
    <div className="streak-card">
      <div className="streak-header">
        <div>
          <div className="streak-card-header">
            <p className="streak-title">YOUR WRITING STREAK</p>
            <div className="fire">🔥</div>
          </div>

          <h1>
            {current_streak} <span>days in a row</span>
          </h1>

          <p>You're building a lovely habit</p>
        </div>

        <div className="week-days">
          {dayNames.map((day, index) => (
            <div key={index} className="day-wrapper">
              <p>{day}</p>
              <div
                className={`day-circle ${week_days[index] ? "completed" : ""}`}
              >
                {week_days[index] ? "✓" : ""}
              </div>

              <small>{week_dates[index]}</small>
            </div>
          ))}
        </div>
        <div className="week-progress">
          <div className="week-progress-days">
            <p>This week</p>
            <div>{week_progress} of 7 days</div>
          </div>
          <div className="progress-line">
            <div
              className="progress-fill"
              style={{ width: `${(week_progress / 7) * 100}%` }}
            ></div>
          </div>
          <p>
            {week_progress === 7
              ? "Weekly goal completed 🎉"
              : `${7 - week_progress} more entries to reach your weekly goal`}
          </p>
        </div>
      </div>
    </div>
  );
}
