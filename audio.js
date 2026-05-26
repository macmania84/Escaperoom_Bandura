(function () {
    var SRC = 'the-backrooms-music-vol-6-by-ende-dot-app.mp3';
    var VOL = 0.6;
    var KEY_TIME = 'bgm-time';
    var KEY_MUTED = 'bgm-muted';

    var audio = new Audio(SRC);
    audio.loop = true;
    audio.volume = VOL;
    audio.muted = sessionStorage.getItem(KEY_MUTED) === 'true';

    var savedTime = parseFloat(sessionStorage.getItem(KEY_TIME) || '0');

    function startPlayback() {
        if (savedTime > 0) {
            audio.currentTime = savedTime;
        }
        audio.play().catch(function () {
            // Autoplay blockiert – bei erster Nutzerinteraktion starten
            document.addEventListener('click', function onFirstClick() {
                audio.play();
                document.removeEventListener('click', onFirstClick);
            });
        });
    }

    if (audio.readyState >= 1) {
        startPlayback();
    } else {
        audio.addEventListener('loadedmetadata', startPlayback, { once: true });
    }

    window.addEventListener('beforeunload', function () {
        sessionStorage.setItem(KEY_TIME, audio.currentTime);
        sessionStorage.setItem(KEY_MUTED, audio.muted);
    });

    // Mute-Button erstellen
    var btn = document.createElement('button');
    btn.id = 'bgm-btn';
    btn.setAttribute('aria-label', 'Musik an/aus');
    updateBtn();

    btn.style.cssText = [
        'position:fixed',
        'bottom:20px',
        'right:20px',
        'z-index:9999',
        'background:rgba(0,0,0,0.55)',
        'border:1px solid rgba(255,255,255,0.35)',
        'color:rgba(255,255,255,0.85)',
        'font-size:1em',
        'font-family:"Crimson Text",Georgia,serif',
        'letter-spacing:1px',
        'padding:7px 14px',
        'cursor:pointer',
        'border-radius:0',
        'transition:background 0.2s'
    ].join(';');

    btn.addEventListener('mouseenter', function () {
        btn.style.background = 'rgba(255,255,255,0.15)';
    });
    btn.addEventListener('mouseleave', function () {
        btn.style.background = 'rgba(0,0,0,0.55)';
    });

    btn.addEventListener('click', function () {
        audio.muted = !audio.muted;
        sessionStorage.setItem(KEY_MUTED, audio.muted);
        updateBtn();
        // Falls Autoplay noch nicht gestartet ist, jetzt starten
        if (audio.paused) audio.play();
    });

    function updateBtn() {
        btn.textContent = audio.muted ? '♪ AUS' : '♪ AN';
    }

    function appendBtn() {
        document.body.appendChild(btn);
    }

    if (document.body) {
        appendBtn();
    } else {
        document.addEventListener('DOMContentLoaded', appendBtn);
    }
})();
