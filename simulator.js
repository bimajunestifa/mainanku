document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('simForm');
  const startF = document.getElementById('startFollowers');
  const postsPerWeek = document.getElementById('postsPerWeek');
  const engagementRate = document.getElementById('engagementRate');
  const hashtagQuality = document.getElementById('hashtagQuality');
  const hqVal = document.getElementById('hqVal');
  const weeksInput = document.getElementById('weeks');
  const results = document.getElementById('results');
  const finalFollowersEl = document.getElementById('finalFollowers');
  const gainEl = document.getElementById('gain');
  const resetBtn = document.getElementById('resetBtn');
  const canvas = document.getElementById('chart');
  const ctx = canvas.getContext('2d');

  function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const styleW = canvas.clientWidth;
    const styleH = canvas.clientHeight || 300;
    canvas.width = Math.floor(styleW * dpr);
    canvas.height = Math.floor(styleH * dpr);
    canvas.style.width = styleW + 'px';
    canvas.style.height = styleH + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  hashtagQuality.addEventListener('input', () => {
    hqVal.textContent = hashtagQuality.value;
  });

  function simulate(start, posts, engagementPct, hq, weeks) {
    // Model sederhana:
    // setiap minggu, reach per post = followers * (0.02 * (engagementPct/3)) * (1 + (hq - 5)/20)
    // newFollowers = reachPerPost * posts * growthFactor
    // growthFactor adalah fraksi kecil untuk mengkonversi reach->follower (mis. 0.02)
    let data = [];
    let followers = start;
    const baseEngage = Math.max(0.1, engagementPct) / 100; // convert to 0.x
    const hqFactor = 1 + ((hq - 5) / 20);

    for (let w = 0; w <= weeks; w++) {
      data.push(Math.round(followers));
      // compute for next week
      const reachPerPost = followers * (0.02 * (baseEngage / 0.03)) * hqFactor; // scaled
      const reach = reachPerPost * Math.max(0, posts);
      // conversion rate from reach->new follower
      const conv = 0.015 + (baseEngage * 0.05); // small
      // add some randomness but bounded
      const noise = (Math.random() - 0.5) * 0.1; // +-5%
      const newFollowers = Math.max(0, Math.round((reach * conv) * (1 + noise)));
      followers += newFollowers;
    }
    return data;
  }

  function drawChart(points) {
    resizeCanvas();
    const w = canvas.width / (window.devicePixelRatio || 1);
    const h = canvas.height / (window.devicePixelRatio || 1);
    ctx.clearRect(0, 0, w, h);

    const padding = { l: 40, r: 20, t: 20, b: 30 };
    const plotW = w - padding.l - padding.r;
    const plotH = h - padding.t - padding.b;

    // axes
    ctx.strokeStyle = '#9aa4b2';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding.l, padding.t);
    ctx.lineTo(padding.l, padding.t + plotH);
    ctx.lineTo(padding.l + plotW, padding.t + plotH);
    ctx.stroke();

    // find bounds
    const maxVal = Math.max(...points);
    const minVal = Math.min(...points);

    // grid lines and y labels
    const yTicks = 4;
    ctx.fillStyle = '#9aa4b2';
    ctx.font = '12px sans-serif';
    for (let i = 0; i <= yTicks; i++) {
      const y = padding.t + (plotH * i) / yTicks;
      const val = Math.round(maxVal - ((maxVal - minVal) * i) / yTicks);
      ctx.beginPath();
      ctx.moveTo(padding.l, y);
      ctx.lineTo(padding.l + plotW, y);
      ctx.strokeStyle = 'rgba(154,164,178,0.08)';
      ctx.stroke();
      ctx.fillStyle = '#9aa4b2';
      ctx.fillText(val.toLocaleString(), 6, y + 4);
    }

    // x labels (weeks)
    ctx.fillStyle = '#9aa4b2';
    const stepX = plotW / Math.max(1, (points.length - 1));
    for (let i = 0; i < points.length; i++) {
      if (i % Math.ceil(points.length / 8) === 0 || i === points.length - 1) {
        const x = padding.l + i * stepX;
        ctx.fillText(i + 'w', x - 6, padding.t + plotH + 18);
      }
    }

    // line
    ctx.beginPath();
    for (let i = 0; i < points.length; i++) {
      const x = padding.l + i * stepX;
      const norm = (points[i] - minVal) / Math.max(1, (maxVal - minVal));
      const y = padding.t + plotH - norm * plotH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 2;
    ctx.stroke();

    // fill area
    ctx.lineTo(padding.l + plotW, padding.t + plotH);
    ctx.lineTo(padding.l, padding.t + plotH);
    ctx.closePath();
    ctx.fillStyle = 'rgba(6,182,212,0.12)';
    ctx.fill();
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const start = Number(startF.value) || 0;
    const posts = Number(postsPerWeek.value) || 0;
    const engage = Number(engagementRate.value) || 0;
    const hq = Number(hashtagQuality.value) || 5;
    const weeks = Math.max(1, Math.min(104, Number(weeksInput.value) || 12));

    const points = simulate(start, posts, engage, hq, weeks);
    drawChart(points);
    results.classList.remove('hidden');
    const final = points[points.length - 1];
    finalFollowersEl.textContent = final.toLocaleString();
    gainEl.textContent = (final - start).toLocaleString();
  });

  resetBtn.addEventListener('click', () => {
    startF.value = 1000;
    postsPerWeek.value = 3;
    engagementRate.value = 3;
    hashtagQuality.value = 6;
    weeksInput.value = 12;
    hqVal.textContent = 6;
    results.classList.add('hidden');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  });

});