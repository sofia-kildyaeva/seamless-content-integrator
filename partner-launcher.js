class PartnerLauncher extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({mode: 'open'});
    }

    _preventScroll = (e) => {
        e.preventDefault();
    }

    _onMessage = (event) => {
        const src = this.getAttribute('src');
        if (!src) return;

        const allowedOrigin = new URL(src, window.location.origin).origin;

        if (event.origin !== allowedOrigin) {
            console.warn('Попытка несанкционированного доступа от:', event.origin);
            return;
        }

        if (!event.data || typeof event.data !== 'object') return;

        if (event.data.type === 'APP_READY') {
            this._handleAppReady();
        } else if (event.data.type === 'APP_CLOSE') {
            this._handleAppClose();
        }
    }

    connectedCallback() {
        const src = this.getAttribute('src');
        if (!src) return;

        this._lockHostPage();
        this._render();

        window.addEventListener('message', this._onMessage);
    }

    disconnectedCallback() {
        this._unlockHostPage();
        window.removeEventListener('message', this._onMessage);
    }

    _handleAppReady() {
        const loader = this.shadowRoot.getElementById('launcher-loader');
        const iframe = this.shadowRoot.getElementById('launcher-iframe');

        if (loader) loader.style.display = 'none';
        if (iframe) iframe.style.opacity = '1';
    }

    _handleAppClose() {
        this.remove();
    }

    _lockHostPage() {
        const body = document.body;
        const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

        body.style.setProperty('overflow', 'hidden', 'important');
        body.style.setProperty('touch-action', 'hidden', 'important');

        if (scrollbarWidth > 0) {
            body.style.setProperty('padding-right', `${scrollbarWidth}px`, 'important');
        }

        window.addEventListener('wheel', this._preventScroll, { passive: false });
        window.addEventListener('touchmove', this._preventScroll, { passive: false });
    }

    _unlockHostPage() {
        const body = document.body;
        body.style.removeProperty('overflow');
        body.style.removeProperty('touch-action');
        body.style.removeProperty('padding-right');
        
        window.removeEventListener('wheel', this._preventScroll);
        window.removeEventListener('touchmove', this._preventScroll);
    }

    _render() {
    const src = this.getAttribute('src');

    this.shadowRoot.innerHTML = `
        <style>
            :host {
                position: fixed;
                top: 0;
                left: 0;
                width: 100vw;
                height: 100vh;
                z-index: 999999;
                background-color: #f0f0f0;
                display: flex;
                align-items: center;
                justify-content: center;
                font-family: sans-serif;
                box-sizing: border-box;
            }

            .wrapper {
                position: relative;
                width: 100%;
                height: 100%;
                display: flex;
                align-items: center;
                justify-content: center;
            }

            iframe {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                border: none;
                
                opacity: 0;
                transition: opacity 0.5s ease;
            }

            .loader {
                border: 6px solid #e0e0e0;
                border-top: 6px solid #3498db;
                border-radius: 50%;
                width: 60px;
                height: 60px;
                animation: spin 1s linear infinite;
                position: absolute;
                z-index: 10;
            }

            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
        </style>

        <div class="wrapper">
            <div id="launcher-loader" class="loader"></div>
            
            <iframe id="launcher-iframe" src="${src}" allow="autoplay; fullscreen"></iframe>
        </div>
    `;
  }
}

customElements.define('partner-launcher', PartnerLauncher);