// Mock of AssistWindow.Draw(): the same controls in the same order, with ImGui's layout
// (labels to the right of a widget, TextDisabled unwrapped, the status line as plain TextWrapped).
// Every scene and the walkthrough render the window through this one function.
(function () {
  const TARGETS = ["Shortest prompt", "Nearest enemy", "Threat"];
  const THREAT_HELP =
    "Needles Cactuar, enemies at the barrier, casting adds, Cactuars, adds, then the boss; lowest first.";
  const HELP_AUTO =
    "The plugin types the word, waits the delay above and sends it; the next prompt is filled once the field is empty again.";
  const HELP_MANUAL =
    "The plugin types the word and stops. Press Enter yourself to submit it, and the next prompt is filled once the field is empty again.";

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function checkbox(id, on, label, press) {
    return `<div class="im-row im-check${press ? " im-press" : ""}" id="${id}"><span class="im-box">${on ? "&#10003;" : ""}</span><span>${esc(label)}</span></div>`;
  }

  function dragRange(id, min, max, label, press) {
    return `<div class="im-row${press ? " im-press" : ""}" id="${id}"><span class="im-range"><span class="im-frame" id="${id}-min">${min}</span><span class="im-frame" id="${id}-max">${max}</span></span><span>${esc(label)}</span></div>`;
  }

  // state: enabled, delayMin, delayMax, autoSubmit, submitMin, submitMax, target (0-2), status,
  // wins (number|null), syncStatus, words ([word, count] pairs), wordsOpen, comboOpen, press, id
  function html(state) {
    const s = Object.assign(
      {
        enabled: true, delayMin: 150, delayMax: 300, autoSubmit: false, submitMin: 300, submitMax: 500,
        target: 0, status: "Ready.", wins: null,
        syncStatus: "Not read yet - press Sync, or open Masterstroke IV in Achievements.",
        words: [], wordsOpen: false, comboOpen: false, press: "", id: "aw",
      },
      state
    );
    const p = s.id;
    const out = [];
    out.push(`<div class="im-title"><span class="im-collapse">&#9660;</span><span class="im-title-text">Keybound Assist</span><span class="im-close">&#10005;</span></div>`);
    out.push(`<div class="im-body">`);
    out.push(checkbox(`${p}-enabled`, s.enabled, "Fill prompts for me", s.press === "enabled"));
    out.push(dragRange(`${p}-delay`, s.delayMin, s.delayMax, "Delay per character (ms)", s.press === "delay"));
    out.push(`<div class="im-disabled">Each character draws a new delay in this range. Equal ends = fixed.</div>`);
    out.push(checkbox(`${p}-auto`, s.autoSubmit, "Send the word automatically", s.press === "auto"));
    if (s.autoSubmit) {
      out.push(dragRange(`${p}-submit`, s.submitMin, s.submitMax, "Delay before sending (ms)", s.press === "submit"));
      out.push(`<div class="im-disabled">Waited after the last letter, drawn fresh per word. Default 300-500.</div>`);
    }
    const popup = s.comboOpen
      ? `<span class="im-popup">${TARGETS.map((t, i) => `<span class="im-item${i === s.target ? " im-sel" : ""}" id="${p}-item${i}">${t}</span>`).join("")}</span>`
      : "";
    out.push(`<div class="im-row${s.press === "target" ? " im-press" : ""}" id="${p}-target"><span class="im-combo"><span class="im-combo-text">${TARGETS[s.target]}</span><span class="im-combo-arrow">&#9660;</span>${popup}</span><span>Target</span></div>`);
    if (s.target === 2) out.push(`<div class="im-disabled">${THREAT_HELP}</div>`);
    out.push(`<div class="im-sep"></div>`);
    out.push(`<div class="im-wrap">${s.autoSubmit ? HELP_AUTO : HELP_MANUAL}</div>`);
    out.push(`<div class="im-sep"></div>`);
    out.push(`<div class="im-wrap" id="${p}-status">${esc(s.status)}</div>`);
    out.push(`<div class="im-sep"></div>`);
    out.push(`<div class="im-row"><span>${s.wins == null ? "Wins: not read yet" : "Wins: " + s.wins}</span><span class="im-button">Sync from achievements</span></div>`);
    out.push(`<div class="im-disabled">${esc(s.syncStatus)}</div>`);
    out.push(`<div class="im-header${s.wordsOpen ? " open" : ""}">Words seen (${s.words.length})</div>`);
    if (s.wordsOpen) {
      // OrderByDescending(count).ThenBy(word), each line $"{seen,5}  {word}".
      const sorted = s.words.slice().sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
      out.push(`<div class="im-child">${sorted.map(([w, n]) => esc(String(n).padStart(5) + "  " + w)).join("\n")}</div>`);
    }
    out.push(`</div>`);
    return out.join("");
  }

  window.AssistWindow = {
    html,
    render(el, state) {
      el.innerHTML = html(state);
    },
    renderAll() {
      for (const el of document.querySelectorAll("[data-assist]")) {
        el.innerHTML = html(JSON.parse(el.getAttribute("data-assist")));
      }
    },
  };
})();
