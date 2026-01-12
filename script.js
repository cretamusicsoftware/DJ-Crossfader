const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function createDeck() {
  const source = audioCtx.createBufferSource();
  const gain = audioCtx.createGain();

  const low = audioCtx.createBiquadFilter();
  const mid = audioCtx.createBiquadFilter();
  const high = audioCtx.createBiquadFilter();

  low.type = "lowshelf";
  low.frequency.value = 200;
  mid.type = "peaking";
  mid.frequency.value = 1000;
  mid.Q.value = 1;
  high.type = "highshelf";
  high.frequency.value = 3000;

  source.connect(low);
  low.connect(mid);
  mid.connect(high);
  high.connect(gain);
  gain.connect(audioCtx.destination);

  return { source, gain, low, mid, high };
}

const deckA = createDeck();
const deckB = createDeck();

function loadFile(input, deck) {
  input.addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const buffer = await audioCtx.decodeAudioData(await file.arrayBuffer());

    deck.source.buffer = buffer;
    deck.source.loop = true;
    deck.source.start();
  });
}

loadFile(document.getElementById("fileA"), deckA);
loadFile(document.getElementById("fileB"), deckB);

// ---- Equal-Power Crossfader ----
const fader = document.getElementById("fader");

fader.addEventListener("input", () => {
  const x = parseFloat(fader.value);

  deckA.gain.gain.value = Math.cos(x * 0.5 * Math.PI);
  deckB.gain.gain.value = Math.cos((1 - x) * 0.5 * Math.PI);
});

// ---- Kill EQ ----
document.querySelectorAll(".kills button").forEach((btn) => {
  btn.addEventListener("click", () => {
    const deck = btn.dataset.deck === "A" ? deckA : deckB;
    const band = btn.dataset.band;

    btn.classList.toggle("active");

    const filter = deck[band];
    filter.gain.value = btn.classList.contains("active") ? -40 : 0;
  });
});
