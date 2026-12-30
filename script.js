/* ==========================================================================
   Aiswarya Augustine — Portfolio Interactive Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const safeGetStorage = (key) => {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  };
  const safeSetStorage = (key, val) => {
    try {
      window.localStorage.setItem(key, val);
    } catch {
      // Ignore storage restrictions in private browsing
    }
  };

  // Footer Year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------------
     1. Theme Toggle (Dark default, persisted safely in localStorage)
     ------------------------------------------------------------------------ */
  const themeToggle = document.getElementById('themeToggle');
  const root = document.documentElement;
  const savedTheme = safeGetStorage('aa-theme');
  if (savedTheme === 'light') {
    root.setAttribute('data-theme', 'light');
  }

  themeToggle?.addEventListener('click', () => {
    const isLight = root.getAttribute('data-theme') === 'light';
    if (isLight) {
      root.removeAttribute('data-theme');
      safeSetStorage('aa-theme', 'dark');
    } else {
      root.setAttribute('data-theme', 'light');
      safeSetStorage('aa-theme', 'light');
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
  const navbar = document.getElementById('navbar');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const sections = navLinks
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const getNavHeight = () => navbar?.offsetHeight || 64;

  const setActiveNav = (id) => {
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
    });
  };

  const onScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress && docHeight > 0) {
      scrollProgress.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
    }

    const navOffset = getNavHeight() + 12;
    let currentId = '';
    for (const section of sections) {
      if (scrollTop >= section.offsetTop - navOffset) {
        currentId = section.id;
      }
    }
    setActiveNav(currentId);
  };

  // Exact flush scroll when clicking any in-page section link
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const top = href === '#top' ? 0 : Math.max(0, target.getBoundingClientRect().top + window.scrollY - getNavHeight());
      window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      if (href !== '#top') setActiveNav(target.id);
      history.replaceState(null, '', href);
    });
  });

  let scrollRafPending = false;
  window.addEventListener('scroll', () => {
    if (scrollRafPending) return;
    scrollRafPending = true;
    requestAnimationFrame(() => {
      onScroll();
      scrollRafPending = false;
    });
  }, { passive: true });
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
    if (prefersReducedMotion) {
      el.textContent = `${prefix}${target.toLocaleString()}${suffix}`;
      return;
    }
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
      stack: ['HCL BigFix', 'Vulnerability Scan Analysis', 'Zero-Day & CVE Mitigation', 'Endpoint Security', 'Remediation SLAs', 'Windows & Linux']
    },
    telemetry: {
      tag: 'Enterprise Observability',
      title: 'Enterprise Telemetry & Observability at Scale',
      summary: 'Unified monitoring, endpoint analytics, and managed device access spanning 20,000+ global devices across SevOne, Splunk, on-premises Cisco PCA (Crosswork Assurance), HPNA, and Cisco ISE.',
      flow: ['20,000+ Managed Devices', 'HPNA (Device Access)', 'Cisco PCA (On-Prem Perf.)', 'SevOne & Splunk', 'Cisco ISE / ServiceNow'],
      highlights: [
        'Engineered scalable telemetry pipelines capturing real-time availability, performance, and syslog events.',
        'Operated on-premises Cisco PCA (Crosswork Assurance) to process endpoint performance metrics for centralized customer dashboards.',
        'Used HPNA to access and manage network devices, raising compliance check accuracy by 25%.',
        'Integrated Cisco ISE identity data into observability workflows and aligned ServiceNow CMDB discovery.'
      ],
      metrics: [
        { val: '20,000+', label: 'Devices Unified' },
        { val: '-40%', label: 'MTTR Reduction' },
        { val: '-35%', label: 'MTTD Reduction' }
      ],
      stack: ['SevOne', 'Splunk', 'Cisco PCA (Crosswork Assurance)', 'HPNA', 'Cisco ISE', 'ServiceNow', 'SNMP / Syslog', 'Streaming Telemetry']
    },
    cost: {
      tag: 'Performance Analytics',
      title: 'On-Premises Endpoint Performance Monitoring (Cisco PCA)',
      summary: 'On-premises deployment of Cisco PCA (Crosswork Assurance) to collect and process performance data from endpoint devices and present it in an easy-to-understand centralized dashboard for customer analysis.',
      flow: ['Endpoint Devices', 'On-Prem Cisco PCA', 'Performance Processing', 'Centralized Dashboard', 'Customer Analysis'],
      highlights: [
        'Deployed and maintained Cisco PCA in on-premises infrastructure for continuous endpoint performance collection.',
        'Processed raw device metrics into clear, structured views accessible through a centralized dashboard.',
        'Enabled customers to monitor device health trends, track performance issues, and analyze operational data efficiently.'
      ],
      metrics: [
        { val: 'On-Prem', label: 'Infrastructure Deployment' },
        { val: 'Central', label: 'Unified Dashboard' },
        { val: 'Real-Time', label: 'Endpoint Analytics' }
      ],
      stack: ['Cisco PCA (Crosswork Assurance)', 'On-Premises Infrastructure', 'Endpoint Monitoring', 'Performance Analytics', 'Centralized Dashboards']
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
      stack: ['Python', 'Bash', 'Ansible', 'Rundeck', 'REST APIs', 'AWS', 'Azure', 'Terraform', 'Docker', 'Kubernetes', 'Jenkins']
    }
  };

  const modal = document.getElementById('projectModal');
  const modalBody = document.getElementById('modalBody');
  const modalClose = document.getElementById('modalClose');
  let lastModalTrigger = null;

  const closeModal = () => {
    modal?.classList.remove('open');
    modal?.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastModalTrigger && typeof lastModalTrigger.focus === 'function') {
      lastModalTrigger.focus();
      lastModalTrigger = null;
    }
  };

  const elWithText = (tag, text, className) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  };

  const openModal = (key, triggerEl) => {
    const p = projectData[key];
    if (!p || !modal || !modalBody) return;
    lastModalTrigger = triggerEl || document.activeElement;

    const frag = document.createDocumentFragment();

    const tagEl = elWithText('span', p.tag, 'project-tag');
    tagEl.style.display = 'inline-block';
    tagEl.style.marginBottom = '10px';
    frag.appendChild(tagEl);

    const titleEl = elWithText('h3', p.title);
    titleEl.id = 'modalTitle';
    frag.appendChild(titleEl);

    const summaryEl = elWithText('p', p.summary);
    summaryEl.style.color = 'var(--text-muted)';
    summaryEl.style.fontSize = '0.96rem';
    frag.appendChild(summaryEl);

    const metricsWrap = elWithText('div', undefined, 'modal-metrics');
    p.metrics.forEach((m) => {
      const box = elWithText('div', undefined, 'modal-metric-box');
      box.appendChild(elWithText('strong', m.val));
      box.appendChild(elWithText('span', m.label));
      metricsWrap.appendChild(box);
    });
    frag.appendChild(metricsWrap);

    const flowBlock = elWithText('div', undefined, 'modal-block');
    flowBlock.appendChild(elWithText('h4', 'Architecture Flow'));
    const flowWrap = elWithText('div', undefined, 'modal-flow');
    p.flow.forEach((step, idx) => {
      if (idx > 0) flowWrap.appendChild(elWithText('span', '→', 'arch-arrow'));
      flowWrap.appendChild(elWithText('span', step, 'modal-flow-node'));
    });
    flowBlock.appendChild(flowWrap);
    frag.appendChild(flowBlock);

    const hiBlock = elWithText('div', undefined, 'modal-block');
    hiBlock.appendChild(elWithText('h4', 'Key Execution Highlights'));
    const ul = document.createElement('ul');
    p.highlights.forEach((item) => ul.appendChild(elWithText('li', item)));
    hiBlock.appendChild(ul);
    frag.appendChild(hiBlock);

    const stackBlock = elWithText('div', undefined, 'modal-block');
    stackBlock.appendChild(elWithText('h4', 'Technologies Used'));
    const chips = elWithText('div', undefined, 'tech-chips');
    chips.style.marginBottom = '0';
    p.stack.forEach((s) => chips.appendChild(elWithText('span', s, 'chip')));
    stackBlock.appendChild(chips);
    frag.appendChild(stackBlock);

    modalBody.replaceChildren(frag);
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modalClose?.focus();
  };

  document.querySelectorAll('[data-project]').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.dataset.project, btn));
  });

  modalClose?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modal?.classList.contains('open')) closeModal();
      if (mobileDrawer?.classList.contains('open')) closeDrawer();
    }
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
     9. Interactive CLI Terminal (Safe DOM APIs + History + Tab Autocomplete)
     ------------------------------------------------------------------------ */
  const terminalOutput = document.getElementById('terminalOutput');
  const terminalForm = document.getElementById('terminalForm');
  const terminalInput = document.getElementById('terminalInput');
  const cmdHistory = [];
  let cmdHistoryIdx = -1;

  const commands = {
    help: () => ({
      heading: 'Available commands:',
      lines: [
        '  whoami   — Summary profile & current role',
        '  metrics  — Verified engineering impact numbers',
        '  stack    — Core observability, security & automation stack',
        '  certs    — Certifications, training & education',
        '  contact  — Email, LinkedIn & location',
        '  clear    — Clear terminal output',
      ],
    }),
    whoami: () => ({
      heading: 'Aiswarya Augustine',
      lines: [
        'Role     : Senior Telemetry, Observability & Vulnerability Remediation Engineer',
        'Company  : LSEG – London Stock Exchange Group (via TCS)',
        'Tenure   : Dec 2021 – Present (5+ years experience)',
        'Location : Bangalore, India',
      ],
    }),
    metrics: () => ({
      heading: 'Production Impact @ Scale:',
      lines: [
        '  • Global WAN Devices Monitored : 20,000+',
        '  • MTTR Reduction               : -40%',
        '  • MTTD Reduction               : -35%',
        '  • Splunk Ingestion Cost Cut    : 30–40%',
        '  • Operational Toil Automated   : 60%',
        '  • Enterprise Patch Compliance  : >95% (HCL BigFix)',
        '  • Linux Infrastructure Uptime  : 99.9%',
      ],
    }),
    stack: () => ({
      heading: 'Core Technical Stack:',
      lines: [
        '  Vuln/Patch    : HCL BigFix, Scan Analysis, Zero-Day & CVE Mitigation',
        '  Observability : SevOne, Splunk, Cisco PCA (Crosswork Assurance), Cisco ISE, Datadog',
        '  Net/Access    : HPNA (Device Access), SNMP, Cisco ISE, Check Point, BGP, OSPF, NetFlow',
        '  Automation    : Python, Bash, Ansible, Rundeck, REST APIs, Jenkins',
        '  Cloud/ITSM    : Linux, Windows, AWS, Azure, Docker, K8s, Terraform, ServiceNow, ServiceNow CMDB',
      ],
    }),
    certs: () => ({
      heading: 'Credentials & Education:',
      lines: [
        '  [PLAN] Cisco Certified Network Associate (CCNA 200-301)',
        '  [DONE] Ultimate DevOps Project Implementation',
        '  [DONE] Complete Linux Training',
        '  [DONE] Python & Django Training',
        '  [EDU ] B.E. Computer Science — Yenepoya Institute of Technology (2017–2021)',
        '  [PUB ] Safety and Security in Smart Cities using AI — IRJET Vol 8, Issue 7 (July 2021)',
        '         https://www.irjet.net/archives/V8/i7/IRJET-V8I7274.pdf',
      ],
    }),
    contact: () => ({
      heading: 'Reach Out:',
      lines: [
        '  Email    : augustineaiswarya0@gmail.com',
        '  LinkedIn : https://linkedin.com/in/aiswarya',
        '  Location : Bangalore, India',
      ],
    }),
  };

  const appendTermSpan = (parent, text, className) => {
    const span = document.createElement('span');
    if (className) span.className = className;
    span.textContent = text;
    parent.appendChild(span);
  };

  const runCommand = (rawCmd) => {
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd || !terminalOutput) return;

    if (cmd === 'clear') {
      terminalOutput.replaceChildren();
      return;
    }

    const frag = document.createDocumentFragment();
    appendTermSpan(frag, 'aiswarya@ops:~$', 't-prompt');
    frag.appendChild(document.createTextNode(' '));
    appendTermSpan(frag, rawCmd.trim(), 't-cmd');
    frag.appendChild(document.createTextNode('\n'));

    if (commands[cmd]) {
      const res = commands[cmd]();
      appendTermSpan(frag, `${res.heading}\n`, 't-accent');
      frag.appendChild(document.createTextNode(`${res.lines.join('\n')}\n\n`));
    } else {
      appendTermSpan(
        frag,
        `Command not found: ${cmd}. Type 'help' for available commands.\n\n`,
        't-muted',
      );
    }

    terminalOutput.appendChild(frag);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  };

  // Initial welcome output (safe DOM nodes)
  if (terminalOutput) {
    terminalOutput.replaceChildren();
    appendTermSpan(
      terminalOutput,
      "Welcome to Aiswarya's Ops Console v1.0 — type 'help', press Tab to autocomplete, or click a command above.\n\n",
      't-muted',
    );
    runCommand('whoami');
  }

  terminalForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!terminalInput) return;
    const raw = terminalInput.value.trim();
    if (raw) {
      cmdHistory.push(raw);
      cmdHistoryIdx = cmdHistory.length;
    }
    runCommand(raw);
    terminalInput.value = '';
  });

  terminalInput?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && cmdHistory.length > 0) {
      e.preventDefault();
      cmdHistoryIdx = Math.max(0, cmdHistoryIdx - 1);
      terminalInput.value = cmdHistory[cmdHistoryIdx] || '';
    } else if (e.key === 'ArrowDown' && cmdHistory.length > 0) {
      e.preventDefault();
      cmdHistoryIdx = Math.min(cmdHistory.length, cmdHistoryIdx + 1);
      terminalInput.value = cmdHistory[cmdHistoryIdx] || '';
    } else if (e.key === 'Tab') {
      const prefix = terminalInput.value.trim().toLowerCase();
      const match = Object.keys(commands).find((c) => c.startsWith(prefix));
      if (match) {
        e.preventDefault();
        terminalInput.value = match;
      }
    }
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
    const mailtoUrl = `mailto:augustineaiswarya0@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailBody)}`;
    showToast('Opening your email client...');
    window.location.href = mailtoUrl;
  });
});
