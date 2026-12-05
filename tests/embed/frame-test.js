// Loads the embed at four widths, plus the main page as a control.
// If this page and the tracker share an address (a local check), it also
// measures each frame and reports whether the embed fits with no scrolling.
// On a different address the browser hides the frame's content from this page,
// which is expected: check the frames by eye.

const DEFAULT_HEIGHT = 520; // keep in step with EMBED_HEIGHT in src/lib/embed.ts
const WIDTHS = [400, 600, 800, 1000];
const params = new URLSearchParams(location.search);
const baseInput = document.getElementById('base');
const heightInput = document.getElementById('height');
baseInput.value = params.get('base') || '';
heightInput.value = params.get('height') || String(DEFAULT_HEIGHT);

document.getElementById('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const next = new URLSearchParams({ base: baseInput.value, height: heightInput.value });
  location.search = next.toString();
});

const withSlash = (u) => (u.endsWith('/') ? u : `${u}/`);

function frameCase(parent, label, src, width, height) {
  const box = document.createElement('div');
  box.className = 'case';
  const h = document.createElement('h3');
  h.textContent = label;
  const frame = document.createElement('iframe');
  frame.src = src;
  frame.title = label;
  frame.width = String(width);
  frame.height = String(height);
  frame.style.border = '0';
  const result = document.createElement('p');
  result.className = 'result';
  result.textContent = src;
  box.append(h, frame, result);
  parent.append(box);
  return { frame, result };
}

function measure(frame, result) {
  let doc;
  try {
    doc = frame.contentDocument;
  } catch {
    doc = null;
  }
  if (!doc || !doc.documentElement) {
    result.textContent += ': different address, check by eye.';
    return;
  }
  const root = doc.documentElement;
  const foot = doc.querySelector('.em-foot');
  const area = doc.getElementById('em-area');
  const footBottom = foot ? Math.round(foot.getBoundingClientRect().bottom) : NaN;
  const chartH = area ? Math.round(area.getBoundingClientRect().height) : NaN;
  const fits = root.scrollHeight <= frame.clientHeight && root.scrollWidth <= frame.clientWidth && footBottom <= frame.clientHeight;
  result.textContent =
    `${fits ? 'Fits' : 'DOES NOT FIT'}: page ${root.scrollWidth}x${root.scrollHeight}, ` +
    `frame ${frame.clientWidth}x${frame.clientHeight}, credit row ends at ${footBottom}, chart ${chartH} high.`;
  if (!fits) result.classList.add('bad');
}

const base = params.get('base');
const height = Number(params.get('height')) || DEFAULT_HEIGHT;
if (base) {
  const live = withSlash(base);
  const frames = document.getElementById('frames');
  WIDTHS.forEach((w) => {
    const { frame, result } = frameCase(frames, `${w} wide`, `${live}embed/`, w, height);
    frame.addEventListener('load', () => setTimeout(() => measure(frame, result), 600));
  });
  const { frame, result } = frameCase(frames, '600 wide, ?company=OpenAI', `${live}embed/?company=OpenAI`, 600, height);
  frame.addEventListener('load', () => setTimeout(() => measure(frame, result), 600));
  frameCase(document.getElementById('control'), 'Main page (must be blocked)', live, 600, 300);
}
