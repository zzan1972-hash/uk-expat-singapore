const http = require('http');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Life of a UK Expat in Singapore</title>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700;800&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Inter', sans-serif;
      background: #000;
      color: #fff;
      min-height: 100vh;
      overflow: hidden;
    }

    /* Landing screen */
    .landing {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      background: linear-gradient(180deg, #0a0a1a 0%, #1a1a3e 100%);
      text-align: center;
      position: relative;
    }
    .landing::before {
      content: '';
      position: absolute;
      inset: 0;
      background: url('https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=1920&q=80') center/cover;
      opacity: 0.15;
    }
    .landing-content { position: relative; z-index: 1; }
    .landing h1 {
      font-family: 'Playfair Display', serif;
      font-size: 3rem;
      font-weight: 800;
      margin-bottom: 12px;
      line-height: 1.2;
    }
    .landing h1 span { color: #e8b04a; }
    .landing p {
      font-size: 1rem;
      color: rgba(255,255,255,0.6);
      margin-bottom: 40px;
      font-weight: 300;
    }
    .landing .subtitle {
      font-size: 0.85rem;
      color: rgba(255,255,255,0.4);
      margin-bottom: 8px;
      letter-spacing: 3px;
      text-transform: uppercase;
    }
    .play-btn {
      background: #e8b04a;
      color: #0a0a1a;
      border: none;
      padding: 18px 44px;
      font-size: 1rem;
      font-weight: 600;
      font-family: 'Inter', sans-serif;
      border-radius: 50px;
      cursor: pointer;
      transition: all 0.3s;
      letter-spacing: 0.5px;
    }
    .play-btn:hover {
      background: #f0c060;
      transform: scale(1.05);
      box-shadow: 0 0 40px rgba(232,176,74,0.3);
    }
    .duration {
      margin-top: 16px;
      font-size: 0.8rem;
      color: rgba(255,255,255,0.35);
    }

    /* Video player screen */
    .player {
      display: none;
      position: fixed;
      inset: 0;
      background: #000;
    }
    .player.active { display: block; }

    /* Scene container */
    .scene {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity 1.2s ease;
      overflow: hidden;
    }
    .scene.active { opacity: 1; }
    .scene-bg {
      position: absolute;
      inset: 0;
      background-size: cover;
      background-position: center;
      transform: scale(1);
      transition: transform 12s ease-out;
    }
    .scene.active .scene-bg { transform: scale(1.08); }
    .scene-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.7) 100%);
    }
    .scene-content {
      position: relative;
      z-index: 2;
      text-align: center;
      max-width: 700px;
      padding: 0 30px;
    }
    .scene-tag {
      font-size: 0.7rem;
      letter-spacing: 4px;
      text-transform: uppercase;
      color: #e8b04a;
      margin-bottom: 16px;
      font-weight: 600;
    }
    .scene-title {
      font-family: 'Playfair Display', serif;
      font-size: 2.8rem;
      font-weight: 700;
      line-height: 1.2;
      margin-bottom: 16px;
      text-shadow: 0 2px 20px rgba(0,0,0,0.5);
    }
    .scene-text {
      font-size: 1.05rem;
      line-height: 1.7;
      color: rgba(255,255,255,0.85);
      font-weight: 300;
      text-shadow: 0 1px 10px rgba(0,0,0,0.5);
    }

    /* Dark mood for negative scenes */
    .scene.dark .scene-overlay {
      background: linear-gradient(180deg, rgba(20,0,0,0.5) 0%, rgba(0,0,0,0.85) 100%);
    }
    .scene.dark .scene-tag { color: #ff4444; }

    /* Stats display */
    .stats {
      display: flex;
      gap: 40px;
      justify-content: center;
      margin-top: 24px;
    }
    .stat { text-align: center; }
    .stat-val {
      font-family: 'Playfair Display', serif;
      font-size: 2.2rem;
      font-weight: 700;
      color: #e8b04a;
    }
    .scene.dark .stat-val { color: #ff4444; }
    .stat-label {
      font-size: 0.75rem;
      color: rgba(255,255,255,0.5);
      text-transform: uppercase;
      letter-spacing: 1.5px;
      margin-top: 4px;
    }

    /* Player controls */
    .controls {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      z-index: 100;
      padding: 20px 30px;
      background: linear-gradient(transparent, rgba(0,0,0,0.8));
    }
    .progress-bar {
      width: 100%;
      height: 4px;
      background: rgba(255,255,255,0.2);
      border-radius: 2px;
      cursor: pointer;
      margin-bottom: 12px;
    }
    .progress-fill {
      height: 100%;
      background: #e8b04a;
      border-radius: 2px;
      width: 0%;
      transition: width 0.5s linear;
    }
    .controls-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .time-display {
      font-size: 0.8rem;
      color: rgba(255,255,255,0.5);
      font-variant-numeric: tabular-nums;
    }
    .ctrl-btn {
      background: none;
      border: none;
      color: #fff;
      font-size: 1.2rem;
      cursor: pointer;
      padding: 4px 8px;
      opacity: 0.7;
      transition: opacity 0.2s;
    }
    .ctrl-btn:hover { opacity: 1; }
  </style>
</head>
<body>

  <!-- Landing -->
  <div class="landing" id="landing">
    <div class="landing-content">
      <div class="subtitle">A Documentary Experience</div>
      <h1>Life of a <span>UK Expat</span><br>in Singapore</h1>
      <p>The dream. The grind. The reality.</p>
      <button class="play-btn" onclick="startVideo()">Life of a UK Expat in Singapore</button>
      <div class="duration">Duration: 2 minutes</div>
    </div>
  </div>

  <!-- Player -->
  <div class="player" id="player">

    <!-- Scene 1: Intro -->
    <div class="scene" id="scene0">
      <div class="scene-bg" style="background-image:url('https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=1920&q=80')"></div>
      <div class="scene-overlay"></div>
      <div class="scene-content">
        <div class="scene-tag">Singapore</div>
        <div class="scene-title">A New Life Abroad</div>
        <div class="scene-text">Every year, thousands of British professionals leave the UK for the glittering skyline of Singapore. A city of opportunity, wealth, and ambition. But what is life really like?</div>
      </div>
    </div>

    <!-- Scene 2: Tax -->
    <div class="scene" id="scene1">
      <div class="scene-bg" style="background-image:url('https://images.unsplash.com/photo-1604156425963-9be03f86a428?w=1920&q=80')"></div>
      <div class="scene-overlay"></div>
      <div class="scene-content">
        <div class="scene-tag">The Money</div>
        <div class="scene-title">Tax? What Tax?</div>
        <div class="scene-text">In the UK, you could pay up to 45% income tax. In Singapore, the top rate is just 22%. No capital gains tax. No inheritance tax. Your money finally feels like your money.</div>
        <div class="stats">
          <div class="stat"><div class="stat-val">22%</div><div class="stat-label">Top Tax Rate</div></div>
          <div class="stat"><div class="stat-val">0%</div><div class="stat-label">Capital Gains</div></div>
          <div class="stat"><div class="stat-val">0%</div><div class="stat-label">Inheritance Tax</div></div>
        </div>
      </div>
    </div>

    <!-- Scene 3: Salary -->
    <div class="scene" id="scene2">
      <div class="scene-bg" style="background-image:url('https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1920&q=80')"></div>
      <div class="scene-overlay"></div>
      <div class="scene-content">
        <div class="scene-tag">Earning Power</div>
        <div class="scene-title">Salaries That Soar</div>
        <div class="scene-text">Singapore is Asia's financial powerhouse. Banking, tech, and consulting salaries often dwarf their London equivalents. Combined with lower taxes, your take-home pay can increase by 40% or more.</div>
        <div class="stats">
          <div class="stat"><div class="stat-val">+40%</div><div class="stat-label">Take-Home Pay</div></div>
          <div class="stat"><div class="stat-val">#3</div><div class="stat-label">Global Finance Hub</div></div>
        </div>
      </div>
    </div>

    <!-- Scene 4: Weather -->
    <div class="scene" id="scene3">
      <div class="scene-bg" style="background-image:url('https://images.unsplash.com/photo-1506665531195-3566af2b4dfa?w=1920&q=80')"></div>
      <div class="scene-overlay"></div>
      <div class="scene-content">
        <div class="scene-tag">Climate</div>
        <div class="scene-title">Goodbye, Grey Skies</div>
        <div class="scene-text">No more British drizzle. Singapore sits one degree north of the equator. It's 30 degrees year-round, with tropical storms that clear as quickly as they arrive. Pools, parks, and beaches become your everyday life.</div>
        <div class="stats">
          <div class="stat"><div class="stat-val">30&deg;C</div><div class="stat-label">Year Round</div></div>
          <div class="stat"><div class="stat-val">12h</div><div class="stat-label">Daily Sunshine</div></div>
        </div>
      </div>
    </div>

    <!-- Scene 5: Lifestyle -->
    <div class="scene" id="scene4">
      <div class="scene-bg" style="background-image:url('https://images.unsplash.com/photo-1508964942454-1a56f2c855a2?w=1920&q=80')"></div>
      <div class="scene-overlay"></div>
      <div class="scene-content">
        <div class="scene-tag">Lifestyle</div>
        <div class="scene-title">Living the Dream</div>
        <div class="scene-text">Rooftop bars at Marina Bay Sands. Hawker centres serving the world's best street food for three dollars. Weekend flights to Bali and Thailand. A melting pot of cultures where East truly meets West.</div>
      </div>
    </div>

    <!-- Scene 6: The Turn -->
    <div class="scene dark" id="scene5">
      <div class="scene-bg" style="background-image:url('https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1920&q=80')"></div>
      <div class="scene-overlay"></div>
      <div class="scene-content">
        <div class="scene-tag">But Then...</div>
        <div class="scene-title">The Other Side</div>
        <div class="scene-text">Behind the glossy skyline lies a truth every expat discovers. Singapore doesn't give you anything for free. The paradise comes with a price. And that price is paid in sweat, stress, and sacrifice.</div>
      </div>
    </div>

    <!-- Scene 7: Long Hours -->
    <div class="scene dark" id="scene6">
      <div class="scene-bg" style="background-image:url('https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1920&q=80')"></div>
      <div class="scene-overlay"></div>
      <div class="scene-content">
        <div class="scene-tag">The Grind</div>
        <div class="scene-title">Days Without End</div>
        <div class="scene-text">Twelve-hour days are the norm. Fourteen is not unusual. You start before London wakes and finish after Hong Kong sleeps. Weekends blur into weekdays. Your laptop becomes your most constant companion.</div>
        <div class="stats">
          <div class="stat"><div class="stat-val">12-14h</div><div class="stat-label">Daily Hours</div></div>
          <div class="stat"><div class="stat-val">6</div><div class="stat-label">Day Weeks</div></div>
        </div>
      </div>
    </div>

    <!-- Scene 8: Competition -->
    <div class="scene dark" id="scene7">
      <div class="scene-bg" style="background-image:url('https://images.unsplash.com/photo-1521791136064-7986c2920216?w=1920&q=80')"></div>
      <div class="scene-overlay"></div>
      <div class="scene-content">
        <div class="scene-tag">Survival</div>
        <div class="scene-title">Cut-Throat Competition</div>
        <div class="scene-text">The talent pool is global and ruthless. Everyone is hungry. Performance reviews are brutal. Miss your targets and your employment pass won't be renewed. In Singapore, you are only as good as your last quarter.</div>
        <div class="stats">
          <div class="stat"><div class="stat-val">Top 5%</div><div class="stat-label">Or You're Out</div></div>
          <div class="stat"><div class="stat-val">Zero</div><div class="stat-label">Safety Net</div></div>
        </div>
      </div>
    </div>

    <!-- Scene 9: Outro -->
    <div class="scene" id="scene8">
      <div class="scene-bg" style="background-image:url('https://images.unsplash.com/photo-1496939376851-89342e90adcd?w=1920&q=80')"></div>
      <div class="scene-overlay"></div>
      <div class="scene-content">
        <div class="scene-tag">The Question</div>
        <div class="scene-title">Is It Worth It?</div>
        <div class="scene-text">The sun, the salary, the lifestyle — against the pressure, the hours, the relentless competition. Thousands make this trade every year. Some thrive. Some break. The Lion City doesn't care which one you become.</div>
        <div style="margin-top:30px;font-family:'Playfair Display',serif;font-size:1.3rem;color:#e8b04a;font-style:italic;">"Singapore rewards the hungry. It devours the complacent."</div>
      </div>
    </div>

    <!-- Controls -->
    <div class="controls">
      <div class="progress-bar" id="progressBar">
        <div class="progress-fill" id="progressFill"></div>
      </div>
      <div class="controls-row">
        <button class="ctrl-btn" onclick="goBackToLanding()">&#9664; Exit</button>
        <div class="time-display" id="timeDisplay">0:00 / 2:00</div>
        <button class="ctrl-btn" id="muteBtn" onclick="toggleMute()">&#128266;</button>
      </div>
    </div>
  </div>

  <script>
    const scenes = [
      { duration: 14, narration: "Every year, thousands of British professionals leave the United Kingdom for the glittering skyline of Singapore. A city of opportunity, wealth, and ambition. But what is life really like on the other side of the world?" },
      { duration: 14, narration: "In the UK, you could pay up to 45 percent income tax. In Singapore, the top rate is just 22 percent. No capital gains tax. No inheritance tax. Your money, finally feels like your money." },
      { duration: 13, narration: "Singapore is Asia's financial powerhouse. Banking, tech, and consulting salaries often dwarf their London equivalents. Combined with lower taxes, your take-home pay can increase by 40 percent or more." },
      { duration: 13, narration: "No more British drizzle. Singapore sits one degree north of the equator. 30 degrees year round, with tropical storms that clear as quickly as they arrive. Pools, parks, and beaches become your everyday life." },
      { duration: 13, narration: "Rooftop bars at Marina Bay Sands. Hawker centres serving the world's best street food for three dollars. Weekend flights to Bali and Thailand. A melting pot of cultures where East truly meets West." },
      { duration: 11, narration: "But behind the glossy skyline lies a truth every expat discovers. Singapore doesn't give you anything for free. The paradise comes with a price. And that price is paid in sweat, stress, and sacrifice." },
      { duration: 14, narration: "Twelve hour days are the norm. Fourteen is not unusual. You start before London wakes and finish after Hong Kong sleeps. Weekends blur into weekdays. Your laptop becomes your most constant companion." },
      { duration: 14, narration: "The talent pool is global and ruthless. Everyone is hungry. Performance reviews are brutal. Miss your targets and your employment pass won't be renewed. In Singapore, you are only as good as your last quarter." },
      { duration: 14, narration: "The sun, the salary, the lifestyle, against the pressure, the hours, the relentless competition. Thousands make this trade every year. Some thrive. Some break. The Lion City doesn't care which one you become." }
    ];

    let currentScene = -1;
    let elapsed = 0;
    let totalDuration = 120;
    let ticker = null;
    let muted = false;

    function startVideo() {
      document.getElementById('landing').style.display = 'none';
      document.getElementById('player').classList.add('active');

      currentScene = -1;
      elapsed = 0;
      nextScene();

      ticker = setInterval(() => {
        elapsed++;
        updateProgress();
        if (elapsed >= totalDuration) {
          clearInterval(ticker);
          setTimeout(() => goBackToLanding(), 2000);
        }
      }, 1000);
    }

    function nextScene() {
      currentScene++;
      if (currentScene >= scenes.length) return;

      // Hide all scenes
      document.querySelectorAll('.scene').forEach(s => s.classList.remove('active'));

      // Show current
      const sceneEl = document.getElementById('scene' + currentScene);
      sceneEl.classList.add('active');

      // Narrate
      if (!muted) narrate(scenes[currentScene].narration);

      // Schedule next
      if (currentScene < scenes.length - 1) {
        setTimeout(() => nextScene(), scenes[currentScene].duration * 1000);
      }
    }

    function narrate(text) {
      if (!('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();

      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 0.88;
      utter.pitch = 0.9;
      utter.volume = 1;

      // Try to find a British English voice
      const voices = window.speechSynthesis.getVoices();
      const britishVoice = voices.find(v =>
        v.lang === 'en-GB' && (
          v.name.toLowerCase().includes('daniel') ||
          v.name.toLowerCase().includes('oliver') ||
          v.name.toLowerCase().includes('malcolm') ||
          v.name.toLowerCase().includes('british')
        )
      ) || voices.find(v => v.lang === 'en-GB')
        || voices.find(v => v.lang.startsWith('en'));

      if (britishVoice) utter.voice = britishVoice;

      window.speechSynthesis.speak(utter);
    }

    // Ensure voices are loaded
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {};
    }

    function updateProgress() {
      const pct = (elapsed / totalDuration) * 100;
      document.getElementById('progressFill').style.width = pct + '%';

      const mins = Math.floor(elapsed / 60);
      const secs = (elapsed % 60).toString().padStart(2, '0');
      document.getElementById('timeDisplay').textContent = mins + ':' + secs + ' / 2:00';
    }

    function toggleMute() {
      muted = !muted;
      document.getElementById('muteBtn').innerHTML = muted ? '&#128263;' : '&#128266;';
      if (muted && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }

    function goBackToLanding() {
      if (ticker) clearInterval(ticker);
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      document.querySelectorAll('.scene').forEach(s => s.classList.remove('active'));
      document.getElementById('player').classList.remove('active');
      document.getElementById('landing').style.display = 'flex';
      document.getElementById('progressFill').style.width = '0%';
      document.getElementById('timeDisplay').textContent = '0:00 / 2:00';
      elapsed = 0;
      currentScene = -1;
    }
  </script>

</body>
</html>`;

http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end(html);
}).listen(4876, () => {
  console.log('UK Expat Singapore running at http://localhost:4876');
});
