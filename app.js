/* Mainmark Leads & Jobs Tracker — vanilla JS, localStorage only, no backend. */
(function () {
  'use strict';

  var LS_KEY = 'mainmark-lead-tracker-v1';
  var OPEN_STATUSES = ['New', 'Contacted', 'Site visit booked', 'Quoted'];

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function addDaysISO(n) {
    var d = new Date(); d.setDate(d.getDate() + n);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function uid() { return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); }
  function money(n) {
    var v = Number(n) || 0;
    return '$' + v.toLocaleString('en-NZ', { maximumFractionDigits: 0 });
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(id) { return document.getElementById(id); }

  /* --- Sample data: fictional only, no real customers or addresses --- */
  function seedData() {
    var t = todayISO();
    var leads = [
      { id: uid(), name: 'Aroha & Sam Fletcher', phone: '021 000 1111', email: 'fletcher@example.co.nz', address: 'Maori Hill, Dunedin', type: 'Teretek re-level', source: 'Website', status: 'Quoted', value: 58000, followup: addDaysISO(2), notes: 'Fictional sample. House settled on the western side; floor out of level. Awaiting engineer sign-off question.', created: t, isSample: true },
      { id: uid(), name: 'Brian O’Connell', phone: '027 000 2222', email: 'brian.o@example.co.nz', address: 'St Albans, Christchurch', type: 'Ground improvement', source: 'Phone', status: 'Site visit booked', value: 24000, followup: addDaysISO(1), notes: 'Fictional sample. Soft fill under driveway and garage slab.', created: t, isSample: true },
      { id: uid(), name: 'Priya Sharma', phone: '022 000 3333', email: 'priya.s@example.co.nz', address: 'Rototuna, Hamilton', type: 'Re-support / lift', source: 'Referral', status: 'Contacted', value: 41000, followup: addDaysISO(-1), notes: 'Fictional sample. Overdue follow-up — call to confirm site visit time.', created: t, isSample: true },
      { id: uid(), name: 'Dave & Karen Wilson', phone: '021 000 4444', email: 'wilson@example.co.nz', address: 'Halswell, Christchurch', type: 'Teretek re-level', source: 'Repeat', status: 'Won', value: 65000, followup: '', notes: 'Fictional sample. Won — converted to a job below.', created: t, isSample: true },
      { id: uid(), name: 'Megan Taylor', phone: '027 000 5555', email: 'megan.t@example.co.nz', address: 'Flagstaff, Hamilton', type: 'Other', source: 'Email', status: 'New', value: 0, followup: addDaysISO(3), notes: 'Fictional sample. Cracking in lounge wall; needs an initial call.', created: t, isSample: true },
      { id: uid(), name: 'James Ng', phone: '021 000 6666', email: 'james.ng@example.co.nz', address: 'Andersons Bay, Dunedin', type: 'Teretek re-level', source: 'Website', status: 'Lost', value: 52000, followup: '', notes: 'Fictional sample. Went with conventional underpinning instead.', created: t, isSample: true }
    ];
    var jobs = [
      { id: uid(), leadId: leads[3].id, name: 'Dave & Karen Wilson', address: 'Halswell, Christchurch', date: addDaysISO(3), crew: 'Crew A — Christchurch', status: 'Booked', value: 65000, notes: 'Fictional sample. Teretek re-level, 20 lm footing injection.', created: t, isSample: true },
      { id: uid(), leadId: null, name: 'Fictional job — Patel household', address: 'Merivale, Christchurch', date: addDaysISO(-2), crew: 'Crew B — Christchurch', status: 'In progress', value: 38000, notes: 'Fictional sample. Ground improvement under garage slab.', created: t, isSample: true }
    ];
    return { leads: leads, jobs: jobs };
  }

  var state = load();

  function load() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (!raw) { var s = seedData(); save(s); return s; }
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.leads) || !Array.isArray(parsed.jobs)) throw new Error('bad data');
      return parsed;
    } catch (e) {
      var fresh = seedData();
      try { save(fresh); } catch (_) {}
      return fresh;
    }
  }
  function save(data) {
    state = data || state;
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { alert('Could not save — browser storage may be full or blocked.'); }
  }
  function hasSample() {
    return state.leads.some(function (l) { return l.isSample; }) || state.jobs.some(function (j) { return j.isSample; });
  }

  /* --- Dashboard --- */
  function renderDashboard() {
    var t = todayISO();
    var weekEnd = addDaysISO(7);
    var pipeline = state.leads.filter(function (l) { return OPEN_STATUSES.indexOf(l.status) !== -1; })
      .reduce(function (sum, l) { return sum + (Number(l.value) || 0); }, 0);
    var open = state.leads.filter(function (l) { return OPEN_STATUSES.indexOf(l.status) !== -1; }).length;
    var jobsWeek = state.jobs.filter(function (j) {
      return j.date && j.date >= t && j.date <= weekEnd && j.status !== 'Complete';
    }).length;
    var overdue = state.leads.filter(function (l) {
      return l.followup && l.followup < t && OPEN_STATUSES.indexOf(l.status) !== -1;
    }).length;
    $('statPipeline').textContent = money(pipeline);
    $('statOpenLeads').textContent = open;
    $('statJobsWeek').textContent = jobsWeek;
    $('statOverdue').textContent = overdue;
    $('leadCount').textContent = state.leads.length;
    $('jobCount').textContent = state.jobs.length;
    $('sampleBanner').hidden = !hasSample();
  }

  /* --- Leads --- */
  function leadStatusClass(s) { return s.toLowerCase().replace(/[^a-z]+/g, '-'); }

  function renderLeads() {
    var q = ($('leadSearch').value || '').trim().toLowerCase();
    var status = $('leadStatusFilter').value;
    var sort = $('leadSort').value;
    var t = todayISO();
    var list = state.leads.filter(function (l) {
      if (status && l.status !== status) return false;
      if (q && ((l.name || '').toLowerCase().indexOf(q) === -1 && (l.address || '').toLowerCase().indexOf(q) === -1)) return false;
      return true;
    });
    list.sort(function (a, b) {
      if (sort === 'value-desc') return (Number(b.value) || 0) - (Number(a.value) || 0);
      if (sort === 'name') return (a.name || '').localeCompare(b.name || '');
      if (sort === 'newest') return (b.created || '').localeCompare(a.created || '');
      // follow-up date: dated first, earliest first, undated last
      if (!a.followup && !b.followup) return 0;
      if (!a.followup) return 1;
      if (!b.followup) return -1;
      return a.followup.localeCompare(b.followup);
    });
    var el = $('leadList');
    $('leadEmpty').hidden = list.length !== 0;
    el.innerHTML = list.map(function (l) {
      var overdue = l.followup && l.followup < t && OPEN_STATUSES.indexOf(l.status) !== -1;
      var followup = l.followup ? 'Follow-up: ' + esc(l.followup) + (overdue ? ' — overdue' : '') : 'Follow-up: —';
      return '<article class="card' + (overdue ? ' overdue' : '') + '">' +
        '<h3>' + esc(l.name) + (l.isSample ? ' <span class="sample-tag">Sample</span>' : '') + '</h3>' +
        '<p class="meta">' + esc(l.address || '—') + ' &middot; ' + esc(l.type) + ' &middot; ' + esc(l.source) + '</p>' +
        '<p class="meta">' + esc(l.phone || '—') + (l.email ? ' &middot; ' + esc(l.email) : '') + '</p>' +
        '<p><span class="pill ' + leadStatusClass(l.status) + '">' + esc(l.status) + '</span> ' +
        '<span class="value">' + money(l.value) + '</span></p>' +
        '<p class="meta">' + esc(followup) + '</p>' +
        (l.notes ? '<p class="notes">' + esc(l.notes) + '</p>' : '') +
        '<div class="card-actions">' +
        '<button class="btn btn-ghost btn-small" type="button" data-edit-lead="' + l.id + '">Edit</button>' +
        '<button class="btn btn-ghost btn-small" type="button" data-delete-lead="' + l.id + '">Delete</button>' +
        (l.status === 'Won' ? '<button class="btn btn-primary btn-small" type="button" data-convert-lead="' + l.id + '">Convert to job</button>' : '') +
        '</div></article>';
    }).join('');
  }

  /* --- Jobs --- */
  function renderJobs() {
    var status = $('jobStatusFilter').value;
    var list = state.jobs.filter(function (j) { return !status || j.status === status; });
    list.sort(function (a, b) { return (a.date || '9999').localeCompare(b.date || '9999'); });
    var el = $('jobList');
    $('jobEmpty').hidden = list.length !== 0;
    el.innerHTML = list.map(function (j) {
      return '<article class="card">' +
        '<h3>' + esc(j.name) + (j.isSample ? ' <span class="sample-tag">Sample</span>' : '') + '</h3>' +
        '<p class="meta">' + esc(j.address || '—') + ' &middot; ' + esc(j.crew || 'Crew —') + '</p>' +
        '<p><span class="pill ' + leadStatusClass(j.status) + '">' + esc(j.status) + '</span> ' +
        '<span class="value">' + money(j.value) + '</span></p>' +
        '<p class="meta">Scheduled: ' + esc(j.date || '—') + '</p>' +
        (j.notes ? '<p class="notes">' + esc(j.notes) + '</p>' : '') +
        '<div class="card-actions">' +
        '<button class="btn btn-ghost btn-small" type="button" data-edit-job="' + j.id + '">Edit</button>' +
        '<button class="btn btn-ghost btn-small" type="button" data-delete-job="' + j.id + '">Delete</button>' +
        '</div></article>';
    }).join('');
  }

  function renderAll() { renderDashboard(); renderLeads(); renderJobs(); }

  /* --- Tabs --- */
  function showTab(which) {
    var isLeads = which === 'leads';
    $('tabLeadsBtn').classList.toggle('active', isLeads);
    $('tabJobsBtn').classList.toggle('active', !isLeads);
    $('tabLeadsBtn').setAttribute('aria-selected', String(isLeads));
    $('tabJobsBtn').setAttribute('aria-selected', String(!isLeads));
    $('leadsPanel').hidden = !isLeads;
    $('jobsPanel').hidden = isLeads;
  }

  /* --- Lead dialog --- */
  var leadDialog = $('leadDialog');
  function openLeadDialog(lead) {
    $('leadDialogTitle').textContent = lead ? 'Edit lead' : 'Add lead';
    $('leadId').value = lead ? lead.id : '';
    $('leadName').value = lead ? lead.name : '';
    $('leadPhone').value = lead ? (lead.phone || '') : '';
    $('leadEmail').value = lead ? (lead.email || '') : '';
    $('leadAddress').value = lead ? (lead.address || '') : '';
    $('leadType').value = lead ? lead.type : 'Teretek re-level';
    $('leadSource').value = lead ? lead.source : 'Phone';
    $('leadStatus').value = lead ? lead.status : 'New';
    $('leadValue').value = lead ? (lead.value || '') : '';
    $('leadFollowup').value = lead ? (lead.followup || '') : '';
    $('leadNotes').value = lead ? (lead.notes || '') : '';
    leadDialog.showModal();
  }
  $('leadForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var id = $('leadId').value;
    var data = {
      name: $('leadName').value.trim(),
      phone: $('leadPhone').value.trim(),
      email: $('leadEmail').value.trim(),
      address: $('leadAddress').value.trim(),
      type: $('leadType').value,
      source: $('leadSource').value,
      status: $('leadStatus').value,
      value: Number($('leadValue').value) || 0,
      followup: $('leadFollowup').value,
      notes: $('leadNotes').value.trim()
    };
    if (!data.name) return;
    if (id) {
      var ex = state.leads.find(function (l) { return l.id === id; });
      if (ex) Object.assign(ex, data);
    } else {
      data.id = uid(); data.created = todayISO(); data.isSample = false;
      state.leads.push(data);
    }
    save(); leadDialog.close(); renderAll();
  });
  $('leadCancel').addEventListener('click', function () { leadDialog.close(); });

  /* --- Job dialog --- */
  var jobDialog = $('jobDialog');
  function openJobDialog(job) {
    $('jobDialogTitle').textContent = job ? 'Edit job' : 'Add job';
    $('jobId').value = job ? job.id : '';
    $('jobName').value = job ? job.name : '';
    $('jobAddress').value = job ? (job.address || '') : '';
    $('jobDate').value = job ? (job.date || '') : '';
    $('jobCrew').value = job ? (job.crew || '') : '';
    $('jobStatus').value = job ? job.status : 'Booked';
    $('jobValue').value = job ? (job.value || '') : '';
    $('jobNotes').value = job ? (job.notes || '') : '';
    jobDialog.showModal();
  }
  $('jobForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var id = $('jobId').value;
    var data = {
      name: $('jobName').value.trim(),
      address: $('jobAddress').value.trim(),
      date: $('jobDate').value,
      crew: $('jobCrew').value.trim(),
      status: $('jobStatus').value,
      value: Number($('jobValue').value) || 0,
      notes: $('jobNotes').value.trim()
    };
    if (!data.name) return;
    if (id) {
      var ex = state.jobs.find(function (j) { return j.id === id; });
      if (ex) Object.assign(ex, data);
    } else {
      data.id = uid(); data.leadId = null; data.created = todayISO(); data.isSample = false;
      state.jobs.push(data);
    }
    save(); jobDialog.close(); renderAll();
  });
  $('jobCancel').addEventListener('click', function () { jobDialog.close(); });

  /* --- Card actions (delegated) --- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-edit-lead],[data-delete-lead],[data-convert-lead],[data-edit-job],[data-delete-job]');
    if (!t) return;
    if (t.hasAttribute('data-edit-lead')) {
      openLeadDialog(state.leads.find(function (l) { return l.id === t.getAttribute('data-edit-lead'); }));
    } else if (t.hasAttribute('data-delete-lead')) {
      var lid = t.getAttribute('data-delete-lead');
      var lead = state.leads.find(function (l) { return l.id === lid; });
      if (lead && confirm('Delete lead "' + lead.name + '"?')) {
        state.leads = state.leads.filter(function (l) { return l.id !== lid; });
        save(); renderAll();
      }
    } else if (t.hasAttribute('data-convert-lead')) {
      var cl = state.leads.find(function (l) { return l.id === t.getAttribute('data-convert-lead'); });
      if (!cl) return;
      if (state.jobs.some(function (j) { return j.leadId === cl.id; })) { alert('This lead already has a job.'); return; }
      state.jobs.push({ id: uid(), leadId: cl.id, name: cl.name, address: cl.address, date: '', crew: '', status: 'Booked', value: cl.value, notes: cl.notes || '', created: todayISO(), isSample: false });
      save(); renderAll(); showTab('jobs');
      alert('Job created for ' + cl.name + '. Add a scheduled date and crew.');
    } else if (t.hasAttribute('data-edit-job')) {
      openJobDialog(state.jobs.find(function (j) { return j.id === t.getAttribute('data-edit-job'); }));
    } else if (t.hasAttribute('data-delete-job')) {
      var jid = t.getAttribute('data-delete-job');
      var job = state.jobs.find(function (j) { return j.id === jid; });
      if (job && confirm('Delete job "' + job.name + '"?')) {
        state.jobs = state.jobs.filter(function (j) { return j.id !== jid; });
        save(); renderAll();
      }
    }
  });

  /* --- Toolbar / tabs --- */
  $('tabLeadsBtn').addEventListener('click', function () { showTab('leads'); });
  $('tabJobsBtn').addEventListener('click', function () { showTab('jobs'); });
  $('addLeadBtn').addEventListener('click', function () { openLeadDialog(null); });
  $('addJobBtn').addEventListener('click', function () { openJobDialog(null); });
  $('leadSearch').addEventListener('input', renderLeads);
  $('leadStatusFilter').addEventListener('change', renderLeads);
  $('leadSort').addEventListener('change', renderLeads);
  $('jobStatusFilter').addEventListener('change', renderJobs);

  /* --- Export / import / reset --- */
  $('exportBtn').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'mainmark-leads-jobs-' + todayISO() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });
  $('importBtn').addEventListener('click', function () { $('importFile').click(); });
  $('importFile').addEventListener('change', function (e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(reader.result);
        if (!parsed || !Array.isArray(parsed.leads) || !Array.isArray(parsed.jobs)) throw new Error('bad file');
        if (!confirm('Import ' + parsed.leads.length + ' leads and ' + parsed.jobs.length + ' jobs? This replaces the current data.')) return;
        save(parsed); renderAll(); alert('Import complete.');
      } catch (err) { alert('That file could not be imported. It must be a JSON export from this app.'); }
      e.target.value = '';
    };
    reader.readAsText(file);
  });
  $('resetBtn').addEventListener('click', function () {
    if (!confirm('Clear the sample data? Your own (non-sample) leads and jobs will be kept.')) return;
    state.leads = state.leads.filter(function (l) { return !l.isSample; });
    state.jobs = state.jobs.filter(function (j) { return !j.isSample; });
    save(); renderAll();
  });

  renderAll();
})();
