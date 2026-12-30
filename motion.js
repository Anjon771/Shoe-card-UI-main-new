// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Cross the ends, grow two ears, pull, blink
  const pa = $("ta"), W = [["M150 220Q300 300 330 330Q380 420 470 520", 0], ["M450 220Q300 300 270 330Q220 420 130 520", 1]]; pa.innerHTML = W.map(([q]) => `<path d="${q}" pathLength="1" stroke-dasharray="1.02"/>`).join("") + `<path d="M290 330Q90 130 60 270Q80 420 290 342" pathLength="1" stroke-dasharray="1.02" stroke-linejoin="round"/><path d="M310 330Q510 130 540 270Q520 420 310 342" pathLength="1" stroke-dasharray="1.02" stroke-linejoin="round"/>`;
  function scene(p) {
    const c = part(p, 0, 0.22), a = part(p, 0.26, 0.46), b = part(p, 0.51, 0.7), k = part(p, 0.76, 0.86), [t0, t1, e0, e1] = pa.children, z = Math.sin(p * 110) * (p > 0.88 ? 5 : 0);
    [[t0, 0.25 + c * 0.75], [t1, 0.25 + c * 0.75], [e0, a], [e1, b]].forEach(([q, v]) => { q.style.strokeDashoffset = 1.02 * (1 - v); q.style.opacity = v > 0.01 ? 1 : 0; });
    e0.setAttribute("transform", `rotate(${k * 26 + z} 290 336) scale(1 1)`); e1.setAttribute("transform", `rotate(${-k * 26 + z} 310 336)`); $("fc").setAttribute("transform", `translate(300 330) scale(${k * 1.15}) translate(-300 -330)`); $("yy").setAttribute("transform", `translate(0 ${p > 0.93 && p < 0.96 ? 290 : 0}) scale(1 ${p > 0.93 && p < 0.96 ? 0.1 : 1})`);
  }
  const AT = [0, 0.25, 0.5, 0.77]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
