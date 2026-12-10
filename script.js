/* ==========================================================================
   #MeToo e visibilità femminista in rete — Interactive Seminar Logic
   Fact-checked & enriched against Rosemary Clark-Parsons (2019),
   Feminist Media Studies, DOI: 10.1080/14680777.2019.1628797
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
      } catch (_) {}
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
     4. Animated 109.451 Tweet Counter + Multi-Peak Chart (Wang & Zheng, 2014)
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
      title: 'Picco 1 — 15–16 Ottobre 2017: Caso Weinstein, esplosione virale e 737 meta-tweet',
      desc: "L'appello di Alyssa Milano genera 109.451 tweet in 24 ore (Main, 2017) e oltre 12 milioni di post e commenti su Facebook nelle prime 24 ore (Park, 2017), espandendosi presto a 85 Paesi con 1,7 milioni di tweet (Park, 2017). Da questa finestra iniziale Clark-Parsons identifica manualmente i 737 meta-tweet riflessivi (Sottocampione 1)."
    },
    {
      title: 'Picco 2 — Novembre 2017: Nuove accuse/editoriali (es. Matt Lauer / NBC) e critiche intersezionali',
      desc: "Mentre nuove accuse investono i media (come il licenziamento di Matt Lauer alla NBC analizzato da St. Félix Doreen, 2017), le attiviste di colore (@chisuleyman, @Karnythia) denunciano che il movimento è decollato solo quando hanno parlato donne bianche benestanti."
    },
    {
      title: "Picco 3 — Dicembre 2017: Framing mediatico, lavoratrici a basso salario e oscuramento di Tarana Burke",
      desc: "Crescono gli interventi critici sul divario tra celebrità e lavoratrici a basso salario (Lockhart, 2017; Faludi, 2017), le accuse conservatrici di 'witch hunt' (Magness, 2017), la difesa dell'eredità di Tarana Burke (@VenkaylaH, @FwdTogether) e il richiamo di @arrenjj alla diffusione trasversale degli abusi."
    },
    {
      title: 'Picco 4 — 7–11 Gennaio 2018: Red carpet dei Golden Globes (abiti neri) e solidarietà performativa',
      desc: "La protesta degli abiti neri e delle spille ai Golden Globes (North, 2018; Hess, 2018) riaccende la viralità ma scatena la critica delle attiviste contro i gesti simbolici d'élite privi di azioni concrete (@arjunsetti82, @KellyIceSkates, @isaakvall, @DaniCaprielle)."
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
     6. Literature Debate Switcher (Optimists vs Pessimists vs Butler/Couldry)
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
        visReadout.textContent = 'Focus Politica della visibilità: attivismo discorsivo, coalizioni e conflitto trasformativo (S. Young, Butler, Alexander)';
        visReadout.style.color = 'var(--burgundy-700)';
      } else if (val > 62) {
        visReadout.textContent = 'Focus Economia della visibilità: mercificazione, recupero e depoliticizzazione (Banet-Weiser, Fraser)';
        visReadout.style.color = 'var(--terracotta-600)';
      } else {
        visReadout.textContent = 'Equilibrio instabile: negoziazione costante delle attiviste tra valori politici e vincoli sociotecnici (both/and)';
        visReadout.style.color = 'var(--ink-700)';
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Annenberg Twitter Project Sampling Funnel Inspector
     ------------------------------------------------------------------------ */
  const funnelInfo = {
    macro: {
      title: 'Campione macro (27.419 tweet unici • 15 ott 2017 – 15 gen 2018, esclusi duplicati e retweet)',
      desc: "Estratto dall'archivio dell'Annenberg Twitter Project (attivo dal 2012 tramite campionamento semi-casuale gratuito ~1% della Twitter Streaming API, distinto dalla Firehose a pagamento) lungo tre mesi per catturare il modello a picchi multipli (Wang & Zheng, 2014), escludendo sia i duplicati che i retweet."
    },
    sub2: {
      title: 'Sottocampione 2 (~2.400 tweet mirati • Parole chiave critiche • Sovrapposizione parziale con Sub 1)',
      desc: "Generato cercando nel campione principale parole chiave legate alle controversie della campagna (tra cui 'celebrities', 'women of color', 'white women', 'Tarana'). Alcuni tweet si sovrappongono parzialmente al Sottocampione 1; l'obiettivo è mappare le risposte femministe alle lotte rappresentazionali."
    },
    sub1: {
      title: 'Sottocampione 1 (737 meta-tweet riflessivi • Prime 24 ore • Sovrapposizione parziale con Sub 2)',
      desc: "Identificati manualmente nel primo giorno virale: tweet che commentano la campagna, interpellano partecipanti/lettori o riflettono sull'esperienza di partecipazione. Metà sono stati codificati induttivamente per costruire le 4 categorie analitiche (Miles, Huberman & Saldaña, 2013)."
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
     9. Authentic Sample Tweet Tabs (Results I & Results II)
     ------------------------------------------------------------------------ */
  const tweetTabBtns = document.querySelectorAll('.tweet-tab-btn[data-tgroup]');
  tweetTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const group = btn.dataset.tgroup;
      const targetTab = btn.dataset.ttab;
      document.querySelectorAll(`.tweet-tab-btn[data-tgroup="${group}"]`).forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      document.querySelectorAll(`.tweet-tab-panel[data-tgroup="${group}"]`).forEach((panel) => {
        panel.classList.toggle('active', panel.dataset.tpanel === targetTab);
      });
    });
  });

  /* ------------------------------------------------------------------------
     10. Noelle-Neumann Spiral of Silence Canvas Simulator (Qualitative Levels)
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
      text: "La paura dell'isolamento e della colpevolizzazione (victim-blaming) frena la presa di parola: molti sopravvissuti reprimono il trauma anche per decenni percependolo come indicibile in pubblico.",
      visLabel: 'Bassa',
      visWidth: 18,
      fearLabel: 'Alta',
      fearWidth: 82
    },
    {
      badge: 'Fase 02 • Massa critica del "Too"',
      title: 'Inversione virale del clima d’opinione',
      text: "La vicinanza esperienziale (Lippmann) tra amici, familiari e colleghi dà un volto umano alle statistiche: il «ruggito collettivo» rimuove la vergogna e collega visibilità individuale e collettiva.",
      visLabel: 'Molto alta',
      visWidth: 88,
      fearLabel: 'Ridotta',
      fearWidth: 22
    },
    {
      badge: 'Fase 03 • Backlash e vulnerabilità di piattaforma',
      title: 'Molestie in rete e ritorno selettivo dell’autocensura',
      text: "Connessioni virtuali con gli aggressori (@jennyanthro), trolling misogino e l'inerzia di @TwitterSupport ('Twitter NON è uno spazio sicuro') riattivano rischi e silenzio per i soggetti più vulnerabili.",
      visLabel: 'Moderata / Selettiva',
      visWidth: 50,
      fearLabel: 'Medio-alta (riattivata)',
      fearWidth: 72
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
        meterVisVal.textContent = st.visLabel;
        meterVisBar.style.width = st.visWidth + '%';
        meterFearVal.textContent = st.fearLabel;
        meterFearBar.style.width = st.fearWidth + '%';
        meterFearBar.style.backgroundColor = idx === 2 ? '#f5b041' : '#938790';
      }
    });
  });

  /* ------------------------------------------------------------------------
     11. Five Maintenance Practices <-> Table <-> Sample Tweets Sync
     ------------------------------------------------------------------------ */
  const maintCards = document.querySelectorAll('.maintenance-card');
  const maintRows = document.querySelectorAll('[data-maint-row]');
  const maintTabs = document.querySelectorAll('[data-maint-tab]');
  const maintPanels = document.querySelectorAll('[data-maint-panel]');

  function selectMaintenance(idx) {
    maintCards.forEach((c) => c.classList.toggle('active', Number(c.dataset.maint) === idx));
    maintRows.forEach((r) => r.classList.toggle('row-highlighted', Number(r.dataset.maintRow) === idx));
    maintTabs.forEach((t) => t.classList.toggle('active', Number(t.dataset.maintTab) === idx));
    maintPanels.forEach((p) => p.classList.toggle('active', Number(p.dataset.maintPanel) === idx));
  }

  maintCards.forEach((card) => {
    card.addEventListener('click', () => selectMaintenance(Number(card.dataset.maint)));
  });
  maintRows.forEach((row) => {
    row.style.cursor = 'pointer';
    row.addEventListener('click', () => selectMaintenance(Number(row.dataset.maintRow)));
  });
  maintTabs.forEach((tab) => {
    tab.addEventListener('click', () => selectMaintenance(Number(tab.dataset.maintTab)));
  });

  /* ------------------------------------------------------------------------
     12. Urbinati Diarchy Bridge Toggle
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
     13. Final Classroom Discussion Lab (Stances, Hints, Notes & Markdown Export)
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
        "1. #MeToo ha costruito una politica della visibilità o è rimasto nell'economia dei like?",
        '2. Come ridurre il peso dei capitali simbolici e delle celebrità nei movimenti digitali?',
        "3. Quali ponti servono per portare l'opinione fuori dalla bolla verso riforme concrete?"
      ];

      const lines = [
        '# Sintesi Discussione Seminario — #MeToo e visibilità femminista in rete',
        'Riferimento primario: Rosemary Clark-Parsons (2019), Feminist Media Studies, DOI: 10.1080/14680777.2019.1628797',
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
     14. Expanded Searchable Scholars & Theoretical Lenses Drawer
     ------------------------------------------------------------------------ */
  const scholars = [
    { name: 'Rosemary Clark-Parsons (2016, 2019)', role: 'Autrice dello studio (Annenberg School & Alice Paul Center, UPenn): analizza #MeToo (27.419 tweet) come processo iterativo, riflessivo e ricorsivo fondato su un’etica femminista di cura e responsabilità; già autrice dello studio su #WhyIStayed (2016).', target: '#top', label: 'Scheda & Studio' },
    { name: 'Tarana Burke (2006) & Just Be Inc (2013)', role: 'Attivista di Philadelphia che nel 2006 fonda nell’ambito dell’organizzazione no-profit Just Be Inc il movimento "me too", centrato sul principio «empowerment attraverso l’empatia» (Just Be Inc, 2013).', target: '#genealogia', label: 'Genealogia' },
    { name: 'Yazhe Wang & Baihua Zheng (2014)', role: 'Distinguono la diffusione degli hashtag a picco singolo (single-spike) dal modello a picchi multipli (multi-spike) seguito da #MeToo nei primi tre mesi.', target: '#genealogia', label: 'Picchi Multipli' },
    { name: 'Alison Main (2017) & Andrea Park (2017)', role: 'Documentano le metriche virali: 109.451 tweet (Main) e oltre 12 milioni di post e commenti Facebook in 24h, fino a 85 Paesi e 1,7 milioni di tweet (Park).', target: '#genealogia', label: 'Metriche Virali' },
    { name: 'Nick Couldry (2010)', role: 'Media as practice: concepire i social media come pratiche situate anziché meri strumenti per superare il dualismo attivismo vs. slacktivism.', target: '#sezione-01', label: 'Sezione 01' },
    { name: 'Stacey Young (1997)', role: 'Teorizza l’attivismo discorsivo femminista: promuovere nuove grammatiche e paradigmi sociali per decostruire i discorsi egemonici che scusano gli abusi.', target: '#sezione-01', label: 'Politica Visibilità' },
    { name: 'Judith Butler (1990)', role: 'Svolta anti-essenzialista (both/and oltre il binarismo) e performatività del discorso come ripetizione stilizzata di atti capace di produrre effetti materiali.', target: '#sezione-01', label: 'Sezione 01' },
    { name: 'Jeffrey C. Alexander (2004)', role: 'Cultural pragmatics: le performance sociali mostrano agli altri il significato della propria situazione sociale e creano solidarietà autentica tra attori e pubblico.', target: '#sezione-01', label: 'Politica Visibilità' },
    { name: 'Charles Tilly & Sidney Tarrow (2015)', role: 'Contentious performances (performance conflittuali): repertori simbolici pubblici che politicizzano il vissuto personale.', target: '#sezione-01', label: 'Politica Visibilità' },
    { name: 'Carol Hanisch (1969)', role: '«Il personale è politico»: radice storica dei movimenti femministi statunitensi per denaturalizzare le norme di genere quotidiane.', target: '#sezione-01', label: 'Politica Visibilità' },
    { name: 'Samantha C. Thrift (2014)', role: 'Definisce gli hashtag ipervisibili (es. #YesAllWomen, #MeToo) come feminist meme event: punti di riferimento condivisi per narrare la violenza di genere.', target: '#sezione-01', label: 'Opinione Pubblica' },
    { name: 'Kaitlynn Mendes, Jessica Ringrose & Jessalynn Keller (2018) & Carrie A. Rentschler (2017)', role: 'Documentano come l’attivismo femminista digitale e di cura anti-carceraria produca impatti materiali duraturi sui partecipanti e sul pubblico.', target: '#sezione-01', label: 'Politica Visibilità' },
    { name: 'Sarah Banet-Weiser (2015a, 2015b, 2018)', role: 'Distingue politica ed economia della visibilità e analizza l’intreccio tra femminismo popolare e popular misogyny (backlash e molestie in rete).', target: '#sezione-01', label: 'Politica vs Economia' },
    { name: 'Nancy Fraser (1995)', role: 'Critica a Butler: senza movimenti sociali organizzati, la performance simbolica è esposta alla triade di mercificazione, recupero e depoliticizzazione.', target: '#sezione-01', label: 'Economia Visibilità' },
    { name: 'Urszula M. Pruchniewska (2017)', role: 'Analizza il rischio di cooptazione del femminismo digitale per scopi di self-branding come «femminista autentica».', target: '#sezione-01', label: 'Economia Visibilità' },
    { name: 'Daniela Latina & Stevie Docherty (2014)', role: 'Evidenziano come il digital divide e la disuguaglianza di accesso tecnologico escludano le comunità più marginalizzate dalle campagne hashtag.', target: '#sezione-01', label: 'Economia Visibilità' },
    { name: 'Maxfield (2016), Loken (2014) & Berents (2016)', role: 'Critica su #BringBackOurGirls: le campagne virali rischiano di semplificare disuguaglianze strutturali e mascherare il bisogno di organizzazione offline.', target: '#sezione-01', label: 'Economia Visibilità' },
    { name: 'Cole (2015), Ganzer (2014) & Woods (2014)', role: 'Studiano il trolling disciplinante, le molestie online contro l’ipervisibilità femminista e l’inadeguatezza dei sistemi di segnalazione di Twitter.', target: '#sezione-01', label: 'Economia Visibilità' },
    { name: 'Brown et al. (2017), Loza (2014), Rodino-Colocino (2014), Tynes et al. (2016)', role: 'Studi sulle coalizioni intersezionali in rete: #SayHerName, #SolidarityIsForWhiteWomen, #YesAllWomen e #BlackLivesMatter.', target: '#sezione-01', label: 'Genealogia Hashtag' },
    { name: 'Magness (2017), Walsh & Blackwell (2018), Nyren (2018), Faludi (2017), Kipnis (2018)', role: 'Mappano le critiche polarizzate a #MeToo: «caccia alle streghe» / «puritanesimo misandrico» (gone too far) vs. mero spettacolo mediale (not far enough).', target: '#sezione-01', label: 'Critiche Polarizzate' },
    { name: 'Matthew B. Miles, A. Michael Huberman & Johnny Saldaña (2013)', role: 'Metodo di codifica qualitativa induttiva applicato da Clark-Parsons (metà dei meta-tweet → 4 categorie tematiche su entrambi i sottocampioni).', target: '#sezione-02', label: 'Metodologia' },
    { name: 'Sandra González-Bailón et al. (2014) & Fred Morstatter et al. (2013)', role: 'Analizzano i bias di selezione della Twitter Streaming API (~1% semi-casuale) rispetto alla Twitter Firehose completa (Nota 1 del saggio).', target: '#sezione-02', label: 'Metodologia' },
    { name: 'AoIR (2012) & Paul Lazarsfeld', role: 'Dai sondaggi statistici ai campioni API, con tutela etica AoIR (pseudonimi e lievi modifiche lessicali, eccetto enti non profit e figure pubbliche).', target: '#sezione-02', label: 'Etica & Opinione' },
    { name: 'Melanie Randall (2010) & P.R. Lockhart (2017)', role: 'Definiscono il tropo della «vittima ideale» (donne benestanti, bianche, cisgender, eterosessuali e attraenti) e l’oscuramento delle lavoratrici a basso salario.', target: '#sezione-03', label: 'Risultati II' },
    { name: 'Benkler (2006), Castells (2011, 2015), Shirky (2008) vs. Gladwell (2010), Morozov (2011)', role: 'I due poli classici del dibattito su attivismo digitale e costi di coordinamento contro slacktivism e sorveglianza.', target: '#sezione-01', label: 'Due Poli' },
    { name: 'Roman Jakobson & Jürgen Habermas', role: 'Lenti teoriche del seminario: anatomia funzionale dell’hashtag (espressiva, conativa, poetica, referenziale) e superamento della sfera pubblica neutrale.', target: '#genealogia', label: 'Lenti Teoriche' },
    { name: 'Lippmann, Pateman, Noelle-Neumann & Bourdieu', role: 'Lenti sociologiche su vicinanza esperienziale, funzione educativa, rottura/ritorno della spirale del silenzio e asimmetrie di capitale simbolico.', target: '#sezione-03', label: 'Risultati I–II' },
    { name: 'Nadia Urbinati', role: 'Democrazia rappresentativa come diarchia tra opinione e volontà: rischio che #MeToo resti confinato nella bolla social senza tradursi in riforme.', target: '#valutazione-critica', label: 'Valutazione Critica' }
  ];

  const glossaryOpenBtn = document.getElementById('glossaryOpenBtn');
  const glossaryCloseBtn = document.getElementById('glossaryCloseBtn');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const glossaryDrawer = document.getElementById('glossaryDrawer');
  const scholarSearchInput = document.getElementById('scholarSearchInput');
  const scholarListContainer = document.getElementById('scholarListContainer');

  if (glossaryOpenBtn) {
    glossaryOpenBtn.textContent = `Autori & Teorie (${scholars.length})`;
  }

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
