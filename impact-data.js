/* Project Impact — sample messaging data (test version, no real people)
   Both the kid screen (kid.html) and the staff Messages tab (a/index.html)
   read from this one file. Change it here and both screens change.        */

window.IMPACT = {

  kid: {
    id:      'PI-1001',
    name:    'Jordan C.',
    first:   'Jordan',
    dob:     '04/18/2012',
    age:     14,
    program: 'PACE',
    bed:     '1A',
    cm:      'Ms. Reed',
    code:    'J7K2M9'   /* what their badge QR holds. Staff set and reset this. */
  },

  /* who this kid is allowed to message. Set by staff from the DCS-approved list. */
  contacts: [
    { id:'mom',  name:'Mom',      person:'Ms. Carter', relation:'Mom',          kind:'family',
      messaging:true, approvedBy:'DCS caseworker', online:true,  tint:'#8fb3e8' },
    { id:'gma',  name:'Grandma',  person:'Ms. Hill',   relation:'Grandma',      kind:'family',
      messaging:true, approvedBy:'DCS caseworker', online:false, tint:'#e2a6a6' },
    { id:'reed', name:'Ms. Reed', person:'Ms. Reed',   relation:'Case manager', kind:'staff',
      messaging:true, approvedBy:'Program', online:true,  tint:'#8fd0b4' },
    { id:'kim',  name:'Ms. Kim',  person:'Ms. Kim',    relation:'Staff on duty',kind:'staff',
      messaging:true, approvedBy:'Program', online:true,  tint:'#c3a6e2' }
  ],

  /* from: 'kid' | 'contact' | 'staff'   —  nothing is ever deleted, only flagged or hidden */
  threads: {
    mom: [
      { from:'kid',     who:'Jordan',           when:'Yesterday 6:12 PM',
        text:'Can you bring my blue hoodie Saturday?', flagged:false },
      { from:'staff',   who:'Ms. Kim (staff)',  when:'Yesterday 6:40 PM',
        text:'Jordan had a great week at school.', flagged:false },
      { from:'contact', who:'Ms. Carter (Mom)', when:'Today 1:12 PM',
        text:'Yes! See you Saturday. Proud of you.', flagged:false }
    ],
    gma: [
      { from:'contact', who:'Ms. Hill (Grandma)', when:'Today 11:04 AM',
        text:'Sent a photo', photo:true, flagged:false }
    ],
    reed: [
      { from:'contact', who:'Ms. Reed', when:'Today 9:30 AM',
        text:'See you at our meeting Thursday.', flagged:false }
    ],
    kim: [
      { from:'contact', who:'Ms. Kim', when:'Today 4:45 PM',
        text:'Great job at practice today!', flagged:false }
    ]
  },

  hours: '7:00 AM to 9:00 PM',

  /* drawn faces, so no real photos sit in the repo */
  avatar: function (seed, ring) {
    var SKIN = ['#f0c8a0','#d99b6c','#8d5524','#c68642','#e8b887'],
        HAIR = ['#2f2a26','#5a3b22','#8c6239','#1f1b18','#6b4423'],
        BG   = ['#dbe7ff','#ffe3e3','#e3f6e8','#f2e6ff','#fff0d9','#e0f4ff'],
        s = 0, i;
    for (i = 0; i < seed.length; i++) s += seed.charCodeAt(i);
    var sk = SKIN[s % SKIN.length], ha = HAIR[(s >> 1) % HAIR.length], bg = BG[(s >> 2) % BG.length];
    return '<svg viewBox="0 0 64 64" role="img" aria-label="' + seed + '">' +
      '<circle cx="32" cy="32" r="32" fill="' + bg + '"/>' +
      '<circle cx="32" cy="27" r="13" fill="' + sk + '"/>' +
      '<path d="M19 25a13 13 0 0126 0c0-9-5-13-13-13s-13 4-13 13z" fill="' + ha + '"/>' +
      '<circle cx="27" cy="27" r="1.9" fill="#2b2b2b"/><circle cx="37" cy="27" r="1.9" fill="#2b2b2b"/>' +
      '<path d="M27 33.5a6 6 0 0010 0" stroke="#2b2b2b" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
      '<path d="M12 64c2-12 10-18 20-18s18 6 20 18z" fill="' + (ring || '#9fb4d6') + '"/>' +
      '</svg>';
  }
};

/* Messages typed in the preview are kept in this browser only, so a message
   staff send on the staff screen shows up on the kid screen too. No server yet. */
(function () {
  var KEY = 'impact-messages-v1';

  window.IMPACT.saved = function () {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; }
  };

  window.IMPACT.addMessage = function (threadId, msg) {
    if (!window.IMPACT.threads[threadId]) window.IMPACT.threads[threadId] = [];
    window.IMPACT.threads[threadId].push(msg);
    try {
      var all = window.IMPACT.saved();
      (all[threadId] = all[threadId] || []).push(msg);
      localStorage.setItem(KEY, JSON.stringify(all));
    } catch (e) { /* private window, or storage off: the message still shows on this page */ }
    return msg;
  };

  window.IMPACT.clearSent = function () {
    try { localStorage.removeItem(KEY); } catch (e) {}
  };

  window.IMPACT.now = function () {
    var d = new Date(), h = d.getHours(), m = d.getMinutes();
    return 'Today ' + ((h % 12) || 12) + ':' + (m < 10 ? '0' : '') + m + ' ' + (h < 12 ? 'AM' : 'PM');
  };

  /* fold anything sent earlier back into the threads */
  var all = window.IMPACT.saved();
  Object.keys(all).forEach(function (id) {
    if (!window.IMPACT.threads[id]) window.IMPACT.threads[id] = [];
    all[id].forEach(function (m) { window.IMPACT.threads[id].push(m); });
  });
})();

/* Badge sign-in. The QR on a kid's badge holds their code, nothing else —
   so a lost badge is cancelled by changing the code here, not by reprinting
   anything clever. Staff reset it from the kid's chart. */
window.IMPACT.signIn = function (scanned) {
  var v = String(scanned || '').trim().toUpperCase();
  /* a badge may encode the bare code or a full link ending in ?code=XXXX */
  var m = v.match(/CODE=([A-Z0-9-]+)/);
  if (m) v = m[1];
  return v && v === window.IMPACT.kid.code.toUpperCase() ? window.IMPACT.kid : null;
};
