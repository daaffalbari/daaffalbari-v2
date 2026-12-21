// Also embedded in the dependency-free Pages script.
export function trackReading() {
  const header = document.querySelector(".masthead");
  const line = document.querySelector(".timeline__line");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const fraction = (value) => Math.max(0, Math.min(value, 1));
  let frame;
  function draw() {
    frame = 0;
    const height = document.documentElement.scrollHeight - innerHeight;
    header?.style.setProperty("--read", String(height > 0 ? fraction(scrollY / height) : 0));
    if (line) {
      const box = line.getBoundingClientRect();
      const progress = reduced.matches ? 1 : fraction((innerHeight * 0.72 - box.top) / box.height);
      line.style.setProperty("--unread", (1 - progress) * 100 + "%");
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  const observer = new ResizeObserver(schedule);
  observer.observe(document.body);
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  reduced.addEventListener("change", schedule);
  draw();
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    reduced.removeEventListener("change", schedule);
  };
}

// Use the same native controls for manual steps and timed playback.
export function bindWalkthroughs() {
  const teardown = Array.from(document.querySelectorAll(".play-steps"), (button) => {
    const demo = button.closest(".brief-demo, .architecture");
    const steps = Array.from(demo.querySelectorAll('input[type="radio"]'));
    let timer;
    function stop() {
      clearTimeout(timer);
      timer = undefined;
      button.textContent = "play demo ▷";
    }
    function play() {
      if (timer) return stop();
      let index = 0;
      function next() {
        steps[index++].checked = true;
        if (index === steps.length) return stop();
        timer = setTimeout(next, 2200);
      }
      button.textContent = "stop demo □";
      next();
    }
    button.hidden = false;
    button.addEventListener("click", play);
    demo.addEventListener("change", stop);
    return () => {
      stop();
      button.removeEventListener("click", play);
      demo.removeEventListener("change", stop);
    };
  });
  return () => teardown.forEach((cleanup) => cleanup());
}
