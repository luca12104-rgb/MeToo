/* ==========================================================================
   #MeToo e visibilità femminista in rete — Interactive Seminar Logic
   ========================================================================== */

(function () {
  'use strict';

  // Safe localStorage helper (works seamlessly even under strict file:// policies)
  const storage = {
    get(key, fallback) {
      try {
        const val = window.localStorage.getItem(key);
        return val !== null ? val : fallback;
      } catch (_) {
        return fallback;
      }
    },
    set(key, val) {
      try {
        window.localStorage.setItem(key, val);
      } catch (_) {
        // Ignore storage quota / privacy mode errors
      }
    },
    remove(key) {
      try {
        window.localStorage.removeItem(key);
      } catch (_) {}
    }
  };

  /* ------------------------------------------------------------------------
     1. Reading Progress Bar & Active Section Highlight
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById('scrollProgress');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const trackedSections = ['genealogia', 'sezione-01', 'sezione-02', 'sezione-03', 'valutazione-critica', 'discussione-finale']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  function updateScrollProgress() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    if (progressBar) {
      progressBar.style.width = pct.toFixed(1) + '%';
    }

    let currentId = trackedSections[0] ? trackedSections[0].id : '';
    const offset = window.innerHeight * 0.3;
    for (const sec of trackedSections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= offset) {
        currentId = sec.id;
      }
    }
    navLinks.forEach((link) => {
      const target = link.getAttribute('href').replace('#', '');
      link.classList.toggle('active', target === currentId);
    });
  }

  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  /* ------------------------------------------------------------------------
     2. Projector Font Scaling
     ------------------------------------------------------------------------ */
  const projectorBtn = document.getElementById('projectorBtn');
  if (projectorBtn) {
    projectorBtn.addEventListener('click', () => {
      const enabled = document.body.classList.toggle('projector-mode');
      projectorBtn.textContent = enabled ? 'Aa-' : 'Aa+';
    });
  }

  /* ------------------------------------------------------------------------
     3. Genealogy Timeline Filter & Expandable Milestones
     ------------------------------------------------------------------------ */
  const timelineTabs = document.querySelectorAll('.timeline-tab[data-era]');
  const genealogyItems = document.querySelectorAll('.genealogy-item');

  timelineTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const era = tab.dataset.era;
      timelineTabs.forEach((t) => t.classList.toggle('active', t === tab));
      genealogyItems.forEach((item) => {
        const match = era === 'all' || item.dataset.era === era;
        item.style.display = match ? 'block' : 'none';
      });
    });
  });

  genealogyItems.forEach((item) => {
    item.addEventListener('click', () => {
      item.classList.toggle('active');
    });
  });

  /* ------------------------------------------------------------------------
     4. Animated 109.451 Tweet Counter + Multi-Peak Chart
     ------------------------------------------------------------------------ */
  const tweetCounter = document.getElementById('tweetCounter');
  if (tweetCounter && 'IntersectionObserver' in window) {
    let animated = false;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !animated) {
            animated = true;
            const target = 109451;
            const duration = 1300;
            const start = performance.now();

            function step(now) {
              const progress = Math.min(1, (now - start) / duration);
              const eased = 1 - Math.pow(1 - progress, 3);
              const current = Math.round(eased * target);
              tweetCounter.textContent = current.toLocaleString('it-IT');
              if (progress < 1) {
                requestAnimationFrame(step);
              }
            }
            requestAnimationFrame(step);
          }
        });
      },
      { threshold: 0.35 }
    );
    obs.observe(tweetCounter);
  }

  const peakData = [
    {
      title: "Picco 1 — 15-16 Ottobre 2017: L'innesco virale (109.451 tweet in 24h)",
      desc: "Il tweet di Alyssa Milano post-Weinstein produce 109.451 tweet con #MeToo nelle prime 24 ore (Main, 2017) e oltre 12 milioni di interazioni su Facebook. Da questa finestra iniziale Clark-Parsons estrae i 737 meta-tweet riflessivi (Sottocampione 1)."
    },
    {
      title: "Picco 2 — Novembre 2017: Allargamento oltre Hollywood e istituzioni",
      desc: "Nuove denunce investono redazioni giornalistiche, università e politica. Il discorso in rete inizia a interrogarsi sulle asimmetrie di classe e su chi può permettersi il rischio lavorativo di denunciare."
    },
    {
      title: "Picco 3 — Dicembre 2017: 'The Silence Breakers' (TIME) e contro-framing",
      desc: "La copertina del TIME riaccende la conversazione globale. Parallelamente, le attiviste intensificano la difesa del lavoro originario di Tarana Burke (2006) contro l'oscuramento delle donne di colore."
    },
    {
      title: "Picco 4 — Gennaio 2018: Golden Globes, Time's Up e tensione sull'economia dei like",
      desc: "Gli abiti neri sul red carpet amplificano enormemente la visibilità mediale ma scatenano anche la riflessione critica delle attiviste sul rischio di gesti simbolici d'élite e mercificazione della protesta."
    }
  ];

  const peakPills = document.querySelectorAll('.peak-pill');
  const peakNodes = document.querySelectorAll('.peak-node');
  const peakTitle = document.getElementById('peakTitle');
  const peakDesc = document.getElementById('peakDesc');

  function selectPeak(idx) {
    const info = peakData[idx];
    if (!info) return;
    peakPills.forEach((p) => p.classList.toggle('active', Number(p.dataset.peak) === idx));
    peakNodes.forEach((node) => {
      const isAct = Number(node.dataset.peak) === idx;
      const circles = node.querySelectorAll('circle');
      if (circles[0]) {
        circles[0].setAttribute('fill', isAct ? '#c84332' : '#581f45');
        circles[0].setAttribute('r', isAct ? '14' : '10');
      }
      if (circles[1]) {
        circles[1].setAttribute('fill', isAct ? '#c84332' : '#581f45');
      }
    });
    if (peakTitle) peakTitle.textContent = info.title;
    if (peakDesc) peakDesc.textContent = info.desc;
  }

  peakPills.forEach((pill) => {
    pill.addEventListener('click', () => selectPeak(Number(pill.dataset.peak)));
  });
  peakNodes.forEach((node) => {
    node.addEventListener('click', () => selectPeak(Number(node.dataset.peak)));
  });

  /* ------------------------------------------------------------------------
     5. Jakobson Communicative Functions Interactive Dissector
     ------------------------------------------------------------------------ */
  const jCards = document.querySelectorAll('.jakobson-card');
  const jTokens = document.querySelectorAll('.j-token');

  function activateJakobson(funcName) {
    jCards.forEach((c) => c.classList.toggle('active', c.dataset.jfunc === funcName));
    jTokens.forEach((t) => t.classList.toggle('highlighted', t.dataset.jfunc === funcName));
  }

  jCards.forEach((card) => {
    card.addEventListener('click', () => activateJakobson(card.dataset.jfunc));
  });
  jTokens.forEach((token) => {
    token.addEventListener('click', () => activateJakobson(token.dataset.jfunc));
  });

  /* ------------------------------------------------------------------------
     6. Literature Debate Switcher (Optimists vs Pessimists vs Butler)
     ------------------------------------------------------------------------ */
  const poleBtns = document.querySelectorAll('.pole-btn');
  const panelOptimist = document.getElementById('panelOptimist');
  const panelPessimist = document.getElementById('panelPessimist');
  const panelButler = document.getElementById('panelButler');

  poleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.pole;
      poleBtns.forEach((b) => b.classList.toggle('active', b === btn));

      panelOptimist.classList.remove('dimmed', 'highlighted');
      panelPessimist.classList.remove('dimmed', 'highlighted');
      panelButler.classList.remove('highlighted');

      if (mode === 'optimist') {
        panelOptimist.classList.add('highlighted');
        panelPessimist.classList.add('dimmed');
      } else if (mode === 'pessimist') {
        panelPessimist.classList.add('highlighted');
        panelOptimist.classList.add('dimmed');
      } else if (mode === 'both') {
        panelButler.classList.add('highlighted');
      }
    });
  });

  /* ------------------------------------------------------------------------
     7. Politica vs Economia della Visibilità Tension Slider
     ------------------------------------------------------------------------ */
  const visSlider = document.getElementById('visibilitySlider');
  const visReadout = document.getElementById('visibilityReadout');
  const politicaCells = document.querySelectorAll('.col-politica');
  const economiaCells = document.querySelectorAll('.col-economia');

  if (visSlider) {
    visSlider.addEventListener('input', () => {
      const val = Number(visSlider.value);
      politicaCells.forEach((cell) => cell.classList.toggle('emphasized', val < 38));
      economiaCells.forEach((cell) => cell.classList.toggle('emphasized', val > 62));

      if (val < 38) {
        visReadout.textContent = 'Focus Politica della visibilità: coalizioni, rottura del silenzio e conflitto trasformativo (Young, Butler)';
        visReadout.style.color = 'var(--burgundy-700)';
      } else if (val > 62) {
        visReadout.textContent = 'Focus Economia della visibilità: metriche algoritmiche, mercificazione ed effetto red carpet (Banet-Weiser)';
        visReadout.style.color = 'var(--terracotta-600)';
      } else {
        visReadout.textContent = 'Equilibrio instabile: negoziazione costante delle attiviste tra valori politici e logiche di piattaforma (both/and)';
        visReadout.style.color = 'var(--ink-700)';
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Annenberg Twitter Project Sampling Funnel Inspector
     ------------------------------------------------------------------------ */
  const funnelInfo = {
    macro: {
      title: 'Campione macro (27.419 tweet unici • 15 ott 2017 – 15 gen 2018)',
      desc: "Raccolto tramite l'1% della Twitter Streaming API nell'arco di tre mesi per catturare i picchi multipli della mobilitazione, filtrando i soli tweet originali in lingua inglese contenenti #MeToo."
    },
    sub2: {
      title: 'Sottocampione 2 (~2.400 tweet mirati • Parole chiave critiche)',
      desc: "Estratto dal campione macro cercando parole chiave legate alle fratture del movimento (celebrità, donne di colore, Tarana Burke, esclusione) per studiare i limiti di #MeToo e il contro-framing intersezionale."
    },
    sub1: {
      title: 'Sottocampione 1 (737 meta-tweet riflessivi • Prime 24 ore)',
      desc: "Tweet pubblicati il 15-16 ottobre 2017 in cui i partecipanti riflettono esplicitamente sul significato e sul funzionamento stesso dell'hashtag #MeToo mentre l'evento virale è in corso."
    }
  };

  const funnelTiers = document.querySelectorAll('.funnel-tier');
  const funnelTitle = document.getElementById('funnelTitle');
  const funnelDesc = document.getElementById('funnelDesc');

  funnelTiers.forEach((tier) => {
    tier.addEventListener('click', () => {
      const key = tier.dataset.tier;
      funnelTiers.forEach((t) => t.classList.toggle('active', t === tier));
      if (funnelInfo[key]) {
        funnelTitle.textContent = funnelInfo[key].title;
        funnelDesc.textContent = funnelInfo[key].desc;
      }
    });
  });

  /* ------------------------------------------------------------------------
     9. Noelle-Neumann Spiral of Silence Canvas Network Simulator
     ------------------------------------------------------------------------ */
  const spiralCanvas = document.getElementById('spiralCanvas');
  const spiralBtns = document.querySelectorAll('.spiral-step-btn');
  const spiralStageBadge = document.getElementById('spiralStageBadge');
  const spiralStageTitle = document.getElementById('spiralStageTitle');
  const spiralStageText = document.getElementById('spiralStageText');
  const meterVisVal = document.getElementById('meterVisVal');
  const meterVisBar = document.getElementById('meterVisBar');
  const meterFearVal = document.getElementById('meterFearVal');
  const meterFearBar = document.getElementById('meterFearBar');

  const spiralStages = [
    {
      badge: 'Fase 01 • Prima della viralità',
      title: 'Isolamento atomizzato e timore dello stigma',
      text: "La paura dell'isolamento e della colpevolizzazione (victim-blaming) blocca la presa di parola: ogni sopravvissuta percepisce il proprio vissuto come isolato.",
      vis: 14,
      fear: 84
    },
    {
      badge: 'Fase 02 • Massa critica del "Too"',
      title: 'Inversione virale del clima d’opinione',
      text: "La vicinanza esperienziale (Lippmann) tra amici e colleghi rende visibile la portata sistemica degli abusi: il ruggito collettivo abbatte la vergogna e ribalta la spirale.",
      vis: 88,
      fear: 24
    },
    {
      badge: 'Fase 03 • Backlash e vulnerabilità di piattaforma',
      title: 'Molestie in rete e ritorno dell’autocensura',
      text: "Aggressori coordinati, trolling misogino e l'inerzia moderativa di Twitter colpiscono chi si espone (soprattutto minoranze prive di scudi simbolici), riattivando la spirale del silenzio.",
      vis: 52,
      fear: 71
    }
  ];

  let currentSpiralStage = 0;

  if (spiralCanvas) {
    const ctx = spiralCanvas.getContext('2d');
    const W = spiralCanvas.width;
    const H = spiralCanvas.height;

    const nodes = Array.from({ length: 24 }, (_, i) => {
      const angle = (i / 24) * Math.PI * 2;
      const radius = (i % 3 === 0 ? 42 : i % 2 === 0 ? 78 : 102);
      return {
        x: W / 2 + Math.cos(angle) * radius * 1.35,
        y: H / 2 + Math.sin(angle) * radius * 0.85,
        baseX: W / 2 + Math.cos(angle) * radius * 1.35,
        baseY: H / 2 + Math.sin(angle) * radius * 0.85,
        phase: i * 0.6,
        role: i >= 19 ? 'hostile' : i < 3 ? 'early' : 'survivor'
      };
    });

    function drawSpiralNetwork(time) {
      ctx.clearRect(0, 0, W, H);
      const t = time * 0.0015;

      nodes.forEach((n) => {
        n.x = n.baseX + Math.sin(t + n.phase) * 3.5;
        n.y = n.baseY + Math.cos(t * 0.9 + n.phase) * 3.5;
      });

      // Draw edges depending on stage
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (currentSpiralStage === 1 && a.role !== 'hostile' && b.role !== 'hostile' && dist < 105) {
            ctx.strokeStyle = 'rgba(235, 107, 88, 0.34)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          } else if (currentSpiralStage === 2) {
            if ((a.role === 'hostile' || b.role === 'hostile') && dist < 115) {
              ctx.strokeStyle = 'rgba(245, 176, 65, 0.42)';
              ctx.setLineDash([4, 4]);
              ctx.lineWidth = 1.3;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
              ctx.setLineDash([]);
            } else if (i < 10 && j < 10 && dist < 95) {
              ctx.strokeStyle = 'rgba(235, 107, 88, 0.28)';
              ctx.lineWidth = 1.2;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
      }

      // Draw nodes
      nodes.forEach((n, idx) => {
        let color = '#7a6f78';
        let r = 5.5;
        let glow = false;

        if (currentSpiralStage === 0) {
          if (n.role === 'early') {
            color = '#eb6b58';
            r = 6.5;
          }
        } else if (currentSpiralStage === 1) {
          color = '#eb6b58';
          r = idx % 4 === 0 ? 7.5 : 6;
          glow = true;
        } else if (currentSpiralStage === 2) {
          if (n.role === 'hostile') {
            color = '#f5b041';
            r = 7;
          } else if (idx < 10) {
            color = '#eb6b58';
            r = 6.2;
            glow = true;
          } else {
            color = '#6e636b';
            r = 5;
          }
        }

        if (glow) {
          ctx.beginPath();
          ctx.arc(n.x, n.y, r + 4.5, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(235, 107, 88, 0.2)';
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      });

      if (spiralVisible) {
        requestAnimationFrame(drawSpiralNetwork);
      }
    }

    let spiralVisible = false;
    if ('IntersectionObserver' in window) {
      const canvasObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !spiralVisible) {
            spiralVisible = true;
            requestAnimationFrame(drawSpiralNetwork);
          } else if (!entry.isIntersecting) {
            spiralVisible = false;
          }
        });
      });
      canvasObs.observe(spiralCanvas);
    } else {
      spiralVisible = true;
      requestAnimationFrame(drawSpiralNetwork);
    }
  }

  spiralBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.stage);
      currentSpiralStage = idx;
      spiralBtns.forEach((b) => b.classList.toggle('active', b === btn));

      const st = spiralStages[idx];
      if (st) {
        spiralStageBadge.textContent = st.badge;
        spiralStageTitle.textContent = st.title;
        spiralStageText.textContent = st.text;
        meterVisVal.textContent = st.vis + '%';
        meterVisBar.style.width = st.vis + '%';
        meterFearVal.textContent = st.fear + '%';
        meterFearBar.style.width = st.fear + '%';
        meterFearBar.style.backgroundColor = idx === 2 ? '#f5b041' : '#938790';
      }
    });
  });

  /* ------------------------------------------------------------------------
     10. Maintenance Practices <-> Counter-Framing Table Sync
     ------------------------------------------------------------------------ */
  const maintCards = document.querySelectorAll('.maintenance-card');
  const maintRows = document.querySelectorAll('[data-maint-row]');

  function selectMaintenance(idx) {
    maintCards.forEach((c) => c.classList.toggle('active', Number(c.dataset.maint) === idx));
    maintRows.forEach((r) => r.classList.toggle('row-highlighted', Number(r.dataset.maintRow) === idx));
  }

  maintCards.forEach((card) => {
    card.addEventListener('click', () => selectMaintenance(Number(card.dataset.maint)));
  });
  maintRows.forEach((row) => {
    row.style.cursor = 'pointer';
    row.addEventListener('click', () => selectMaintenance(Number(row.dataset.maintRow)));
  });

  /* ------------------------------------------------------------------------
     11. Urbinati Diarchy Bridge Toggle
     ------------------------------------------------------------------------ */
  const bridgeToggleBtn = document.getElementById('bridgeToggleBtn');
  const diarchiaBridgeStatus = document.getElementById('diarchiaBridgeStatus');
  const diarchiaWillBox = document.getElementById('diarchiaWillBox');
  let bridgeConnected = false;

  if (bridgeToggleBtn) {
    bridgeToggleBtn.addEventListener('click', () => {
      bridgeConnected = !bridgeConnected;
      bridgeToggleBtn.classList.toggle('active', bridgeConnected);
      if (bridgeConnected) {
        bridgeToggleBtn.textContent = 'Ripristina diagnosi critica (bolla social)';
        diarchiaBridgeStatus.innerHTML = '&#10142; Ponte Attivista<br /><span style="font-weight:500; font-size:0.75rem;">"E adesso?" &rarr; Azione offline</span>';
        diarchiaBridgeStatus.style.background = 'var(--emerald-100)';
        diarchiaBridgeStatus.style.color = 'var(--emerald-600)';
        diarchiaWillBox.style.borderStyle = 'solid';
        diarchiaWillBox.style.borderColor = 'var(--emerald-600)';
      } else {
        bridgeToggleBtn.textContent = 'Simula costruzione di ponti fuori dalla bolla';
        diarchiaBridgeStatus.innerHTML = '&#9888; Frattura Algoritmica<br /><span style="font-weight:500; font-size:0.75rem;">Diarchia incompiuta</span>';
        diarchiaBridgeStatus.style.background = 'var(--terracotta-100)';
        diarchiaBridgeStatus.style.color = 'var(--terracotta-600)';
        diarchiaWillBox.style.borderStyle = 'dashed';
        diarchiaWillBox.style.borderColor = 'var(--terracotta-600)';
      }
    });
  }

  /* ------------------------------------------------------------------------
     12. Final Classroom Discussion Lab (Stances, Hints, Notes & Markdown Export)
     ------------------------------------------------------------------------ */
  const stanceSliders = document.querySelectorAll('.stance-slider');
  const noteInputs = document.querySelectorAll('.seminar-notes-input');
  const hintBtns = document.querySelectorAll('.hint-toggle-btn');

  function updateStanceLabel(id, val) {
    const label = document.getElementById('stanceLabel' + id);
    if (!label) return;
    const leftPct = 100 - val;
    const rightPct = val;
    label.textContent = `Posizione aula: ${leftPct}% SX / ${rightPct}% DX`;
  }

  stanceSliders.forEach((slider) => {
    const id = slider.dataset.stance;
    const saved = storage.get('metoo_stance_' + id, '50');
    slider.value = saved;
    updateStanceLabel(id, Number(saved));

    slider.addEventListener('input', () => {
      updateStanceLabel(id, Number(slider.value));
      storage.set('metoo_stance_' + id, slider.value);
    });
  });

  noteInputs.forEach((textarea) => {
    const id = textarea.dataset.note;
    textarea.value = storage.get('metoo_note_' + id, '');
    textarea.addEventListener('input', () => {
      storage.set('metoo_note_' + id, textarea.value);
    });
  });

  hintBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.hint;
      const box = document.getElementById('hintBox' + id);
      if (!box) return;
      const isOpen = box.classList.toggle('open');
      btn.textContent = isOpen ? 'Nascondi riferimenti teorici' : 'Mostra riferimenti teorici';
    });
  });

  const exportNotesBtn = document.getElementById('exportNotesBtn');
  if (exportNotesBtn) {
    exportNotesBtn.addEventListener('click', () => {
      const questions = [
        '1. #MeToo ha costruito una politica della visibilità o è rimasto nell\'economia dei like?',
        '2. Come ridurre il peso dei capitali simbolici e delle celebrità nei movimenti digitali?',
        '3. Quali ponti servono per portare l\'opinione fuori dalla bolla verso riforme concrete?'
      ];

      const lines = [
        '# Sintesi Discussione Seminario — #MeToo e visibilità femminista in rete',
        'Riferimento: Rosemary Clark-Parsons (2019), Sociologia dei Media',
        ''
      ];

      questions.forEach((q, idx) => {
        const n = idx + 1;
        const slider = document.querySelector(`.stance-slider[data-stance="${n}"]`);
        const note = document.querySelector(`.seminar-notes-input[data-note="${n}"]`);
        const val = slider ? Number(slider.value) : 50;
        lines.push(`## ${q}`);
        lines.push(`- Bilanciamento aula: ${100 - val}% polo sinistro / ${val}% polo destro`);
        lines.push(`- Appunti emersi: ${(note && note.value.trim()) ? note.value.trim() : '(Nessun appunto inserito)'}`);
        lines.push('');
      });

      const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'seminario-metoo-appunti.md';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });
  }

  const resetDebateBtn = document.getElementById('resetDebateBtn');
  if (resetDebateBtn) {
    resetDebateBtn.addEventListener('click', () => {
      stanceSliders.forEach((slider) => {
        const id = slider.dataset.stance;
        slider.value = '50';
        updateStanceLabel(id, 50);
        storage.remove('metoo_stance_' + id);
      });
      noteInputs.forEach((textarea) => {
        const id = textarea.dataset.note;
        textarea.value = '';
        storage.remove('metoo_note_' + id);
      });
    });
  }

  /* ------------------------------------------------------------------------
     13. Searchable Scholars & Theoretical Lenses Drawer
     ------------------------------------------------------------------------ */
  const scholars = [
    { name: 'Rosemary Clark-Parsons (2019)', role: 'Autrice del caso di studio: analizza #MeToo come pratica riflessiva (both/and) su 27.419 tweet.', target: '#sezione-02', label: 'Metodi & Risultati' },
    { name: 'Tarana Burke (2006)', role: 'Fonda il movimento originario "me too" per giovani donne di colore basato sull’empatia condivisa.', target: '#genealogia', label: 'Genealogia' },
    { name: 'Roman Jakobson', role: 'Funzioni del linguaggio applicate a #MeToo: espressiva, conativa (#ididnt), poetica e referenziale.', target: '#genealogia', label: 'Anatomia #MeToo' },
    { name: 'Judith Butler (1990)', role: 'Svolta anti-essenzialista (both/and oltre il binarismo) e parola performativa che destabilizza i discorsi egemoni.', target: '#sezione-01', label: 'Sezione 01' },
    { name: 'Iris Marion Young (1997)', role: 'Attivismo discorsivo e politica della visibilità contro norme che giustificano gli abusi.', target: '#sezione-01', label: 'Sezione 01' },
    { name: 'Jürgen Habermas (critica a)', role: 'Superamento della sfera pubblica neutrale: le identità ferite non restano sospese ma entrano in scena.', target: '#sezione-01', label: 'Sezione 01' },
    { name: 'Sarah Banet-Weiser (2018)', role: 'Teorizza l’economia della visibilità: rischio di mercificazione algoritmica del femminismo popolare.', target: '#sezione-01', label: 'Politica vs Economia' },
    { name: 'Nancy Fraser (1995)', role: 'Critica del riconoscimento disgiunto dalla redistribuzione e rischi di recupero neoliberale.', target: '#sezione-01', label: 'Politica vs Economia' },
    { name: 'Carol Hanisch (1969)', role: '"Il personale è politico": radice teorica della politica della visibilità femminista.', target: '#sezione-01', label: 'Politica vs Economia' },
    { name: 'Benkler, Castells (2015), Shirky', role: 'Polo tecno-ottimista: le reti digitali abbassano i costi di coordinamento e aprono nuove sfere pubbliche.', target: '#sezione-01', label: 'Due Poli' },
    { name: 'Gladwell (2010), Morozov', role: 'Polo tecno-pessimista: critica allo slacktivism a basso rischio e alla sorveglianza digitale.', target: '#sezione-01', label: 'Due Poli' },
    { name: 'Charles Tilly & Sidney Tarrow', role: 'Contentious performances: il conflitto vitale politicizza il vissuto personale.', target: '#sezione-01', label: 'Sezione 01' },
    { name: 'Affaire Dreyfus (1894) & Thrift (2014)', role: 'L’opinione pubblica come tribunale permanente, democrazia sanzionatoria e feminist meme event.', target: '#sezione-01', label: 'Opinione Pubblica' },
    { name: 'Paul Lazarsfeld & AoIR (2012)', role: 'Dalla misura statistica tramite sondaggi ai campioni API semi-casuali, con tutela etica tramite pseudonimi e parafrasi.', target: '#sezione-02', label: 'Sezione 02' },
    { name: 'Walter Lippmann', role: 'Vicinanza esperienziale: amici e colleghi danno un volto concreto a statistiche astratte.', target: '#sezione-03', label: 'Risultati I' },
    { name: 'Carole Pateman', role: 'Funzione educativa della partecipazione: gli alleati uomini ripensano misoginia e comportamenti quotidiani.', target: '#sezione-03', label: 'Risultati I' },
    { name: 'Elisabeth Noelle-Neumann', role: 'Spirale del silenzio: spezzata dall’onda virale del "Too", ma riattivata da molestie online e inerzia di Twitter.', target: '#sezione-03', label: 'Spirale del Silenzio' },
    { name: 'Pierre Bourdieu', role: 'Capitale simbolico ed economico determinano chi ottiene ascolto e la costruzione mediale della "vittima ideale".', target: '#sezione-03', label: 'Risultati II' },
    { name: 'Nadia Urbinati', role: 'Democrazia come diarchia tra opinione e volontà: senza ponti fuori dalla bolla social la diarchia resta incompiuta.', target: '#valutazione-critica', label: 'Valutazione Critica' }
  ];

  const glossaryOpenBtn = document.getElementById('glossaryOpenBtn');
  const glossaryCloseBtn = document.getElementById('glossaryCloseBtn');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const glossaryDrawer = document.getElementById('glossaryDrawer');
  const scholarSearchInput = document.getElementById('scholarSearchInput');
  const scholarListContainer = document.getElementById('scholarListContainer');

  function renderScholars(query) {
    if (!scholarListContainer) return;
    const q = (query || '').trim().toLowerCase();
    const filtered = scholars.filter(
      (s) => s.name.toLowerCase().includes(q) || s.role.toLowerCase().includes(q)
    );

    if (filtered.length === 0) {
      scholarListContainer.innerHTML = '<p style="color:var(--ink-500); font-size:0.9rem;">Nessun autore o concetto trovato.</p>';
      return;
    }

    scholarListContainer.innerHTML = filtered
      .map(
        (s) => `
        <div class="scholar-card">
          <div class="scholar-name">
            <span>${s.name}</span>
            <a href="${s.target}" class="scholar-jump" data-close-drawer="1">${s.label} &rarr;</a>
          </div>
          <p style="margin:0; font-size:0.86rem; color:var(--ink-700);">${s.role}</p>
        </div>`
      )
      .join('');

    scholarListContainer.querySelectorAll('[data-close-drawer]').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });
  }

  function openDrawer() {
    glossaryDrawer.classList.add('open');
    drawerBackdrop.classList.add('open');
    if (scholarSearchInput) scholarSearchInput.focus();
  }

  function closeDrawer() {
    glossaryDrawer.classList.remove('open');
    drawerBackdrop.classList.remove('open');
  }

  if (glossaryOpenBtn) glossaryOpenBtn.addEventListener('click', openDrawer);
  if (glossaryCloseBtn) glossaryCloseBtn.addEventListener('click', closeDrawer);
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeDrawer);
  if (scholarSearchInput) {
    scholarSearchInput.addEventListener('input', () => renderScholars(scholarSearchInput.value));
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
  });

  renderScholars('');
})();
