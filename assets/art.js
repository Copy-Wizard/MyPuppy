/* MyPuppy artwork: the gremlins, the puppy and its room, drawn as SVG. Used by the app and the homepage.
   Everything is original. One light from the top left, thick dark outlines, sticker style. */
(function () {
  const K = '#0B2C25';
  const O = `stroke="${K}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  let uid = 0;

  /* ---------- faces, shared by every gremlin ---------- */
  const teeth = (x, y, n, w, h) => {
    let d = '';
    for (let i = 0; i < n; i++) d += `M${x + i * w} ${y}l${w / 2} ${h}l${w / 2} ${-h}z`;
    return `<path d="${d}" fill="#fff" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/>`;
  };
  /* moods: wild, hit, smug, grumpy, calm, asleep */
  function eyes(m, x1, x2, y, lid) {
    const one = (x, s) => {
      if (m === 'asleep') return `<path d="M${x - 13} ${y}q13 12 26 0" fill="none" ${O}/>`;
      if (m === 'hit') return `<path d="M${x - 10} ${y - 9}l20 18m0-18l-20 18" fill="none" ${O}/>`;
      const px = x + (m === 'smug' ? 6 * s : 2), py = m === 'calm' ? y : y + 3, r = m === 'calm' ? 9 : 7;
      return `<circle cx="${x}" cy="${y}" r="17" fill="#fff" ${O}/><circle cx="${px}" cy="${py}" r="${r}" fill="${K}"/><circle cx="${px - 3}" cy="${py - 3}" r="3" fill="#fff"/>` +
        (m === 'smug' || m === 'grumpy' ? `<path d="M${x - 17} ${y}a17 17 0 0 1 34 0z" fill="${lid}" ${O}/>` : '');
    };
    const brow = m === 'wild' || m === 'grumpy' ? `<path d="M${x1 - 22} ${y - 26}l32 14M${x2 + 22} ${y - 26}l-32 14" fill="none" stroke="${K}" stroke-width="7" stroke-linecap="round"/>` : '';
    return one(x1, 1) + one(x2, -1) + brow;
  }
  function mouth(m, cx, y, s, howl) {
    const g = (p) => `<g transform="translate(${cx} ${y}) scale(${s})">${p}</g>`;
    if (m === 'wild' && howl) return g(`<ellipse cx="0" cy="24" rx="30" ry="35" fill="#4A1840" ${O}/><path d="M-20 44q20-18 40 0q-8 14-20 14t-20-14z" fill="#F58A84"/>`);
    if (m === 'wild') return g(`<path d="M-64 0q64-20 128 0q-4 62-64 62t-64-62z" fill="#7A1F2B" ${O}/><path d="M-34 44q34-22 68 0q-14 18-34 18t-34-18z" fill="#F58A84"/>${teeth(-58, -2, 8, 14.4, 19)}${teeth(-38, 54, 5, 15, -15)}`);
    if (m === 'hit') return g(`<ellipse cx="0" cy="24" rx="25" ry="21" fill="#7A1F2B" ${O}/><ellipse cx="0" cy="35" rx="14" ry="8" fill="#F58A84"/>`);
    if (m === 'smug') return g(`<path d="M-46 10q50 34 98-8q-6 42-46 42t-52-34z" fill="#fff" ${O}/><path d="M-26 22v14M-8 27v15M11 27v15M30 20v16" stroke="${K}" stroke-width="3"/>`);
    if (m === 'grumpy') return g(`<path d="M-38 30q38-24 76 0" fill="none" ${O}/>${teeth(-24, 21, 2, 12, 12)}`);
    if (m === 'calm') return g(`<path d="M-34 12q34 32 68 0" fill="none" ${O}/>${teeth(-18, 23, 1, 11, 11)}`);
    return g(`<ellipse cx="0" cy="20" rx="12" ry="9" fill="#7A1F2B" ${O}/>`);
  }
  const cheeks = (m, x1, x2, y) => m === 'wild' ? '' : `<circle cx="${x1}" cy="${y}" r="11" fill="#F58A84" opacity=".55"/><circle cx="${x2}" cy="${y}" r="11" fill="#F58A84" opacity=".55"/>`;
  /* striped nightcap for a tamed gremlin; dy moves it to the top of each head */
  const cap = (dy) => `<g transform="translate(0 ${dy})"><path d="M94 46Q118-4 178 22Q160 36 164 52z" fill="#8E7BD0"/><path d="M112 26l12 20M140 16l6 28" stroke="#D9F25B" stroke-width="9"/><path d="M94 46Q118-4 178 22Q160 36 164 52z" fill="none" ${O}/><circle cx="180" cy="24" r="12" fill="#D9F25B" ${O}/><path d="M80 58q50-26 102 0" fill="none" stroke="${K}" stroke-width="22" stroke-linecap="round"/><path d="M80 58q50-26 102 0" fill="none" stroke="#B9ABEB" stroke-width="12" stroke-linecap="round"/></g>`;
  const zz = `<g class="zz" font-family="Manrope,Arial,sans-serif" font-weight="800" fill="#D9F25B" stroke="${K}" stroke-width="5" paint-order="stroke"><text x="206" y="58" font-size="32">z</text><text x="228" y="32" font-size="24">z</text></g>`;

  const ROO = 'M130 30C74 30 44 72 46 122c2 48 34 74 84 74s82-26 84-74c2-50-28-92-84-92z';
  const EGG = 'M130 36C66 36 34 84 36 140c2 54 38 82 94 82s92-28 94-82c2-56-30-104-94-104z';
  const shade = `<path d="M200 60q44 90-40 160h80V60z" fill="${K}" opacity=".1"/><path d="M62 74q16-24 44-30" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/>`;
  const feet = (c) => `<rect x="66" y="204" width="44" height="32" rx="14" fill="${c}" ${O}/><rect x="150" y="204" width="44" height="32" rx="14" fill="${c}" ${O}/><path d="M80 226v8M94 226v8M164 226v8M178 226v8" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`;

  const BODY = {
    shark(m, id) {
      const s = m === 'asleep';
      return `<path d="M216 172q36-6 38-40q-26 4-40 20z" fill="#5E9FB4" ${O}/>${s ? '' : `<path d="M106 48Q112 8 158 4Q144 28 158 50z" fill="#5E9FB4" ${O}/>`}${feet('#5E9FB4')}
      <path d="${EGG}" fill="url(#${id})"/><g clip-path="url(#${id}c)"><ellipse cx="130" cy="196" rx="84" ry="62" fill="#F2FAFA"/>${shade}</g><path d="${EGG}" fill="none" ${O}/>
      <path d="M40 150q-30 10-32 38q26 0 38-14zM220 150q0 18 14 30" fill="#5E9FB4" ${O}/>${cheeks(m, 68, 192, 138)}${eyes(m, 94, 166, 102, '#5E9FB4')}${mouth(m, 130, 136, 1)}${s ? cap(0) + zz : ''}`;
    },
    puddle(m, id) {
      const s = m === 'asleep', w = { wild: 1.15, hit: 1.05, smug: 1.1, grumpy: .9, calm: .7, asleep: .5 }[m];
      const D = 'M130 14C176 66 208 106 208 150a78 74 0 0 1-156 0C52 106 84 66 130 14z';
      return `<g transform="translate(130 222) scale(${w} 1)"><path d="M-104 4q-10-20 28-20q14-12 48-8q34-12 66 3q50-3 48 21q0 20-94 20T-104 4z" fill="#F2C94C" ${O}/><path d="M-70-2q20-8 44-6" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".7"/></g>
      <path d="${D}" fill="url(#${id})"/><g clip-path="url(#${id}c)"><path d="M182 90q34 70-30 140h70V90z" fill="${K}" opacity=".1"/><path d="M92 84q10-20 24-38" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".75"/></g><path d="${D}" fill="none" ${O}/>
      <path d="M54 130q76-34 152 0q6 38-36 38q-24 0-40-20q-16 20-40 20q-42 0-36-38z" fill="${s ? '#48605A' : K}"/><path d="M204 136q22-6 32-22M206 144q20 4 34-2" fill="none" ${O}/>
      ${eyes(m, 98, 162, 140, K).replace(/stroke="#0B2C25" stroke-width="5"/g, m === 'asleep' || m === 'hit' ? 'stroke="#fff" stroke-width="5"' : 'stroke="#0B2C25" stroke-width="5"')}${mouth(m, 130, 174, .52)}${s ? cap(-14) + zz : ''}`;
    },
    howler(m, id) {
      const s = m === 'asleep';
      const F = 'M130 38l14-12l8 16l18-6l2 19l20 2l-4 19l18 9l-9 17l15 13l-13 14l11 16l-16 10l6 19l-19 5l0 19l-19-1l-6 17l-17-7l-9 15l-9-15l-17 7l-6-17l-19 1l0-19l-19-5l6-19l-16-10l11-16l-13-14l15-13l-9-17l18-9l-4-19l20-2l2-19l18 6l8-16z';
      return `${feet('#7C69BE')}${s ? '' : `<path d="M78 66L58 18l46 24zM182 66l20-48l-46 24z" fill="#7C69BE" ${O}/><path d="M80 52l-8-18l18 10zM180 52l8-18l-18 10z" fill="#F4B6C2"/>`}
      <path d="${F}" fill="url(#${id})" ${O}/><g clip-path="url(#${id}c)">${shade}<ellipse cx="130" cy="188" rx="52" ry="42" fill="#C9BDF0"/></g><path d="${F}" fill="none" ${O}/>
      ${m === 'wild' ? '<path class="tear" d="M70 122q-8 16 0 24q10-6 0-24zM190 122q8 16 0 24q-10-6 0-24z" fill="#BDE7F5" stroke="#0B2C25" stroke-width="3"/>' : ''}${cheeks(m, 72, 188, 142)}
      ${m === 'wild' ? `<path d="M82 104q14-14 28 0M150 104q14-14 28 0" fill="none" ${O}/>` : eyes(m, 98, 162, 108, '#7C69BE')}${mouth(m, 130, m === 'wild' ? 124 : 142, .85, true)}${s ? cap(-2) + zz : ''}`;
    },
    escape(m, id) {
      const s = m === 'asleep', bars = m === 'wild' || m === 'smug' || m === 'hit' || m === 'grumpy';
      return `${feet('#E58A3C')}<path d="${EGG}" fill="url(#${id})"/><g clip-path="url(#${id}c)"><path d="M20 166h220M20 194h220M20 222h220" stroke="#fff" stroke-width="13"/>${shade}</g><path d="${EGG}" fill="none" ${O}/>
      ${cheeks(m, 70, 190, 134)}${eyes(m, 98, 162, 100, '#E58A3C')}${mouth(m, 130, 130, .5)}
      ${bars ? `<path d="M22 24v208M60 24v208M200 24v208M238 24v208M18 26h224M18 230h224" stroke="${K}" stroke-width="15" stroke-linecap="round" fill="none"/><path d="M22 24v208M60 24v208M200 24v208M238 24v208M18 26h224M18 230h224" stroke="#D5E0DB" stroke-width="6" stroke-linecap="round" fill="none"/><rect x="43" y="146" width="34" height="26" rx="12" fill="#F6A25C" ${O}/><rect x="183" y="146" width="34" height="26" rx="12" fill="#F6A25C" ${O}/>` : ''}
      ${m === 'calm' || s ? `<path d="M22 196q108-34 216 0q10 44-14 48H36q-24-4-14-48z" fill="#4FB38E" ${O}/><path d="M30 214q100-30 200 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>` : ''}${s ? cap(0) + zz : ''}`;
    },
    sock(m, id) {
      const s = m === 'asleep';
      const hat = `<path d="M80 66Q74 2 130-6Q176-12 212 6q16 8 10 24q-6 12-26 8q-20-4-16 28z" fill="#F0704F"/><path d="M80 34q50-14 98 4M92 12q40-16 84-2M206 4l-10 34" fill="none" stroke="#fff" stroke-width="9"/><path d="M80 66Q74 2 130-6Q176-12 212 6q16 8 10 24q-6 12-26 8q-20-4-16 28z" fill="none" ${O}/><path d="M76 68q54-22 108 0" fill="none" stroke="${K}" stroke-width="22" stroke-linecap="round"/><path d="M76 68q54-22 108 0" fill="none" stroke="#FFD9CC" stroke-width="12" stroke-linecap="round"/>`;
      return `${feet('#5BA863')}<path d="M52 92q-34-2-36-34q30-2 48 16zM208 92q34-2 36-34q-30-2-48 16z" fill="#5BA863" ${O}/>
      <path d="${EGG}" fill="url(#${id})"/><g clip-path="url(#${id}c)"><ellipse cx="130" cy="198" rx="66" ry="52" fill="#DDF3D6"/>${shade}</g><path d="${EGG}" fill="none" ${O}/>
      ${cheeks(m, 68, 192, 142)}${eyes(m, 96, 164, 110, '#5BA863')}${mouth(m, 130, 142, .72)}
      ${m === 'wild' || m === 'smug' ? `<path d="M196 168q24-8 26 12v26q0 12 14 14q10 4 6 14h-24q-20-2-20-24v-20q-10-10-2-22z" fill="#D9F25B" ${O}/><path d="M200 180h22" stroke="${K}" stroke-width="4"/>` : ''}${s ? cap(4) + zz : hat}`;
    },
    kanga(m, id) {
      const s = m === 'asleep', up = m === 'wild' || m === 'smug';
      const spring = (x) => `<path d="M${x - 16} 196l32 7l-32 8l32 8l-32 8" fill="none" stroke="${K}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/><path d="M${x - 16} 196l32 7l-32 8l32 8l-32 8" fill="none" stroke="#D5E0DB" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><rect x="${x - 26}" y="226" width="52" height="16" rx="8" fill="#C98645" ${O}/>`;
      const B = up ? ROO : EGG;
      const dy = up ? -10 : 0;
      return `${up ? spring(92) + spring(168) : `<ellipse cx="82" cy="226" rx="44" ry="15" fill="#C98645" ${O}/><ellipse cx="178" cy="226" rx="44" ry="15" fill="#C98645" ${O}/>`}
      ${s ? '' : `<path d="M94 ${54 + dy}Q62 -8 78 -12Q112 -10 116 ${46 + dy}zM166 ${54 + dy}Q198 -8 182 -12Q148 -10 144 ${46 + dy}z" fill="#D79A5B" ${O}/><path d="M96 ${36 + dy}Q80 4 84 2Q100 8 106 ${34 + dy}zM164 ${36 + dy}Q180 4 176 2Q160 8 154 ${34 + dy}z" fill="#F4B6C2"/>`}
      <path d="${B}" fill="url(#${id})"/><g clip-path="url(#${id}c)"><ellipse cx="130" cy="${186 + dy}" rx="60" ry="44" fill="#FBE7C6"/>${shade}</g><path d="${B}" fill="none" ${O}/>${up ? '' : `<path d="M92 188q38 22 76 0" fill="none" ${O}/>`}
      ${cheeks(m, 70, 190, 132 + dy)}${eyes(m, 98, 162, 98 + dy, '#C98645')}${mouth(m, 130, 128 + dy, .66)}${s ? cap(0) + zz : ''}`;
    }
  };
  const TONE = { shark: ['#9AD0DE', '#5E9FB4'], puddle: ['#FFEFA3', '#F2C94C'], howler: ['#B6A6EA', '#8E7BD0'], escape: ['#FBC08A', '#EE8F3F'], sock: ['#A5DB9F', '#6CBB73'], kanga: ['#F2C68C', '#D79A5B'] };
  const CLIP = { howler: 'M130 38l14-12l8 16l18-6l2 19l20 2l-4 19l18 9l-9 17l15 13l-13 14l11 16l-16 10l6 19l-19 5l0 19l-19-1l-6 17l-17-7l-9 15l-9-15l-17 7l-6-17l-19 1l0-19l-19-5l6-19l-16-10l11-16l-13-14l15-13l-9-17l18-9l-4-19l20-2l2-19l18 6l8-16z', puddle: 'M130 14C176 66 208 106 208 150a78 74 0 0 1-156 0C52 106 84 66 130 14z' };
  const MOODS = { wild: 'causing trouble', hit: 'surprised', smug: 'smug', grumpy: 'grumpy', calm: 'calm', asleep: 'asleep in a nightcap' };

  function gremlin(id, mood, cls, name) {
    const u = 'g' + (++uid), t = TONE[id], m = mood || 'wild';
    return `<svg viewBox="0 -14 260 264" class="gr ${cls || ''}" ${name ? `role="img" aria-label="${name}, ${MOODS[m]}"` : 'aria-hidden="true"'}><defs><linearGradient id="${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t[0]}"/><stop offset="1" stop-color="${t[1]}"/></linearGradient><clipPath id="${u}c"><path d="${id === 'kanga' && (m === 'wild' || m === 'smug') ? ROO : CLIP[id] || EGG}"/></clipPath></defs><ellipse cx="130" cy="240" rx="92" ry="8" fill="${K}" opacity=".22"/>${BODY[id](m, u)}</svg>`;
  }

  /* ---------- the puppy ---------- */
  const COATS = {
    golden: { b: '#F4D3A0', d: '#E3B473', e: '#C98645', p: '#C98645', c: '#FFF3DF', n: 'Golden' },
    brown: { b: '#B87B4B', d: '#9A6238', e: '#7A4A28', p: '#8A5630', c: '#F4DDBE', n: 'Brown' },
    black: { b: '#50565C', d: '#3C4247', e: '#2C3136', p: '#363B40', c: '#D9DEE0', n: 'Black' },
    white: { b: '#FBF7EF', d: '#E6DFD0', e: '#E3D2B5', p: '#EFE2CB', c: '#FFFFFF', n: 'White' },
    grey: { b: '#A9B4BC', d: '#8D99A2', e: '#6E7A84', p: '#7C8892', c: '#F1F4F5', n: 'Grey' },
    patchy: { b: '#FBF7EF', d: '#E6DFD0', e: '#7A4A28', p: '#B87B4B', c: '#FFFFFF', n: 'Patchy' }
  };
  const TOY = `<path d="M106 156q44 16 88 0" stroke="${K}" stroke-width="22" stroke-linecap="round" fill="none"/><path d="M106 156q44 16 88 0" stroke="#4FB38E" stroke-width="13" stroke-linecap="round" fill="none"/><path d="M124 156l7 11M145 159l7 11M167 157l7 11" stroke="#fff" stroke-width="4"/><circle cx="98" cy="154" r="14" fill="#4FB38E" ${O}/><circle cx="202" cy="154" r="14" fill="#4FB38E" ${O}/>`;
  const BALL = `<circle cx="150" cy="158" r="21" fill="#D9F25B" ${O}/><path d="M136 144q12 14 2 30M164 144q-12 14-2 30" fill="none" stroke="#fff" stroke-width="4"/>`;
  function head(c, o) {
    const shut = o.eyes === 'shut', m = o.mouth || 'smile';
    const ear = o.ears === 'pointy'
      ? `<g class="earL"><path d="M84 84L72 14Q120 20 136 48z" fill="${c.e}" ${O}/><path d="M92 66L86 32Q108 38 116 50z" fill="#F4B6C2"/></g><g class="earR"><path d="M216 84L228 14Q180 20 164 48z" fill="${c.e}" ${O}/><path d="M208 66L214 32Q192 38 184 50z" fill="#F4B6C2"/></g>`
      : '';
    const flop = o.ears === 'pointy' ? '' : `<g class="earL"><path d="M96 52Q46 40 42 106q0 42 26 46q26-12 32-70z" fill="${c.e}" ${O}/></g><g class="earR"><path d="M204 52Q254 40 258 106q0 42-26 46q-26-12-32-70z" fill="${c.e}" ${O}/></g>`;
    const eye = shut ? `<path d="M110 102q12 11 24 0M166 102q12 11 24 0" fill="none" ${O}/>`
      : `<g class="eyes"><circle cx="122" cy="100" r="11" fill="${K}"/><circle cx="178" cy="100" r="11" fill="${K}"/><g class="glint"><circle cx="118.500" cy="96" r="4" fill="#fff"/><circle cx="174.500" cy="96" r="4" fill="#fff"/></g></g>`;
    const mo = {
      smile: `<path d="M150 132v8m0 0q-15 15-28 2m28-2q15 15 28 2" fill="none" ${O}/><path class="tongue" d="M141 148q9 5 18 0v15q-9 11-18 0z" fill="#F58A84" stroke="${K}" stroke-width="3.500"/>`,
      closed: `<path d="M150 132v8m0 0q-13 12-24 2m24-2q13 12 24 2" fill="none" ${O}/>`,
      yawn: `<ellipse cx="150" cy="157" rx="19" ry="21" fill="#7A1F2B" ${O}/><path d="M138 168q12-12 24 0q-6 9-12 9t-12-9z" fill="#F58A84"/>`,
      toy: TOY, ball: BALL
    }[m];
    return `<g class="head">${ear}<path d="M150 34c50 0 74 32 74 72s-28 72-74 72s-74-32-74-72s24-72 74-72z" fill="${c.b}" ${O}/><path d="M164 37q54 6 57 62q-26 16-48-4q-16-22-9-58z" fill="${c.p}"/><path d="M96 66q12-18 32-24" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".5"/><path d="M150 34c50 0 74 32 74 72s-28 72-74 72s-74-32-74-72s24-72 74-72z" fill="none" ${O}/>${flop}<ellipse cx="150" cy="140" rx="41" ry="30" fill="${c.c}"/><ellipse cx="150" cy="122" rx="15" ry="10" fill="${K}"/><ellipse cx="146" cy="119" rx="5" ry="2.500" fill="#fff" opacity=".7"/>${mo}${eye}<circle cx="96" cy="132" r="9" fill="#F58A84" opacity=".35"/><circle cx="204" cy="132" r="9" fill="#F58A84" opacity=".35"/></g>`;
  }
  const collar = (n) => `<path d="M98 170q52 34 104 0l5 17q-57 36-114 0z" fill="#F0704F" ${O}/><circle cx="150" cy="209" r="14" fill="#D9F25B" ${O}/>${n ? `<text x="150" y="215" text-anchor="middle" font-family="Manrope,Arial,sans-serif" font-weight="800" font-size="17" fill="${K}">${n}</text>` : `<path d="M145 209l4 4l7-8" fill="none" stroke="${K}" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>`}`;
  /* pose: sit or lie. mouth: smile, closed, yawn, toy, ball. eyes: open, shut. tamed: number on the collar tag */
  function puppy(o) {
    o = o || {};
    const c = COATS[o.coat] || COATS.golden;
    if (o.pose === 'lie') return `<svg viewBox="0 0 300 330" class="pup lie ${o.cls || ''}" aria-hidden="true"><ellipse cx="150" cy="314" rx="128" ry="10" fill="${K}" opacity=".2"/><g class="tail"><path d="M244 288q38 4 40-30q0-18-13-16q-10 4-8 18q0 12-22 10z" fill="${c.d}" ${O}/></g><path class="breath" d="M60 310q-22-66 44-88q88-26 138 18q28 28 18 58q-4 14-26 14H76q-12 0-16-2z" fill="${c.b}" ${O}/><path d="M176 310q-2-44 38-50q34 0 40 38q0 12-14 12z" fill="${c.d}" ${O}/><g transform="translate(-34 128)">${head(c, o)}</g><rect x="36" y="290" width="62" height="24" rx="12" fill="${c.b}" ${O}/><rect x="120" y="292" width="62" height="22" rx="11" fill="${c.b}" ${O}/></svg>`;
    return `<svg viewBox="0 0 300 330" class="pup sit ${o.cls || ''}" aria-hidden="true"><ellipse cx="150" cy="316" rx="106" ry="10" fill="${K}" opacity=".2"/><g class="tail"><path d="M206 284q50 0 58-50q2-22 17-18q13 6 5 34q-14 52-72 58z" fill="${c.d}" ${O}/></g><path class="breath" d="M150 150c-48 0-74 44-76 98c-2 42 22 64 76 64s78-22 76-64c-2-54-28-98-76-98z" fill="${c.b}" ${O}/><ellipse cx="150" cy="234" rx="35" ry="50" fill="${c.c}"/><path d="M92 312q-34 0-32-20q4-24 38-22q18 2 20 22zM208 312q34 0 32-20q-4-24-38-22q-18 2-20 22z" fill="${c.d}" ${O}/><rect x="112" y="240" width="34" height="74" rx="17" fill="${c.b}" ${O}/><rect x="154" y="240" width="34" height="74" rx="17" fill="${c.b}" ${O}/><path d="M124 304v8M134 304v8M166 304v8M176 304v8" stroke="${K}" stroke-width="3" stroke-linecap="round"/>${collar(o.tamed)}${head(c, o)}</svg>`;
  }
  /* head only, for small cues. what: idle, toy, nip, free, run, floor, jump */
  function cueArt(what, coat, ears) {
    const c = COATS[coat] || COATS.golden;
    const m = { idle: 'smile', toy: 'toy', nip: 'closed', free: 'smile', run: 'toy', floor: 'smile', jump: 'smile' }[what] || 'smile';
    const hand = what === 'nip' ? `<g transform="translate(150 34)"><path d="M150 102H92q-26-4-38 8q-10 12 4 17h32l-6 15q0 12 14 10l52-6z" fill="#F7B79A" ${O}/><path d="M-16 106l7 14l7-14zM2 106l7 14l7-14z" fill="#fff" stroke="${K}" stroke-width="2.500"/></g>` : '';
    const extra = what === 'free' ? `<g transform="translate(0 40) scale(1)">${TOY}</g>` : what === 'jump' ? `<path d="M60 214v-28m-16 14l16-16l16 16M240 214v-28m-16 14l16-16l16 16" fill="none" stroke="#F0704F" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>` : what === 'floor' ? `<path d="M52 208h196" stroke="#4FB38E" stroke-width="13" stroke-linecap="round"/>` : '';
    return `<svg viewBox="20 6 270 218" aria-hidden="true">${head(c, { mouth: m, ears: ears })}${hand}${extra}</svg>`;
  }

  /* ---------- the room: sky follows the clock; frames fill with tamed gremlins ---------- */
  function room(hour, frames) {
    const n = hour < 6 || hour >= 20, dusk = hour >= 17 && hour < 20, dawn = hour >= 6 && hour < 9;
    const sky = n ? ['#15224B', '#34487F'] : dusk ? ['#F59B6B', '#FAD79A'] : dawn ? ['#F9C9A5', '#BFE5EE'] : ['#8CD0EE', '#DDF3F4'];
    const wall = n ? '#1B5548' : dusk ? '#E9C9A0' : '#A9DCC9', floor = n ? '#7A5230' : '#D9A067', plank = n ? '#5F3E23' : '#C08850';
    const stars = n ? '<g fill="#fff">' + [[262, 62], [292, 48], [330, 74], [352, 52], [278, 98], [344, 108]].map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="2.500"/>`).join('') + '</g>' : '';
    const orb = n ? '<circle cx="318" cy="92" r="20" fill="#FFF6D0"/><circle cx="327" cy="86" r="17" fill="#22346A"/>' : `<circle cx="${dusk || dawn ? 300 : 332}" cy="${dusk || dawn ? 118 : 70}" r="21" fill="#FFE27A"/>`;
    const cloud = n ? '' : '<g class="cloud" fill="#fff" opacity=".9"><ellipse cx="276" cy="84" rx="20" ry="9"/><ellipse cx="288" cy="77" rx="13" ry="10"/></g>';
    const pic = (x, y, g) => `<g transform="translate(${x} ${y}) scale(.93)"><rect width="58" height="58" rx="7" fill="${g ? '#FFF6E2' : 'rgba(255,255,255,.28)'}" ${O}/>${g ? `<svg x="5" y="5" width="48" height="48" viewBox="0 -14 260 264">${gremlin(g, 'asleep').replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>` : `<path d="M22 24q0-9 8-9t8 8q0 6-8 9v5M30 45v1" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round" opacity=".35"/>`}</g>`;
    const f = frames || [];
    return `<svg viewBox="0 0 440 400" preserveAspectRatio="xMidYMax slice" class="room" aria-hidden="true"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>
    <rect width="440" height="400" fill="${wall}"/><path d="M0 0h440v14H0z" fill="${K}" opacity=".08"/>
    <rect x="238" y="28" width="142" height="124" rx="10" fill="url(#sky)"/>${stars}${orb}${cloud}<path d="M238 128q40-26 76-6q34-16 66 4v18q0 8-8 8H246q-8 0-8-8z" fill="${n ? '#1F4A3A' : '#6CBB73'}"/><rect x="238" y="28" width="142" height="124" rx="10" fill="none" stroke="${n ? '#E9DFC9' : '#fff'}" stroke-width="10"/><path d="M309 30v120M240 88h138" stroke="${n ? '#E9DFC9' : '#fff'}" stroke-width="6"/><rect x="228" y="150" width="162" height="12" rx="6" fill="${n ? '#E9DFC9' : '#fff'}"/>
    ${pic(51, 76, f[0])}${pic(112, 76, f[1])}${pic(173, 76, f[2])}${pic(51, 137, f[3])}${pic(112, 137, f[4])}${pic(173, 137, f[5])}
    <rect y="286" width="440" height="114" fill="${floor}"/><path d="M0 286h440" stroke="#fff" stroke-width="10" opacity="${n ? .25 : .7}"/><path d="M0 326h440M0 366h440M70 290v36M210 326v40M330 290v36M120 366v34M300 366v34" stroke="${plank}" stroke-width="3"/>
    <ellipse cx="206" cy="362" rx="178" ry="30" fill="#1C6B5E"/><ellipse cx="206" cy="359" rx="150" ry="22" fill="none" stroke="#D9F25B" stroke-width="5" stroke-dasharray="14 12"/></svg>`;
  }

  const S = (p, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w || 2.2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const icons = {
    back: S('<path d="M15 5l-7 7l7 7"/>', 2.6), close: S('<path d="M6 6l12 12M18 6L6 18"/>', 2.6), lock: S('<rect x="5" y="11" width="14" height="9" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    on: S('<path d="M4 9.500v5h3.500L12 18.500V5.500L7.500 9.500zM15.500 9q2.500 3 0 6M18.500 6.500q5 5.500 0 11"/>'), off: S('<path d="M4 9.500v5h3.500L12 18.500V5.500L7.500 9.500zM16 9.500l5 5m0-5l-5 5"/>'),
    home: S('<path d="M4 11l8-7l8 7v8a1 1 0 0 1-1 1h-4.500v-6h-5v6H5a1 1 0 0 1-1-1z"/>'), grem: S('<path d="M6 9L4.500 3.500L10 6h4l5.500-2.500L18 9q2 3 1 6q-2 5-7 5t-7-5q-1-3 1-6zM9.500 12v.500M14.500 12v.500M9.500 16q2.500 1.500 5 0"/>'),
    school: S('<path d="M12 5L2.500 9.500L12 14l9.500-4.500zM6.500 11.500V16q5.500 4 11 0v-4.500M21.500 9.500V15"/>'), me: S('<rect x="4.500" y="3" width="15" height="18" rx="3"/><circle cx="12" cy="10" r="3"/><path d="M8 17q4-3.500 8 0"/>'),
    paw: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><ellipse cx="12" cy="16" rx="5.200" ry="4.400"/><circle cx="5.500" cy="10.500" r="2.200"/><circle cx="9.700" cy="6.500" r="2.300"/><circle cx="14.300" cy="6.500" r="2.300"/><circle cx="18.500" cy="10.500" r="2.200"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.500l2.900 6.100l6.600.900l-4.800 4.600l1.200 6.600L12 17.500l-5.900 3.200l1.200-6.600L2.500 9.500l6.600-.900z"/></svg>',
    ball: '<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19" fill="#D9F25B" stroke="#0B2C25" stroke-width="3"/><path d="M10 9q12 13 0 26M34 9q-12 13 0 26" fill="none" stroke="#fff" stroke-width="3"/></svg>',
    good: '<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="22" fill="#D9F25B"/><path d="M12 23l7 7l14-15" fill="none" stroke="#0C3B30" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    bad: '<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="22" fill="#F0704F"/><path d="M16 14v16M28 14v16" stroke="#2B0B02" stroke-width="6" stroke-linecap="round"/></svg>',
    one: '<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="22" fill="#fff"/><path d="M13 31q-3-11 5-16l13-2q0 13-6 17t-12 1z" fill="#0C3B30"/></svg>'
  };

  window.Art = { gremlin, puppy, cueArt, room, icons, COATS, K };
})();
