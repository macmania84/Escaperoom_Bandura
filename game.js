// Escaperoom Game Management System

const Game = {
    // Google Apps Script URL - MUSS nach Setup eingetragen werden!
    GOOGLE_SHEETS_URL: 'https://script.google.com/macros/s/AKfycbyMnxGDAdT6i5dSf9XVH9Ppjsp2PE-dLbG0NB9bpwo8Q6Q5x3CENq4sf4w4uJDsXmaiZQ/exec',

    // Spieler-Verwaltung
    getPlayerName() {
        return localStorage.getItem('playerName') || '';
    },

    setPlayerName(name) {
        localStorage.setItem('playerName', name);
    },

    // Timer-Verwaltung
    getStartTime() {
        return localStorage.getItem('startTime');
    },

    markStarted() {
        sessionStorage.setItem('game-started', '1');
    },

    startTimer() {
        sessionStorage.setItem('game-started', '1');
        if (!this.getStartTime()) {
            localStorage.setItem('startTime', new Date().toISOString());
        }
    },

    getElapsedSeconds() {
        const startTime = this.getStartTime();
        if (!startTime) return 0;
        return Math.floor((Date.now() - new Date(startTime).getTime()) / 1000);
    },

    getElapsedMinutes() {
        return Math.floor(this.getElapsedSeconds() / 60);
    },

    formatTime(totalSeconds) {
        const m = Math.floor(totalSeconds / 60);
        const s = totalSeconds % 60;
        return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    },

    // Code-Verwaltung
    savePartialCode(code) {
        const existing = this.getAllCodes();
        if (!existing.includes(code)) {
            const raw = localStorage.getItem('masterCodeParts') || '';
            localStorage.setItem('masterCodeParts', raw + code + '|');
        }
    },

    getAllCodes() {
        const codes = localStorage.getItem('masterCodeParts') || '';
        return codes.split('|').filter(c => c.length > 0);
    },

    getMasterCode() {
        return this.getAllCodes().join('');
    },

    getMasterCodeDisplay() {
        const codes = this.getAllCodes();
        return codes.length > 0 ? codes.join(' · ') : '';
    },

    // Gesamtanzahl der Rätsel-Räume (hier anpassen wenn neue Räume hinzukommen)
    TOTAL_ROOMS: 6,

    // Gibt ein Array zurück: pro Raum { code, done }
    getProgressDisplay() {
        const collected = this.getAllCodes();
        return Array.from({ length: this.TOTAL_ROOMS }, (_, i) => ({
            code: collected[i] || null,
            done: i < collected.length
        }));
    },

    // Rendert die wachsende Code-Anzeige in einen Container-DIV
    renderProgress(container) {
        if (!container) return;
        container.innerHTML = '';

        const label = document.createElement('div');
        label.className = 'code-progress-label';
        label.textContent = 'Euer bisheriger Gesamtcode:';
        container.appendChild(label);

        const row = document.createElement('div');
        row.className = 'code-progress';
        this.getProgressDisplay().forEach(seg => {
            const el = document.createElement('span');
            el.className = 'code-segment ' + (seg.done ? 'done' : 'pending');
            el.textContent = seg.done ? seg.code : '· · ·';
            row.appendChild(el);
        });
        container.appendChild(row);
    },

    // Google Sheets Übermittlung
    submitToGoogleSheets() {
        const playerName = this.getPlayerName();
        const elapsedMinutes = this.getElapsedMinutes();

        if (!playerName) {
            console.error('Spieler-Name nicht gespeichert');
            return;
        }

        const data = {
            name: playerName,
            time: this.getElapsedSeconds(),
            date: new Date().toLocaleDateString('de-DE')
        };

        // Fetch mit CORS-Handshake
        fetch(this.GOOGLE_SHEETS_URL, {
            method: 'POST',
            body: JSON.stringify(data),
            mode: 'no-cors'
        })
        .then(() => {
            console.log('Ergebnis zu Google Sheets übermittelt');
        })
        .catch(err => {
            console.error('Fehler beim Übermitteln:', err);
            // Trotzdem weitermachen - der Fehler könnte nur CORS sein
        });
    },

    // Spielstand zurücksetzen (für Neustart)
    resetGame() {
        localStorage.removeItem('playerName');
        localStorage.removeItem('startTime');
        localStorage.removeItem('masterCodeParts');
        sessionStorage.removeItem('game-started');
    },

    // Live-Timer: zeigt die verstrichene Spielzeit oben rechts an
    initLiveTimer() {
        if (sessionStorage.getItem('game-started') !== '1') return;
        if (document.getElementById('live-timer')) return;

        const el = document.createElement('div');
        el.id = 'live-timer';
        el.style.cssText = [
            'position:fixed', 'top:18px', 'right:22px',
            'color:rgba(255,255,255,0.6)',
            'font-family:"Crimson Text",Georgia,serif',
            'font-size:1.15em', 'font-style:italic', 'letter-spacing:5px',
            'z-index:9000', 'pointer-events:none', 'user-select:none',
            'text-shadow:0 0 12px rgba(255,255,255,0.15)'
        ].join(';');
        document.body.appendChild(el);

        function update() {
            const t = localStorage.getItem('startTime');
            if (!t) return;
            const totalSec = Math.floor((Date.now() - new Date(t).getTime()) / 1000);
            const m = Math.floor(totalSec / 60);
            const s = totalSec % 60;
            el.textContent = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
        }
        update();
        setInterval(update, 1000);
    },

    // Schützt Rätselseiten vor direktem Aufruf oder Zurück-Taste nach Reset
    guardPage() {
        if (sessionStorage.getItem('game-started') !== '1') {
            window.location.replace('index.html');
            return;
        }
        // Zurück-Taste auf dieser Seite abfangen
        history.pushState(null, '', location.href);
        window.addEventListener('popstate', function () {
            if (sessionStorage.getItem('game-started') !== '1') {
                window.location.replace('index.html');
            } else {
                history.pushState(null, '', location.href);
            }
        });
    }
};

// Navigation mit Fade-Out oder Soft-Load (für Vollbild)
// Nutzt Event-Delegation für bessere Kompatibilität mit dynamischem Inhalt
function setupNavigationFadeOut() {
    // Wenn disableFadeOut gesetzt ist, überspringe setup
    if (window.disableFadeOut === true) {
        console.log('setupNavigationFadeOut deaktiviert');
        return;
    }

    // Nutze Event-Delegation auf document statt einzelnen Links
    document.removeEventListener('click', handleLinkClick);
    document.addEventListener('click', handleLinkClick);

    console.log('Navigation Handler registriert (Event-Delegation)');
}

// Globaler Handler für Link-Klicks
function handleLinkClick(e) {
    // Überprüfe, ob das geklickte Element ein .btn Link ist
    const link = e.target.closest('a.btn');
    if (!link) return;

    // Überspringe, wenn preventDefault bereits aufgerufen wurde
    if (e.defaultPrevented) {
        console.log('Navigation blockiert - preventDefault wurde aufgerufen');
        return;
    }

    // Überprüfe auch das skipFadeOut Flag
    if (window.skipFadeOut === true) {
        console.log('Navigation blockiert - skipFadeOut Flag gesetzt');
        return;
    }

    e.preventDefault();

    // Wenn Vollbildmodus aktiv ist, lade Seite ohne Navigieren (mit fetch)
    if (document.fullscreenElement) {
        console.log('Im Vollbildmodus - Soft-Load (fetch)');
        loadPageWithFetch(link.href);
        return;
    }

    // Normaler Fade-Out mit Navigation
    console.log('Fade-Out wird ausgelöst');
    document.body.classList.add('fade-out');
    const textSection = document.querySelector('.text-section');
    if (textSection) {
        textSection.classList.add('fade-out');
    }
    setTimeout(() => {
        window.location.href = link.href;
    }, 800);
}

// Lade Seite mit fetch (behält Vollbild bei)
function loadPageWithFetch(url) {
    console.log('=== FETCH LOAD START ===');
    console.log('URL: ' + url);
    console.log('Fullscreen aktiv: ' + (document.fullscreenElement ? 'JA' : 'NEIN'));

    // Fade-Out Animation
    document.body.classList.add('fade-out');
    const textSection = document.querySelector('.text-section');
    if (textSection) {
        textSection.classList.add('fade-out');
    }

    setTimeout(() => {
        console.log('Starte fetch...');
        fetch(url)
            .then(response => {
                console.log('Fetch Response erhalten: ' + response.status);
                return response.text();
            })
            .then(html => {
                console.log('HTML erhalten, ' + html.length + ' Zeichen');
                console.log('Fullscreen vor Body-Replace: ' + (document.fullscreenElement ? 'JA' : 'NEIN'));

                // Parse die neue HTML
                const parser = new DOMParser();
                const newDoc = parser.parseFromString(html, 'text/html');

                // Ersetze nur den .text-section Inhalt statt ganzer Body
                const oldContainer = document.querySelector('.text-section');
                const newContainer = newDoc.querySelector('.text-section');

                if (oldContainer && newContainer) {
                    oldContainer.innerHTML = newContainer.innerHTML;
                    console.log('Text-Section HTML ersetzt');
                } else {
                    console.warn('Text-Section nicht gefunden, ersetze ganzen Body');
                    document.body.innerHTML = newDoc.body.innerHTML;
                }

                // Update URL ohne zu navigieren
                history.pushState(null, '', url);
                console.log('URL mit pushState aktualisiert');

                console.log('Fullscreen nach Body-Replace: ' + (document.fullscreenElement ? 'JA' : 'NEIN'));

                // Fade-In Animation
                document.body.classList.remove('fade-out');
                const newTextSection = document.querySelector('.text-section');
                if (newTextSection) {
                    newTextSection.classList.remove('fade-out');
                }

                // Registriere Navigation Handler für neue Links
                setupNavigationFadeOut();

                console.log('=== FETCH LOAD COMPLETE ===');
                console.log('Fullscreen am Ende: ' + (document.fullscreenElement ? 'JA' : 'NEIN'));
            })
            .catch(err => {
                console.error('Fetch Fehler: ' + err);
                // Fallback auf normale Navigation
                window.location.href = url;
            });
    }, 400);
}

// Initialisierung bei Seitenladezeit
document.addEventListener('DOMContentLoaded', function() {
    setupNavigationFadeOut();
    Game.initLiveTimer();
});
