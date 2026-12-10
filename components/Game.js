"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { entriesForTab, tabCount } from "../lib/logview.js";

const LOG_TABS = [
  ["all", "All"],
  ["yes", "Yes"],
  ["no", "No"],
  ["irr", "Irrelevant"],
];

const OPEN_MESSAGE = "This story is already open.";

const STARTERS = [
  "Could this really happen?",
  "Did anyone die?",
  "Is a job or a skill important?",
];

function playerKey(code) {
  return `parlor-player-${code}`;
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: { "content-type": "application/json", ...(options.headers || {}) },
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || "Something went wrong.");
    error.status = response.status;
    throw error;
  }
  return data;
}

function Lamp() {
  return (
    <svg className="lamp" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="13" r="6" fill="#e39b12" />
      <path d="M12.2 19.5h7.6l-1.1 3.1h-5.4z" fill="#f6efe2" />
      <rect x="13" y="23.2" width="6" height="2.2" rx="1" fill="#c47d0a" />
    </svg>
  );
}

function stampClass(answer) {
  if (answer.startsWith("Yes")) return "yes";
  if (answer.startsWith("No")) return "no";
  if (answer === "Irrelevant") return "irr";
  if (answer === "Close") return "close";
  return "";
}

function Modal({ title, children, onClose }) {
  const ref = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    el.showModal();
    const onCancel = (event) => {
      event.preventDefault();
      closeRef.current();
    };
    el.addEventListener("cancel", onCancel);
    return () => {
      el.removeEventListener("cancel", onCancel);
      if (el.open) el.close();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="modal"
      onClick={(event) => {
        if (event.target === ref.current) closeRef.current();
      }}
    >
      <h2>{title}</h2>
      {children}
    </dialog>
  );
}

export default function Game() {
  const [health, setHealth] = useState(null);
  const [puzzles, setPuzzles] = useState([]);
  const [filter, setFilter] = useState("all");
  const [name, setName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [room, setRoom] = useState(null);
  const [playerId, setPlayerId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [inventing, setInventing] = useState(false);
  const [booted, setBooted] = useState(false);
  const nameRef = useRef(null);

  const remember = useCallback((nextName, nextRoom, nextId) => {
    const trimmed = nextName.trim();
    if (trimmed) localStorage.setItem("parlor-name", trimmed);
    if (nextRoom && nextId) localStorage.setItem(playerKey(nextRoom.code), nextId);
    setName(trimmed || nextName);
    setPlayerId(nextId || null);
    setRoom(nextRoom);
    if (nextRoom) {
      const url = `/?room=${nextRoom.code}`;
      if (location.search !== `?room=${nextRoom.code}`) history.pushState({}, "", url);
      document.title = `${nextRoom.puzzle.title} · Parlor`;
    }
  }, []);

  const openCode = useCallback(async (code, id) => {
    const query = id ? `?playerId=${encodeURIComponent(id)}` : "";
    const data = await api(`/api/rooms/${encodeURIComponent(code)}${query}`);
    const saved = id && data.you ? id : null;
    if (!saved) localStorage.removeItem(playerKey(data.code));
    setPlayerId(saved);
    setRoom(data);
    document.title = `${data.puzzle.title} · Parlor`;
    return data;
  }, []);

  useEffect(() => {
    const savedName = localStorage.getItem("parlor-name") || "";
    setName(savedName);
    let cancel = false;
    (async () => {
      try {
        const [status, shelf] = await Promise.all([api("/api/health"), api("/api/puzzles")]);
        if (cancel) return;
        setHealth(status);
        setPuzzles(shelf.puzzles);
        const code = new URLSearchParams(location.search).get("room");
        if (code) {
          setJoinCode(code);
          const id = localStorage.getItem(playerKey(code.toUpperCase()));
          await openCode(code, id);
        }
      } catch (err) {
        if (!cancel) setError(err.message);
      } finally {
        if (!cancel) setBooted(true);
      }
    })();
    const onPop = () => {
      const code = new URLSearchParams(location.search).get("room");
      if (!code) {
        setRoom(null);
        document.title = "Parlor";
        return;
      }
      const id = localStorage.getItem(playerKey(code.toUpperCase()));
      openCode(code, id).catch((err) => setError(err.message));
    };
    window.addEventListener("popstate", onPop);
    return () => {
      cancel = true;
      window.removeEventListener("popstate", onPop);
    };
  }, [openCode]);

  useEffect(() => {
    if (!room) return undefined;
    const code = room.code;
    const timer = setInterval(async () => {
      if (document.hidden) return;
      try {
        const query = playerId ? `?playerId=${encodeURIComponent(playerId)}` : "";
        const next = await api(`/api/rooms/${code}${query}`);
        setRoom((current) => {
          if (!current || current.code !== next.code) return next;
          if (next.log.length < current.log.length) return current;
          return next;
        });
      } catch {
        // A dropped poll shouldn't kick anyone out of the table.
      }
    }, 2000);
    return () => clearInterval(timer);
  }, [room?.code, playerId]);

  function needName() {
    if (name.trim()) return true;
    setError("The host needs a name for the log.");
    nameRef.current?.focus();
    return false;
  }

  async function sitDown(puzzleId) {
    if (!needName()) return;
    setBusy(true);
    setError("");
    try {
      const data = await api("/api/rooms", {
        method: "POST",
        body: JSON.stringify({ puzzleId, name: name.trim() }),
      });
      remember(name, data.room, data.playerId);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function join(event) {
    event?.preventDefault();
    if (!needName()) return;
    const code = joinCode.trim();
    if (!code) return;
    setBusy(true);
    setError("");
    try {
      const data = await api(`/api/rooms/${encodeURIComponent(code)}/join`, {
        method: "POST",
        body: JSON.stringify({ name: name.trim() }),
      });
      remember(name, data.room, data.playerId);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function invent() {
    setInventing(true);
    setError("");
    setNotice("");
    try {
      const data = await api("/api/puzzles/generate", { method: "POST", body: "{}" });
      const shelf = await api("/api/puzzles");
      setPuzzles(shelf.puzzles);
      setNotice(`“${data.puzzle.title}” is on the shelf.`);
      requestAnimationFrame(() => {
        document.getElementById(`puzzle-${data.puzzle.id}`)?.scrollIntoView({ block: "center" });
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setInventing(false);
    }
  }

  function leave() {
    setRoom(null);
    setError("");
    document.title = "Parlor";
    history.pushState({}, "", "/");
  }

  if (!booted) {
    return (
      <main className="home">
        <p className="lede">Lighting the lamp…</p>
      </main>
    );
  }

  if (room) {
    return (
      <Room
        room={room}
        setRoom={setRoom}
        playerId={playerId}
        name={name}
        setName={setName}
        onLeave={leave}
        onJoined={(data) => remember(name, data.room, data.playerId)}
      />
    );
  }

  const shown = puzzles.filter((puzzle) => {
    if (filter === "light") return puzzle.tone === "Light";
    if (filter === "dark") return puzzle.tone === "Dark";
    if (filter === "easy") return puzzle.difficulty === "Easy";
    return true;
  });
  const groups = [
    ["Invented", shown.filter((puzzle) => puzzle.origin === "invented")],
    ["From the front page", shown.filter((puzzle) => puzzle.origin === "shelf")],
    ["Classics", shown.filter((puzzle) => puzzle.origin === "classic")],
  ].filter(([, list]) => list.length);

  return (
    <main className="home">
      <div className="brand-row">
        <Lamp />
        <div>
          <h1 className="brand">Parlor</h1>
          <p className="tagline">Yes. No. Irrelevant.</p>
        </div>
      </div>
      <p className="lede">
        A strange little story. Ask questions. The host may only answer yes, no, or irrelevant — until someone works out what happened.
      </p>
      <div className="panel">
        <label className="sr" htmlFor="name" style={{ position: "absolute", left: "-999px" }}>
          Your name
        </label>
        <input
          id="name"
          ref={nameRef}
          className="field"
          data-testid="name-input"
          placeholder="Your name"
          autoComplete="nickname"
          maxLength={20}
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError("");
          }}
        />
        <form className="join-row" onSubmit={join}>
          <input
            className="field"
            data-testid="join-code"
            placeholder="Table code"
            aria-label="Table code"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            maxLength={8}
            value={joinCode}
            onChange={(event) => setJoinCode(event.target.value.toUpperCase())}
          />
          <button className="btn secondary" type="submit" disabled={busy}>
            Join
          </button>
        </form>
      </div>
      {health && (
        <div className="banner" data-testid="banner" style={{ marginTop: 14 }}>
          <p>{health.aiMessage}</p>
          {health.storeMessage && <p>{health.storeMessage}</p>}
        </div>
      )}
      {error && (
        <div className="alert" role="alert" style={{ marginTop: 10 }}>
          <p>{error}</p>
        </div>
      )}
      {notice && (
        <div className="banner quiet" style={{ marginTop: 10 }}>
          <p>{notice}</p>
        </div>
      )}
      <div className="filters" style={{ marginTop: 16 }}>
        {[
          ["all", "All"],
          ["light", "Light"],
          ["dark", "Dark"],
          ["easy", "Easy"],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={filter === id ? "chip on" : "chip"}
            onClick={() => setFilter(id)}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          className="chip"
          data-testid="invent"
          disabled={inventing || !health?.ai}
          onClick={invent}
        >
          {inventing ? "Inventing…" : "Invent a puzzle"}
        </button>
      </div>
      {!health?.ai && (
        <p className="credit">Inventing waits on an API key. The shelf below is ready.</p>
      )}
      {groups.map(([label, list]) => (
        <section key={label}>
          <h2 className="section-label">{label}</h2>
          <div className="grid">
            {list.map((puzzle) => (
              <article className="card" id={`puzzle-${puzzle.id}`} key={puzzle.id} data-testid={`puzzle-${puzzle.id}`}>
                <div className="meta">
                  <span className="pill">{puzzle.difficulty}</span>
                  <span className={puzzle.tone === "Dark" ? "pill dark" : "pill light"}>{puzzle.tone}</span>
                  {puzzle.tags?.[0] && <span className="pill">{puzzle.tags[0]}</span>}
                  {puzzle.origin === "invented" && <span className="pill new">New</span>}
                </div>
                <h2>{puzzle.title}</h2>
                <p>{puzzle.scenario}</p>
                <button
                  type="button"
                  className="sit"
                  data-testid={`play-${puzzle.id}`}
                  disabled={busy}
                  onClick={() => sitDown(puzzle.id)}
                >
                  Sit down
                </button>
              </article>
            ))}
          </div>
        </section>
      ))}
      <details className="rules">
        <summary>How a round works</summary>
        <ul>
          <li>Yes — true in the story, including who people are to each other. No — it isn’t.</li>
          <li>Irrelevant — the story never settles it, so drop that thread. A fact in the solution is never irrelevant.</li>
          <li>Now and then the host adds “and that’s important,” or answers Close.</li>
          <li>Ask one thing at a time. Two claims at once get sent back.</li>
          <li>When you can tell the whole story, guess. Giving up opens the ending for everyone at the table.</li>
        </ul>
      </details>
      <p className="credit">Inspired by lateralthinkingpuzzle.org. These scenarios are retold in new words.</p>
    </main>
  );
}

function Room({ room, setRoom, playerId, name, setName, onLeave, onJoined }) {
  const [draft, setDraft] = useState("");
  const [guess, setGuess] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [storyOpen, setStoryOpen] = useState(true);
  const [shareOpen, setShareOpen] = useState(false);
  const [guessOpen, setGuessOpen] = useState(false);
  const [giveUpOpen, setGiveUpOpen] = useState(false);
  const [copied, setCopied] = useState("");
  const [logTab, setLogTab] = useState("all");
  const scrollRef = useRef(null);
  const seen = useRef(0);

  const open = Boolean(room.solution);

  useEffect(() => {
    if (open) setError((current) => (current === OPEN_MESSAGE ? "" : current));
  }, [open]);

  useEffect(() => {
    if (room.log.length > seen.current && seen.current > 0) {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    }
    seen.current = room.log.length;
  }, [room.log.length, room.solution]);

  async function copy(text, label) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      document.body.append(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(label);
  }

  function scrollLog(edge) {
    const el = scrollRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({
      top: edge === "top" ? 0 : el.scrollHeight,
      behavior: reduce ? "auto" : "smooth",
    });
  }

  async function quietIfOpen(err) {
    if (err.message !== OPEN_MESSAGE) {
      setError(err.message);
      return;
    }
    try {
      const query = playerId ? `?playerId=${encodeURIComponent(playerId)}` : "";
      const next = await api(`/api/rooms/${room.code}${query}`);
      setRoom(next);
      setError(next.solution ? "" : err.message);
    } catch (inner) {
      setError(inner.message);
    }
  }

  async function sendQuestion(event) {
    event.preventDefault();
    if (!draft.trim() || pending) return;
    setPending(true);
    setError("");
    try {
      const next = await api(`/api/rooms/${room.code}/questions`, {
        method: "POST",
        body: JSON.stringify({ playerId, question: draft }),
      });
      setRoom(next);
      setDraft("");
    } catch (err) {
      await quietIfOpen(err);
    } finally {
      setPending(false);
    }
  }

  async function sendGuess(event) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const next = await api(`/api/rooms/${room.code}/guess`, {
        method: "POST",
        body: JSON.stringify({ playerId, guess }),
      });
      setRoom(next);
      setGuess("");
      setGuessOpen(false);
    } catch (err) {
      await quietIfOpen(err);
    } finally {
      setPending(false);
    }
  }

  async function hint() {
    setPending(true);
    setError("");
    try {
      setRoom(await api(`/api/rooms/${room.code}/hint`, {
        method: "POST",
        body: JSON.stringify({ playerId }),
      }));
    } catch (err) {
      await quietIfOpen(err);
    } finally {
      setPending(false);
    }
  }

  async function giveUp() {
    setPending(true);
    setError("");
    try {
      setRoom(await api(`/api/rooms/${room.code}/reveal`, {
        method: "POST",
        body: JSON.stringify({ playerId }),
      }));
      setGiveUpOpen(false);
    } catch (err) {
      await quietIfOpen(err);
    } finally {
      setPending(false);
    }
  }

  async function joinHere(event) {
    event.preventDefault();
    if (!name.trim()) return;
    setPending(true);
    setError("");
    try {
      const data = await api(`/api/rooms/${room.code}/join`, {
        method: "POST",
        body: JSON.stringify({ name: name.trim() }),
      });
      onJoined(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  }

  const hintsLeft = room.puzzle.hintCount - room.puzzle.hintsUsed;
  const link = typeof location !== "undefined" ? `${location.origin}/?room=${room.code}` : "";
  const visible = entriesForTab(room.log, logTab);
  const showError = error && !(error === OPEN_MESSAGE && open);

  return (
    <main className="room">
      <header className="room-head">
        <button type="button" className="back" onClick={onLeave}>
          Library
        </button>
        <h1 className="brand">Parlor</h1>
        <button type="button" className="code-btn" data-testid="room-code" onClick={() => setShareOpen(true)}>
          {room.code}
        </button>
      </header>
      <p className="who">
        {room.players.length ? room.players.join(" · ") : "Waiting for players"}
        {room.solvedBy ? ` · solved by ${room.solvedBy}` : ""}
      </p>
      <div className="scroll" ref={scrollRef} data-testid="log">
        <article className="sheet">
          <div className="meta">
            <span className="pill">{room.puzzle.difficulty}</span>
            <span className={room.puzzle.tone === "Dark" ? "pill dark" : "pill light"}>{room.puzzle.tone}</span>
          </div>
          <h1>{room.puzzle.title}</h1>
          {storyOpen ? <p>{room.puzzle.scenario}</p> : <p>The story is folded. Open it if you need the wording.</p>}
          <button type="button" className="story-toggle" onClick={() => setStoryOpen((value) => !value)}>
            {storyOpen ? "Fold the story" : "Show the story"}
          </button>
        </article>
        <div className="log-tabs" role="tablist" aria-label="Question log">
          {LOG_TABS.map(([id, label]) => {
            const selected = logTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={selected}
                data-testid={`log-tab-${id}`}
                className={selected ? "on" : ""}
                onClick={() => setLogTab(id)}
              >
                {label}
                <span className="tab-count">{tabCount(room.log, id)}</span>
              </button>
            );
          })}
        </div>
        {room.log.length === 0 && logTab === "all" && (
          <div className="empty-log">
            <p>Ask one yes-or-no question. The host will not explain — only answer.</p>
            {room.you && (
              <div className="chips">
                {STARTERS.map((text) => (
                  <button key={text} type="button" onClick={() => setDraft(text)}>
                    {text}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        {logTab !== "all" && visible.length === 0 && (
          <p className="empty-log">Nothing in this pile yet.</p>
        )}
        <div className="log" aria-live="polite">
          {visible.map((entry, index) => (
            <LogEntry key={`${entry.at}-${index}`} entry={entry} />
          ))}
        </div>
        {open && (
          <article className="solution" data-testid="solution">
            <p className="solved-line">
              {room.revealHow === "guess" ? `Solved by ${room.solvedBy}` : `${room.revealedBy} opened the story`}
            </p>
            <h2>What happened</h2>
            <p>{room.solution}</p>
          </article>
        )}
        <p className="credit">Inspired by lateralthinkingpuzzle.org. Retold, not copied.</p>
      </div>
      <div className="jumps">
        <button type="button" className="jump" data-testid="jump-top" aria-label="Scroll to top" onClick={() => scrollLog("top")}>
          <span aria-hidden="true">↑</span>
        </button>
        <button type="button" className="jump" data-testid="jump-bottom" aria-label="Scroll to bottom" onClick={() => scrollLog("bottom")}>
          <span aria-hidden="true">↓</span>
        </button>
      </div>
      <div className="dock">
        {showError && (
          <div className="alert" role="alert">
            <p>{error}</p>
          </div>
        )}
        {room.you && !open && (
          <div className="tools">
            <button type="button" className="tool" data-testid="hint" disabled={pending || hintsLeft <= 0} onClick={hint}>
              Hint{hintsLeft > 0 ? ` · ${hintsLeft}` : ""}
            </button>
            <button type="button" className="tool" data-testid="guess" disabled={pending} onClick={() => setGuessOpen(true)}>
              I think I know
            </button>
            <button type="button" className="tool" data-testid="give-up" disabled={pending} onClick={() => setGiveUpOpen(true)}>
              Give up
            </button>
          </div>
        )}
        {room.you && !open && (
          <form className="composer" onSubmit={sendQuestion}>
            <input
              data-testid="ask-input"
              placeholder="Ask a yes-or-no question"
              maxLength={240}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
            <button className="ask" data-testid="ask" type="submit" disabled={pending || !draft.trim()}>
              {pending ? "…" : "Ask"}
            </button>
          </form>
        )}
        {!room.you && (
          <form className="composer" onSubmit={joinHere}>
            <input
              data-testid="room-name"
              placeholder="Your name"
              maxLength={20}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <button className="ask" data-testid="join-table" type="submit" disabled={pending || !name.trim()}>
              Join
            </button>
          </form>
        )}
        {open && <p className="who">The story is open. Pass the phone, or start another from the library.</p>}
      </div>
      {shareOpen && (
        <Modal title="Bring a friend" onClose={() => setShareOpen(false)}>
          <p>Same story, same questions, same ending. No account — just a name.</p>
          <p className="code-xl" data-testid="share-code">{room.code}</p>
          <div className="row-buttons">
            <button type="button" className="btn" onClick={() => copy(room.code, "Code copied")}>
              Copy code
            </button>
            <button type="button" className="btn secondary" onClick={() => copy(link, "Link copied")}>
              Copy link
            </button>
          </div>
          {copied && <p>{copied}</p>}
        </Modal>
      )}
      {guessOpen && (
        <Modal title="Tell the whole story" onClose={() => setGuessOpen(false)}>
          <form onSubmit={sendGuess}>
            <textarea
              data-testid="guess-text"
              value={guess}
              maxLength={240}
              placeholder="What actually happened?"
              onChange={(event) => setGuess(event.target.value)}
            />
            <div className="row-buttons" style={{ marginTop: 10 }}>
              <button className="btn" type="submit" disabled={pending || !guess.trim()}>
                Submit guess
              </button>
              <button className="btn secondary" type="button" onClick={() => setGuessOpen(false)}>
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}
      {giveUpOpen && (
        <Modal title="Give up?" onClose={() => setGiveUpOpen(false)}>
          <p>This opens the solution for everyone at the table.</p>
          <div className="row-buttons">
            <button type="button" className="btn danger" data-testid="confirm-give-up" onClick={giveUp}>
              Reveal the story
            </button>
            <button type="button" className="btn secondary" onClick={() => setGiveUpOpen(false)}>
              Keep going
            </button>
          </div>
        </Modal>
      )}
    </main>
  );
}

function LogEntry({ entry }) {
  if (entry.type === "system") {
    return <p className="system">{entry.text}</p>;
  }
  if (entry.type === "hint") {
    return (
      <article className="entry hint">
        <p className="name">Host · hint {entry.level}</p>
        <p className="q">{entry.text}</p>
      </article>
    );
  }
  if (entry.type === "guess") {
    return (
      <article className={entry.correct ? "entry guess correct" : "entry guess"}>
        <p className="name">{entry.name} guessed</p>
        <p className="q">“{entry.text}”</p>
        <p className="note">{entry.feedback}</p>
      </article>
    );
  }
  const stamped = stampClass(entry.answer);
  return (
    <article className="entry">
      <p className="name">{entry.name} asked</p>
      <p className="q">{entry.text}</p>
      {stamped ? <span className={`stamp ${stamped}`}>{entry.answer}</span> : <p className="note">{entry.answer}</p>}
    </article>
  );
}
