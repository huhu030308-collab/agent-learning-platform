import tkinter as tk
from tkinter import ttk
import threading
import time
import winsound

WORK_MIN = 25
BREAK_MIN = 5
DEFAULT_CUSTOM_MIN = 15


class PomodoroTimer:
    def __init__(self):
        self.root = tk.Tk()
        self.root.title("番茄钟")
        self.root.geometry("320x440")
        self.root.resizable(False, False)
        self.root.attributes("-topmost", True)
        self.root.configure(bg="#1e1e2e")

        self.running = False
        self.paused = False
        self.mode = "work"  # work, break, custom
        self.seconds = WORK_MIN * 60
        self.custom_minutes = DEFAULT_CUSTOM_MIN
        self.session_count = 0
        self.timer_thread = None
        self._stop_event = threading.Event()

        self._build_ui()
        self._update_display()

        self.root.protocol("WM_DELETE_WINDOW", self._on_close)
        self.root.mainloop()

    # ── UI ──────────────────────────────────────────────

    def _build_ui(self):
        # Title
        title = tk.Label(
            self.root,
            text="🍅 番茄钟",
            font=("Microsoft YaHei", 18, "bold"),
            bg="#1e1e2e",
            fg="#cdd6f4",
        )
        title.pack(pady=(20, 10))

        # ── Mode selector ──
        mode_frame = tk.Frame(self.root, bg="#313244")
        mode_frame.pack(pady=(0, 6))

        self.mode_btns = {}
        for mode_key, label in [("work", "专注"), ("break", "休息"), ("custom", "自定义")]:
            btn = tk.Button(
                mode_frame,
                text=label,
                font=("Microsoft YaHei", 10),
                width=8,
                relief="flat",
                bd=0,
                highlightthickness=0,
                command=lambda m=mode_key: self._switch_mode(m),
                cursor="hand2",
            )
            btn.pack(side="left", padx=2, pady=2)
            self.mode_btns[mode_key] = btn

        # ── Custom time row ──
        self.custom_frame = tk.Frame(self.root, bg="#1e1e2e")

        tk.Label(
            self.custom_frame,
            text="自定义时长（分钟）:",
            font=("Microsoft YaHei", 9),
            bg="#1e1e2e",
            fg="#a6adc8",
        ).pack(side="left", padx=(0, 6))

        self.custom_var = tk.IntVar(value=DEFAULT_CUSTOM_MIN)
        self.custom_spin = tk.Spinbox(
            self.custom_frame,
            from_=1,
            to=120,
            increment=1,
            width=4,
            textvariable=self.custom_var,
            font=("Microsoft YaHei", 10),
            bg="#45475a",
            fg="#cdd6f4",
            buttonbackground="#585b70",
            relief="flat",
            bd=0,
            highlightthickness=0,
            justify="center",
            command=self._on_custom_change,
            state="readonly",
        )
        self.custom_spin.pack(side="left")

        # ── Timer canvas ──
        self.canvas = tk.Canvas(
            self.root,
            width=200,
            height=200,
            bg="#1e1e2e",
            highlightthickness=0,
        )
        self.canvas.pack(pady=(10, 4))

        self.timer_text = self.canvas.create_text(
            100, 100,
            text="25:00",
            font=("Consolas", 36, "bold"),
            fill="#cdd6f4",
        )

        self.canvas.create_oval(
            20, 20, 180, 180,
            outline="#45475a",
            width=6,
        )

        # ── Control buttons ──
        btn_frame = tk.Frame(self.root, bg="#1e1e2e")
        btn_frame.pack(pady=(8, 4))

        btn_style = {
            "font": ("Microsoft YaHei", 11),
            "width": 8,
            "relief": "flat",
            "bd": 0,
            "highlightthickness": 0,
        }

        self.start_btn = tk.Button(
            btn_frame,
            text="开始",
            command=self._toggle_start,
            bg="#a6e3a1",
            fg="#1e1e2e",
            activebackground="#94d89e",
            activeforeground="#1e1e2e",
            cursor="hand2",
            **btn_style,
        )
        self.start_btn.pack(side="left", padx=4)

        self.reset_btn = tk.Button(
            btn_frame,
            text="重置",
            command=self._reset,
            bg="#f38ba8",
            fg="#1e1e2e",
            activebackground="#eba0ac",
            activeforeground="#1e1e2e",
            cursor="hand2",
            **btn_style,
        )
        self.reset_btn.pack(side="left", padx=4)

        # ── Session counter ──
        self.session_label = tk.Label(
            self.root,
            text="已完成: 0 个番茄",
            font=("Microsoft YaHei", 9),
            bg="#1e1e2e",
            fg="#a6adc8",
        )
        self.session_label.pack(pady=(8, 4))

        # ── Always on top toggle ──
        self.top_var = tk.BooleanVar(value=True)
        top_cb = tk.Checkbutton(
            self.root,
            text="窗口置顶",
            variable=self.top_var,
            command=self._toggle_top,
            bg="#1e1e2e",
            fg="#a6adc8",
            selectcolor="#313244",
            activebackground="#1e1e2e",
            activeforeground="#cdd6f4",
            font=("Microsoft YaHei", 9),
        )
        top_cb.pack()

        # Initial mode highlight
        self._highlight_mode("work")

    # ── Mode switching ──────────────────────────────────

    def _switch_mode(self, mode):
        if self.running or self.paused:
            return  # ignore while timer is active

        self.mode = mode
        self._highlight_mode(mode)

        if mode == "custom":
            self.custom_frame.pack(pady=(4, 0), before=self.canvas)
            self.custom_minutes = self.custom_var.get()
            self.seconds = self.custom_minutes * 60
        else:
            self.custom_frame.pack_forget()
            if mode == "work":
                self.seconds = WORK_MIN * 60
            else:
                self.seconds = BREAK_MIN * 60

        self._update_display()

    def _on_custom_change(self):
        if self.mode == "custom" and not self.running and not self.paused:
            self.custom_minutes = self.custom_var.get()
            self.seconds = self.custom_minutes * 60
            self._update_display()

    def _highlight_mode(self, active):
        colors = {
            "work":    ("#a6e3a1", "#1e1e2e"),
            "break":   ("#fab387", "#1e1e2e"),
            "custom":  ("#89b4fa", "#1e1e2e"),
        }
        for key, btn in self.mode_btns.items():
            if key == active:
                bg, fg = colors[key]
            else:
                bg, fg = "#45475a", "#a6adc8"
            btn.config(bg=bg, fg=fg, activebackground=bg, activeforeground=fg)

    # ── Timer display ───────────────────────────────────

    def _update_display(self):
        mins = self.seconds // 60
        secs = self.seconds % 60
        self.canvas.itemconfig(self.timer_text, text=f"{mins:02d}:{secs:02d}")

        total = self._total_seconds()
        angle = 360 * (1 - self.seconds / total) if total > 0 else 0
        self.canvas.delete("ring")
        if angle > 0:
            color = {"work": "#a6e3a1", "break": "#fab387", "custom": "#89b4fa"}[self.mode]
            self.canvas.create_arc(
                20, 20, 180, 180,
                start=90,
                extent=-angle,
                outline=color,
                width=6,
                style="arc",
                tags="ring",
            )

    def _total_seconds(self):
        if self.mode == "work":
            return WORK_MIN * 60
        elif self.mode == "break":
            return BREAK_MIN * 60
        else:
            return max(self.custom_minutes * 60, 1)

    # ── Timer controls ──────────────────────────────────

    def _toggle_start(self):
        if not self.running:
            self._start()
        else:
            self._pause()

    def _start(self):
        self.running = True
        self.paused = False
        self.start_btn.config(text="暂停", bg="#f9e2af")
        self._stop_event.clear()
        self.timer_thread = threading.Thread(target=self._countdown, daemon=True)
        self.timer_thread.start()

    def _pause(self):
        self.paused = True
        self.running = False
        self.start_btn.config(text="继续", bg="#a6e3a1")

    def _reset(self):
        self.running = False
        self.paused = False
        self._stop_event.set()
        self.seconds = self._total_seconds()
        self.start_btn.config(text="开始", bg="#a6e3a1")
        self._update_display()

    def _countdown(self):
        while self.seconds > 0 and not self._stop_event.is_set():
            if self.paused:
                time.sleep(0.1)
                continue
            time.sleep(1)
            if not self.paused and not self._stop_event.is_set():
                self.seconds -= 1
                self.root.after(0, self._update_display)

        if self.seconds == 0 and not self._stop_event.is_set():
            self.root.after(0, self._timer_finished)

    def _timer_finished(self):
        self.running = False
        self._play_sound()

        if self.mode == "work":
            self.session_count += 1
            self.session_label.config(text=f"已完成: {self.session_count} 个番茄")

        self._update_display()
        self.start_btn.config(text="开始", bg="#a6e3a1")
        self._flash_window()

    # ── Helpers ─────────────────────────────────────────

    def _play_sound(self):
        def beep():
            for _ in range(3):
                winsound.Beep(800, 200)
                time.sleep(0.15)
        threading.Thread(target=beep, daemon=True).start()

    def _flash_window(self):
        try:
            self.root.attributes("-topmost", True)
            self.root.deiconify()
            self.root.lift()
            self.root.focus_force()
        except Exception:
            pass

    def _toggle_top(self):
        self.root.attributes("-topmost", self.top_var.get())

    def _on_close(self):
        self._stop_event.set()
        self.root.destroy()


if __name__ == "__main__":
    PomodoroTimer()
