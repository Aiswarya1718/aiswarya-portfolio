/* ==========================================================================
   Aiswarya Augustine — Portfolio Interactive Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Footer Year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------------
     1. Theme Toggle (Dark default, persisted in localStorage)
     ------------------------------------------------------------------------ */
  const themeToggle = document.getElementById('themeToggle');
  const root = document.documentElement;
  const savedTheme = localStorage.getItem('aa-theme');
  if (savedTheme === 'light') {
    root.setAttribute('data-theme', 'light');
  }

  themeToggle?.addEventListener('click', () => {
    const isLight = root.getAttribute('data-theme') === 'light';
    if (isLight) {
      root.removeAttribute('data-theme');
      localStorage.setItem('aa-theme', 'dark');
    } else {
      root.setAttribute('data-theme', 'light');
      localStorage.setItem('aa-theme', 'light');
    }
  });

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  const closeDrawer = () => {
    mobileDrawer?.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    mobileDrawer?.setAttribute('aria-hidden', 'true');
  };

  menuToggle?.addEventListener('click', () => {
    const open = mobileDrawer.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileDrawer.setAttribute('aria-hidden', String(!open));
  });

  mobileDrawer?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeDrawer);
  });

  /* ------------------------------------------------------------------------
     3. Scroll Progress Bar & Active Section Nav
     ------------------------------------------------------------------------ */
  const scrollProgress = document.getElementById('scrollProgress');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const sections = navLinks
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const onScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress && docHeight > 0) {
      scrollProgress.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
    }

    let currentId = '';
    for (const section of sections) {
      if (scrollTop >= section.offsetTop - 130) {
        currentId = section.id;
      }
    }
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------------
     4. Scroll Reveal + Animated Metric Counters
     ------------------------------------------------------------------------ */
  const animateCounter = (el) => {
    const target = Number(el.dataset.count);
    if (!target || el.dataset.animated) return;
    el.dataset.animated = 'true';

    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const duration = 1100;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.floor(eased * target);
      el.textContent = `${prefix}${value.toLocaleString()}${suffix}`;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = `${prefix}${target.toLocaleString()}${suffix}`;
    };

    requestAnimationFrame(step);
  };

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        entry.target.querySelectorAll('[data-count]').forEach(animateCounter);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  /* ------------------------------------------------------------------------
     5. Hero Telemetry Panel Tab Switcher
     ------------------------------------------------------------------------ */
  const telemetryTabs = document.querySelectorAll('.telemetry-tab');
  telemetryTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      telemetryTabs.forEach(t => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('.telemetry-pane').forEach(pane => {
        pane.classList.toggle('active', pane.id === `pane-${target}`);
      });
    });
  });

  /* ------------------------------------------------------------------------
     6. Experience Domain Filter Pills
     ------------------------------------------------------------------------ */
  const expFilters = document.querySelectorAll('[data-exp-filter]');
  const expItems = document.querySelectorAll('#expList .exp-item');

  expFilters.forEach(pill => {
    pill.addEventListener('click', () => {
      const filter = pill.dataset.expFilter;
      expFilters.forEach(p => {
        const active = p === pill;
        p.classList.toggle('active', active);
        p.setAttribute('aria-selected', String(active));
      });
      expItems.forEach(item => {
        const show = filter === 'all' || item.dataset.cat === filter;
        item.classList.toggle('hidden', !show);
      });
    });
  });

  /* ------------------------------------------------------------------------
     7. Project Architecture Case Study Modal
     ------------------------------------------------------------------------ */
  const projectData = {
    bigfix: {
      tag: 'Security & Patching',
      title: 'Enterprise Vulnerability & Patch Management (HCL BigFix)',
      summary: 'End-to-end orchestration of vulnerability scan analysis, CVE research, staging validation, and production HCL BigFix patch deployments across global workstations and servers.',
      flow: ['Vulnerability Scans', 'CVE & Advisory Triage', 'Staging Validation', 'HCL BigFix Rollout', 'Re-Scan & SLA Audit'],
      highlights: [
        'Analyzed enterprise scan reports to pinpoint affected hosts, software components, and risk severity.',
        'Researched vendor security advisories and CVE release notes to support urgent zero-day threat response.',
        'Validated updates in staging environments to eliminate production regressions prior to broad deployment.',
        'Performed RCA on deployment failures and partnered with InfoSec, Infrastructure, and App Support teams.'
      ],
      metrics: [
        { val: '>95%', label: 'Patch Compliance' },
        { val: 'Zero-Day', label: 'Rapid CVE Response' },
        { val: 'SLA Met', label: 'Cross-Team Governance' }
      ],
      stack: ['HCL BigFix', 'Vulnerability Scan Analysis', 'CVE Remediation', 'Windows & Linux', 'RCA Documentation', 'ServiceNow ITIL']
    },
    telemetry: {
      tag: 'Enterprise Observability',
      title: 'Enterprise Telemetry & Observability at Scale',
      summary: 'Unified real-time monitoring and proactive alerting architecture spanning 20,000+ global WAN devices across SevOne, Splunk, Cribl, and Netcool.',
      flow: ['20,000+ WAN Devices', 'SNMP / Syslog / Streaming', 'Cribl Processing', 'SevOne & Splunk', 'Netcool / Cisco ISE'],
      highlights: [
        'Engineered scalable telemetry pipelines capturing real-time availability, performance, and syslog events.',
        'Redesigned monitoring workflows and alert tuning to dramatically cut noisy, non-actionable alerts.',
        'Integrated Cisco ISE identity data into observability workflows for faster segmented incident isolation.',
        'Enhanced HPNA compliance checks (+25% accuracy) and aligned ServiceNow CMDB discovery.'
      ],
      metrics: [
        { val: '20,000+', label: 'Devices Unified' },
        { val: '-40%', label: 'MTTR Reduction' },
        { val: '-35%', label: 'MTTD Reduction' }
      ],
      stack: ['SevOne', 'Splunk', 'Cribl', 'Netcool', 'Cisco ISE', 'SNMP / Syslog', 'HPNA', 'Streaming Telemetry']
    },
    cost: {
      tag: 'Observability FinOps',
      title: 'Observability Cost Optimization Pipeline',
      summary: 'Re-architected Cribl data routing and parsing pipelines to filter, normalize, enrich, and tier telemetry data before Splunk ingestion.',
      flow: ['Raw Enterprise Telemetry', 'Cribl Parse & Drop Rules', 'Field Enrichment', 'High-Value Splunk Index', 'Audit / Optimized Tier'],
      highlights: [
        'Identified redundant, verbose, and low-value log streams driving inflated Splunk license consumption.',
        'Built intelligent Cribl filtering and enrichment pipelines to retain security- and ops-critical fidelity.',
        'Improved overall signal-to-noise ratio for NOC responders while reducing platform storage overhead.'
      ],
      metrics: [
        { val: '30–40%', label: 'Ingest Cost Saved' },
        { val: 'Higher', label: 'Signal-to-Noise' },
        { val: 'Scalable', label: 'Routing Architecture' }
      ],
      stack: ['Cribl Stream', 'Splunk', 'Log Parsing', 'Data Enrichment', 'Alert Tuning']
    },
    devops: {
      tag: 'Cloud & Automation',
      title: 'Cloud & DevOps Infrastructure Automation',
      summary: 'Automated provisioning, observability onboarding, and compliance reporting pipelines across hybrid enterprise and cloud-native workloads.',
      flow: ['Git / CI Pipeline', 'Terraform IaC', 'Docker & Kubernetes', 'Python / Rundeck Ops', 'Automated Monitoring'],
      highlights: [
        'Automated 60% of operational toil including device onboarding, monitoring provisioning, and compliance reports.',
        'Leveraged Python, Bash, REST APIs, Ansible, and Rundeck to eliminate manual configuration errors.',
        'Built automated observability and infrastructure provisioning workflows across AWS/Azure with Terraform, Docker, and Kubernetes.',
        'Maintained underlying Linux infrastructure (Ubuntu/CentOS) at 99.9% uptime.'
      ],
      metrics: [
        { val: '-60%', label: 'Operational Toil' },
        { val: '99.9%', label: 'Linux Uptime' },
        { val: 'IaC', label: 'Repeatable Delivery' }
      ],
      stack: ['Python', 'Bash', 'Ansible', 'Rundeck', 'REST APIs', 'AWS', 'Terraform', 'Docker', 'Kubernetes', 'Jenkins']
    }
  };

  const modal = document.getElementById('projectModal');
  const modalBody = document.getElementById('modalBody');
  const modalClose = document.getElementById('modalClose');

  const closeModal = () => {
    modal?.classList.remove('open');
    modal?.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  const openModal = (key) => {
    const p = projectData[key];
    if (!p || !modal || !modalBody) return;

    const flowHtml = p.flow
      .map(step => `<span class="modal-flow-node">${step}</span>`)
      .join('<span class="arch-arrow">→</span>');

    const metricsHtml = p.metrics
      .map(m => `<div class="modal-metric-box"><strong>${m.val}</strong><span>${m.label}</span></div>`)
      .join('');

    const highlightsHtml = p.highlights.map(item => `<li>${item}</li>`).join('');
    const stackHtml = p.stack.map(s => `<span class="chip">${s}</span>`).join('');

    modalBody.innerHTML = `
      <span class="project-tag" style="display:inline-block;margin-bottom:10px;">${p.tag}</span>
      <h3 id="modalTitle">${p.title}</h3>
      <p style="color:var(--text-muted);font-size:0.96rem;">${p.summary}</p>

      <div class="modal-metrics">${metricsHtml}</div>

      <div class="modal-block">
        <h4>Architecture Flow</h4>
        <div class="modal-flow">${flowHtml}</div>
      </div>

      <div class="modal-block">
        <h4>Key Execution Highlights</h4>
        <ul>${highlightsHtml}</ul>
      </div>

      <div class="modal-block">
        <h4>Technologies Used</h4>
        <div class="tech-chips" style="margin-bottom:0;">${stackHtml}</div>
      </div>
    `;

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modalClose?.focus();
  };

  document.querySelectorAll('[data-project]').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.dataset.project));
  });

  modalClose?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal?.classList.contains('open')) closeModal();
  });

  /* ------------------------------------------------------------------------
     8. Skills Category Filter & Live Search
     ------------------------------------------------------------------------ */
  const skillFilters = document.querySelectorAll('[data-skill-filter]');
  const skillGroups = document.querySelectorAll('.skill-group');
  const skillSearch = document.getElementById('skillSearch');
  let activeSkillCat = 'all';

  const applySkillsFilter = () => {
    const query = (skillSearch?.value || '').trim().toLowerCase();

    skillGroups.forEach(group => {
      const catMatch = activeSkillCat === 'all' || group.dataset.skillCat === activeSkillCat;
      const badges = group.querySelectorAll('.skill-badge');
      let anyBadgeMatch = false;

      badges.forEach(badge => {
        const text = badge.textContent.toLowerCase();
        if (!query) {
          badge.classList.remove('dimmed', 'matched');
          anyBadgeMatch = true;
        } else if (text.includes(query)) {
          badge.classList.remove('dimmed');
          badge.classList.add('matched');
          anyBadgeMatch = true;
        } else {
          badge.classList.add('dimmed');
          badge.classList.remove('matched');
        }
      });

      const showGroup = catMatch && (!query || anyBadgeMatch);
      group.classList.toggle('hidden', !showGroup);
    });
  };

  skillFilters.forEach(pill => {
    pill.addEventListener('click', () => {
      activeSkillCat = pill.dataset.skillFilter;
      skillFilters.forEach(p => {
        const active = p === pill;
        p.classList.toggle('active', active);
        p.setAttribute('aria-selected', String(active));
      });
      applySkillsFilter();
    });
  });

  skillSearch?.addEventListener('input', applySkillsFilter);

  /* ------------------------------------------------------------------------
     9. Interactive CLI Terminal
     ------------------------------------------------------------------------ */
  const terminalOutput = document.getElementById('terminalOutput');
  const terminalForm = document.getElementById('terminalForm');
  const terminalInput = document.getElementById('terminalInput');

  const commands = {
    help: () => [
      `<span class="t-accent">Available commands:</span>`,
      `  whoami   — Summary profile & current role`,
      `  metrics  — Verified engineering impact numbers`,
      `  stack    — Core observability, security & automation stack`,
      `  certs    — Certifications, training & education`,
      `  contact  — Email, phone, LinkedIn & location`,
      `  clear    — Clear terminal output`
    ].join('\n'),
    whoami: () => [
      `<span class="t-accent">Aiswarya Augustine</span>`,
      `Role     : Senior Telemetry, Observability & Vulnerability Remediation Engineer`,
      `Company  : LSEG – London Stock Exchange Group (via TCS)`,
      `Tenure   : Dec 2021 – Present (5 years experience)`,
      `Location : Bangalore, India`
    ].join('\n'),
    metrics: () => [
      `<span class="t-accent">Production Impact @ Scale:</span>`,
      `  • Global WAN Devices Monitored : 20,000+`,
      `  • MTTR Reduction               : -40%`,
      `  • MTTD Reduction               : -35%`,
      `  • Splunk Ingestion Cost Cut    : 30–40% (via Cribl)`,
      `  • Operational Toil Automated   : 60%`,
      `  • Enterprise Patch Compliance  : >95% (HCL BigFix)`,
      `  • Linux Infrastructure Uptime  : 99.9%`
    ].join('\n'),
    stack: () => [
      `<span class="t-accent">Core Technical Stack:</span>`,
      `  Vuln/Patch    : HCL BigFix, Scan Analysis, CVE / Zero-Day Remediation`,
      `  Observability : SevOne, Splunk, Cribl, Netcool, Datadog, HPNA`,
      `  Net/Security  : SNMP, Cisco ISE, Check Point, BGP, OSPF, NetFlow`,
      `  Automation    : Python, Bash, Ansible, Rundeck, REST APIs, Jenkins`,
      `  Cloud/ITSM    : Linux, Windows, AWS, Docker, K8s, Terraform, ServiceNow`
    ].join('\n'),
    certs: () => [
      `<span class="t-accent">Credentials & Education:</span>`,
      `  [PLAN] Cisco Certified Network Associate (CCNA 200-301)`,
      `  [DONE] Ultimate DevOps Project Implementation`,
      `  [DONE] Complete Linux Training`,
      `  [DONE] Python & Django Training`,
      `  [EDU ] B.E. Computer Science — Yenepoya Institute of Technology (2017–2021)`
    ].join('\n'),
    contact: () => [
      `<span class="t-accent">Reach Out:</span>`,
      `  Email    : aiswaryaaugustine18@gmail.com`,
      `  Phone    : +91 8590755172`,
      `  LinkedIn : https://linkedin.com/in/aiswarya`,
      `  Location : Bangalore, India`
    ].join('\n')
  };

  const escapeHtml = (str) =>
    str.replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  const runCommand = (rawCmd) => {
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd || !terminalOutput) return;

    if (cmd === 'clear') {
      terminalOutput.innerHTML = '';
      return;
    }

    const header = `<span class="t-prompt">aiswarya@ops:~$</span> <span class="t-cmd">${escapeHtml(rawCmd)}</span>\n`;
    const body = commands[cmd]
      ? `${commands[cmd]()}\n\n`
      : `<span class="t-muted">Command not found: ${escapeHtml(cmd)}. Type 'help' for available commands.</span>\n\n`;

    terminalOutput.insertAdjacentHTML('beforeend', header + body);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  };

  // Initial welcome output
  if (terminalOutput) {
    terminalOutput.innerHTML = `<span class="t-muted">Welcome to Aiswarya's Ops Console v1.0 — type 'help' or click a command above.</span>\n\n`;
    runCommand('whoami');
  }

  terminalForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!terminalInput) return;
    runCommand(terminalInput.value);
    terminalInput.value = '';
  });

  document.querySelectorAll('.cmd-btn').forEach(btn => {
    btn.addEventListener('click', () => runCommand(btn.dataset.cmd));
  });

  /* ------------------------------------------------------------------------
     10. Toast Notification & Copy to Clipboard
     ------------------------------------------------------------------------ */
  const toast = document.getElementById('toast');
  let toastTimer = null;

  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  };

  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied: ${value}`);
      } catch {
        const temp = document.createElement('textarea');
        temp.value = value;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        temp.remove();
        showToast(`Copied: ${value}`);
      }
    });
  });

  /* ------------------------------------------------------------------------
     11. Contact Form (mailto composer)
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contactForm');
  contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('senderName').value.trim();
    const email = document.getElementById('senderEmail').value.trim();
    const subject = document.getElementById('msgSubject').value.trim();
    const body = document.getElementById('msgBody').value.trim();

    const mailBody = `${body}\n\n---\nFrom: ${name}\nEmail: ${email}`;
    const mailtoUrl = `mailto:aiswaryaaugustine18@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailBody)}`;
    showToast('Opening your email client...');
    window.location.href = mailtoUrl;
  });
});
