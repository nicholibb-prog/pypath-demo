/* Audio self-check: a tone from Web Audio, then a sentence from the device
   speech engine. Deliberately dependency-free so it can isolate "no sound at
   all" from "the neural model failed". */
(function () {
  "use strict";

  var env = document.getElementById("env");
  var toneResult = document.getElementById("tone-result");
  var speakResult = document.getElementById("speak-result");

  function say(el, ok, text) {
    el.textContent = text;
    el.className = ok ? "ok" : "bad";
  }

  var context = null;
  document.getElementById("tone").addEventListener("click", function () {
    var AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) {
      say(toneResult, false, "This browser has no Web Audio, so PyPath cannot play its natural voice here.");
      return;
    }
    try {
      if (!context) context = new AudioCtor();
      context.resume().then(function () {
        var osc = context.createOscillator();
        var gain = context.createGain();
        osc.type = "sine";
        osc.frequency.value = 660;
        gain.gain.setValueAtTime(0.0001, context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.25, context.currentTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.95);
        osc.connect(gain);
        gain.connect(context.destination);
        osc.start();
        osc.stop(context.currentTime + 1);
        osc.onended = function () {
          say(toneResult, true, "Tone finished. If you heard it, audio output works. State: " + context.state + ", " + context.sampleRate + " Hz.");
        };
        say(toneResult, true, "Playing tone… context " + context.state + ".");
      }).catch(function (error) {
        say(toneResult, false, "The browser refused to start audio: " + error.message);
      });
    } catch (error) {
      say(toneResult, false, "Could not create an audio context: " + error.message);
    }
  });

  document.getElementById("speak").addEventListener("click", function () {
    if (!("speechSynthesis" in window)) {
      say(speakResult, false, "This browser has no speech synthesis, so PyPath's Device voice cannot work here.");
      return;
    }
    var voices = window.speechSynthesis.getVoices();
    if (!voices.length) {
      say(speakResult, false, "No device voices are installed or exposed yet. Reload once, or install a Windows voice under Settings, Time and language, Speech.");
      return;
    }
    var utterance = new SpeechSynthesisUtterance("PyPath audio check. If you hear this sentence, the device voice works.");
    var local = voices.filter(function (voice) {
      return voice.localService === true;
    });
    var english = local.filter(function (voice) {
      return /^en/i.test(voice.lang);
    });
    var chosen = english[0] || local[0];
    if (!chosen) {
      say(speakResult, false, "Only online voices are available here. PyPath never sends a sentence to a cloud voice without consent, so this check stops rather than make a network call.");
      return;
    }
    utterance.voice = chosen;
    utterance.onstart = function () {
      say(speakResult, true, "Speaking with " + utterance.voice.name + " (" + voices.length + " voices available).");
    };
    utterance.onerror = function (event) {
      say(speakResult, false, "The speech engine errored: " + event.error + ".");
    };
    utterance.onend = function () {
      say(speakResult, true, "Finished with " + utterance.voice.name + ". If you heard it, PyPath's Device voice works.");
    };
    window.speechSynthesis.speak(utterance);
  });

  function showEnvironment() {
    var voices = "speechSynthesis" in window ? window.speechSynthesis.getVoices() : [];
    var lines = [
      "page: " + location.href,
      "secure context: " + (window.isSecureContext ? "yes" : "no"),
      "cross-origin isolated: " + (window.crossOriginIsolated ? "yes" : "no"),
      "web audio: " + (window.AudioContext || window.webkitAudioContext ? "yes" : "no"),
      "device voices: " + voices.length,
    ];
    for (var i = 0; i < Math.min(voices.length, 6); i += 1) {
      lines.push("  - " + voices[i].name + " [" + voices[i].lang + "] " + (voices[i].localService ? "local" : "network"));
    }
    lines.push("browser: " + navigator.userAgent);
    env.textContent = lines.join("\n");
  }

  showEnvironment();
  if ("speechSynthesis" in window) {
    window.speechSynthesis.onvoiceschanged = showEnvironment;
    setTimeout(showEnvironment, 500);
  }
})();
