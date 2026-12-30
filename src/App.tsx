import { useState, useEffect, useRef } from "react";
import { scenes, title, episode, type Name, type Scene } from "./story";

const family = {
  Mum: { hair: "#3b1f12", shirt: "#e85d75", skin: "#a86b3c", size: 0.95, pitch: 1.15, voice: "Asilia", long: true },
  Dad: { hair: "#222", shirt: "#3a7bd5", skin: "#8d5524", size: 1, pitch: 0.85, voice: "Chilemba", long: false },
  Lily: { hair: "#222", shirt: "#ffb703", skin: "#9c6236", size: 0.75, pitch: 1.5, voice: "Ana", long: true },
  Sam: { hair: "#222", shirt: "#2a9d8f", skin: "#8d5524", size: 0.68, pitch: 1.35, voice: "Maisie", long: false },
};
const names = Object.keys(family) as Name[];

speechSynthesis.getVoices(); // load voices early

// One person with bending knees, waist and elbow. The feet are at point 0,0
function Person({ name, scene, step, moving, talking }: {
  name: Name; scene: Scene; step: number; moving: boolean; talking: boolean;
}) {
  const p = family[name];
  const x = scene.x[names.indexOf(name)];
  const face = x < scene.look ? 1 : -1;
  const bend = scene.bend === name ? 55 : 0;
  const reach = scene.reach?.includes(name) ? 95 : 8;
  const knee = bend ? 45 : 0;
  const hip = -60 * Math.cos((knee * Math.PI) / 180);
  const rotate = (deg: number) => ({ transform: `rotate(${deg}deg)` });
  const move = (y: number) => ({ transform: `translate(0px, ${y}px)` });
  const line = { strokeLinecap: "round" as const, fill: "none" };

  return (
    <g className="walk" style={{ transform: `translate(${x}px, 470px)` }}>
      <g className="turn" style={{ transform: `scale(${face * p.size}, ${p.size})` }}>
        <g className={moving ? `bounce${step % 2}` : "breathe"}>
          {[0, 1].map((leg) => (
            <g key={leg} className="joint" style={move(hip)}>
              <g className={moving ? `step swing${step % 2} leg${leg}` : ""}>
                <g className="joint" style={rotate(-knee)}>
                  <path d="M0 0 V30" stroke="#445" strokeWidth="13" {...line} />
                  <g style={move(30)}>
                    <g className="joint" style={rotate(knee * 2)}>
                      <path d="M0 0 V28" stroke="#445" strokeWidth="11" {...line} />
                      <path d="M0 30 H11" stroke="#111" strokeWidth="8" {...line} />
                    </g>
                  </g>
                </g>
              </g>
            </g>
          ))}
          <g className="joint" style={{ transform: `translate(0px, ${hip}px) rotate(${bend}deg)` }}>
            {p.long && <rect x="-24" y="-97" width="36" height="55" rx="18" fill={p.hair} />}
            <rect x="-15" y="-55" width="30" height="60" rx="13" fill={p.shirt} />
            <g className={talking ? "nod" : ""}>
              <circle cx="2" cy="-76" r="23" fill={p.skin} />
              <path d="M-22 -73 Q-27 -108 5 -101 Q27 -98 25 -84 Q0 -94 -9 -78Z" fill={p.hair} />
              <circle cx="-8" cy="-73" r="4.5" fill={p.skin} />
              <path d="M4 -87 q4 -3 8 0 M16 -87 q4 -3 7 0" stroke="#222" strokeWidth="2" fill="none" />
              <g className="blink">
                <circle cx="8" cy="-79" r="5" fill="white" />
                <circle cx="20" cy="-79" r="4" fill="white" />
                <circle cx="10" cy="-79" r="2.8" />
                <circle cx="21" cy="-79" r="2.3" />
                <circle cx="11" cy="-80" r="1" fill="white" />
              </g>
              <circle cx="3" cy="-68" r="4" fill="#ff6b6b" opacity="0.4" />
              <path d="M22 -76 l5 7 h-5" stroke="#5a3218" fill="none" />
              {talking ? (
                <ellipse className="mouth" cx="14" cy="-62" rx="6" ry="3" fill="#5b0f1a" />
              ) : (
                <path d="M8 -64 q7 7 13 0" stroke="#5b0f1a" strokeWidth="2.5" {...line} />
              )}
            </g>
            <g style={move(-48)}>
              <g className="joint" style={rotate(-reach - bend)}>
                <path d="M0 0 V24" stroke={p.shirt} strokeWidth="11" {...line} />
                <g style={move(24)}>
                  <g className={talking ? "gesture" : ""}>
                    <path d="M0 0 V24" stroke={p.skin} strokeWidth="8" {...line} />
                    <circle cy="26" r="6" fill={p.skin} />
                    {scene.holder === name && <text y="34" fontSize="18" textAnchor="middle">🌰</text>}
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>
      <text y="24" textAnchor="middle" className="name">{name}</text>
    </g>
  );
}

export default function App() {
  const [index, setIndex] = useState(-1); // -1 = title screen
  const [talking, setTalking] = useState(false);
  const speech = useRef<SpeechSynthesisUtterance | null>(null);
  const i = Math.max(index, 0);
  const scene = scenes[i];
  const before = scenes[Math.max(i - 1, 0)];
  const speakerX = scene.x[names.indexOf(scene.who)];

  // Speak the line, then move on as soon as the voice finishes
  useEffect(() => {
    if (index < 0) return;
    const { who, text, verse } = scenes[index];
    const p = family[who];
    const say = new SpeechSynthesisUtterance(verse ? `${text} ${verse.replace("(KJV)", "")}` : text);
    const english = speechSynthesis.getVoices().filter((v) => v.lang.startsWith("en"));
    say.voice =
      english.find((v) => v.name.includes(`Microsoft ${p.voice} `)) ??
      english[names.indexOf(who) % english.length] ?? null;
    say.pitch = p.pitch;
    say.rate = 1.05;

    let done = false;
    let timer = 0;
    const next = () => {
      if (done) return;
      done = true;
      setTalking(false);
      if (index < scenes.length - 1) timer = window.setTimeout(() => setIndex(index + 1), 350);
    };
    say.onstart = () => setTalking(true);
    say.onend = next;
    speech.current = say; // keeps the voice alive until it ends
    speechSynthesis.cancel();
    speechSynthesis.speak(say);
    const backup = window.setTimeout(next, 4000 + say.text.length * 90); // if sound fails

    return () => {
      done = true;
      say.onend = null;
      clearTimeout(timer);
      clearTimeout(backup);
      speechSynthesis.cancel();
    };
  }, [index]);

  return (
    <main onClick={() => index === scenes.length - 1 && setIndex(-1)}>
      <svg className={scene.sky} viewBox="0 0 360 640">
        {/* The camera gently zooms towards the speaker */}
        <g className="camera" style={{ transformOrigin: `${speakerX}px 440px`, transform: `scale(${index < 0 || scene.verse ? 1 : 1.12})` }}>
          <rect className="sky" x="-50" y="-50" width="460" height="740" />
          {scene.sky === "night" ? (
            <g>
              <text x="270" y="190" fontSize="55">🌙</text>
              {[30, 90, 150, 210, 320].map((s, n) => (
                <text key={s} className="twinkle" x={s} y={130 + (n % 3) * 50} fontSize="14" style={{ animationDelay: `${n * 0.3}s` }}>⭐</text>
              ))}
            </g>
          ) : (
            <text className="sun" x="300" y="180" fontSize="60" textAnchor="middle">☀️</text>
          )}
          <text className="cloud" y="240" fontSize="60">☁️</text>
          <text className="cloud slow" y="170" fontSize="40">☁️</text>
          {scene.sky === "rain" &&
            Array.from({ length: 24 }, (_, n) => (
              <line key={n} className="drop" x1={(n * 47) % 360} x2={(n * 47) % 360} y1="0" y2="14" style={{ animationDelay: `${(n % 8) * 0.12}s` }} />
            ))}
          <ellipse cx="60" cy="480" rx="230" ry="90" fill="#7ccf6a" />
          <ellipse cx="320" cy="490" rx="230" ry="100" fill="#63bb58" />
          <rect x="-50" y="460" width="460" height="230" fill="#4fa64b" />
          {["🌷", "🌼", "🌸", "🌷", "🌼"].map((f, n) => (
            <text key={n} className="sway" x={15 + n * 80} y={520 + (n % 2) * 20} fontSize="24">{f}</text>
          ))}
          {scene.sky === "day" && <text className="butterfly" fontSize="26">🦋</text>}
          {scene.plant && (
            <text key={scene.plant} className="grow" x="185" y="468" textAnchor="middle" fontSize={scene.plant === "🌰" ? 18 : scene.plant === "🌻" ? 90 : 45}>{scene.plant}</text>
          )}
          {names.map((n) => (
            <Person key={n} name={n} scene={scene} step={i} moving={before.x[names.indexOf(n)] !== scene.x[names.indexOf(n)]} talking={talking && scene.who === n} />
          ))}
          {scene.verse && ["💛", "✨", "💛", "✨"].map((h, n) => (
            <text key={n} className="heart" x={40 + n * 90} y="430" fontSize="28" style={{ animationDelay: `${n * 0.5}s` }}>{h}</text>
          ))}
        </g>

        <foreignObject x="20" y="40" width="320" height="100">
          <div className="title"><h1>{title}</h1><p>{episode}</p></div>
        </foreignObject>
        {index >= 0 && (
          <foreignObject key={index} x="25" y="505" width="310" height="130">
            <div className={scene.verse ? "caption verse" : "caption"}>
              <b>{scene.who}: </b>{scene.text}
              {scene.verse && <p>{scene.verse}</p>}
            </div>
          </foreignObject>
        )}
      </svg>
      {index < 0 && <button onClick={() => setIndex(0)}>▶ Play</button>}
    </main>
  );
}