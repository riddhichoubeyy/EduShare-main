import React, { useState, useEffect, useRef, useCallback } from 'react';
import './PomodoroTimer.css';

const MODES = [
    { id: 'focus', label: 'Focus', duration: 25 * 60, color: '#7c5af0' },
    { id: 'short', label: 'Short Break', duration: 5 * 60, color: '#10b981' },
    { id: 'long', label: 'Long Break', duration: 15 * 60, color: '#06b6d4' },
];

function PomodoroTimer() {
    const [open, setOpen] = useState(false);
    const [modeIdx, setModeIdx] = useState(0);
    const [seconds, setSeconds] = useState(MODES[0].duration);
    const [running, setRunning] = useState(false);
    const [sessions, setSessions] = useState(0);
    const intervalRef = useRef(null);
    const mode = MODES[modeIdx];

    const reset = useCallback((idx) => {
        clearInterval(intervalRef.current);
        setRunning(false);
        const m = MODES[idx ?? modeIdx];
        setSeconds(m.duration);
    }, [modeIdx]);

    const switchMode = (idx) => {
        setModeIdx(idx);
        clearInterval(intervalRef.current);
        setRunning(false);
        setSeconds(MODES[idx].duration);
    };

    useEffect(() => {
        if (running) {
            intervalRef.current = setInterval(() => {
                setSeconds(s => {
                    if (s <= 1) {
                        clearInterval(intervalRef.current);
                        setRunning(false);
                        setSessions(prev => prev + 1);
                        // browser notification
                        if (Notification.permission === 'granted') {
                            new Notification('⏰ EduShare Timer', {
                                body: mode.label + ' session complete!',
                            });
                        }
                        return 0;
                    }
                    return s - 1;
                });
            }, 1000);
        } else {
            clearInterval(intervalRef.current);
        }
        return () => clearInterval(intervalRef.current);
    }, [running, mode.label]);

    const minutes = String(Math.floor(seconds / 60)).padStart(2, '0');
    const secs = String(seconds % 60).padStart(2, '0');
    const total = mode.duration;
    const progress = ((total - seconds) / total) * 100;

    // SVG circle ring
    const r = 52;
    const circ = 2 * Math.PI * r;
    const offset = circ - (progress / 100) * circ;

    const requestNotif = () => {
        if (Notification.permission === 'default') Notification.requestPermission();
    };

    return (
        <>
            {/* Floating trigger button */}
            <button
                className={`pomodoro-fab ${running ? 'running' : ''}`}
                onClick={() => { setOpen(o => !o); requestNotif(); }}
                title="Study Timer (Pomodoro)"
            >
                <span className="pomodoro-fab-icon">⏱️</span>
                {running && <span className="pomodoro-fab-time">{minutes}:{secs}</span>}
            </button>

            {/* Panel */}
            {open && (
                <div className="pomodoro-panel">
                    <div className="pomodoro-header">
                        <span className="pomodoro-title">Study Timer</span>
                        <div className="pomodoro-sessions">🔥 {sessions} sessions</div>
                        <button className="pomodoro-close" onClick={() => setOpen(false)}>✕</button>
                    </div>

                    {/* Mode tabs */}
                    <div className="pomodoro-modes">
                        {MODES.map((m, i) => (
                            <button
                                key={m.id}
                                className={`pomodoro-mode-btn ${modeIdx === i ? 'active' : ''}`}
                                onClick={() => switchMode(i)}
                                style={modeIdx === i ? { '--mode-color': m.color } : {}}
                            >
                                {m.label}
                            </button>
                        ))}
                    </div>

                    {/* Ring timer */}
                    <div className="pomodoro-ring-wrapper">
                        <svg width="130" height="130" className="pomodoro-ring">
                            <circle cx="65" cy="65" r={r} className="pomodoro-ring-bg" />
                            <circle
                                cx="65" cy="65" r={r}
                                className="pomodoro-ring-fill"
                                strokeDasharray={circ}
                                strokeDashoffset={offset}
                                style={{ stroke: mode.color }}
                            />
                        </svg>
                        <div className="pomodoro-time-display">
                            <span className="pomodoro-digits">{minutes}:{secs}</span>
                            <span className="pomodoro-mode-label">{mode.label}</span>
                        </div>
                    </div>

                    {/* Controls */}
                    <div className="pomodoro-controls">
                        <button
                            className="pomodoro-btn-reset"
                            onClick={() => reset()}
                        >↺</button>
                        <button
                            className="pomodoro-btn-play"
                            onClick={() => setRunning(r => !r)}
                            style={{ background: mode.color }}
                        >
                            {running ? '⏸' : '▶'}
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}

export default PomodoroTimer;
