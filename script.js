const section = document.querySelector("section");
const logo = document.querySelector(".logo");
const background = document.querySelector(".background");

// SONIDO de click: solo este audio
const clickAudio = new Audio('audio.mp3');

const FPS = 60;

// Posición y velocidad inicial
let xPosition = (window.innerWidth / 2);
let yPosition = (window.innerHeight / 2);

let xSpeed = 2;
let ySpeed = 2;
if (Math.round(Math.random())) { xSpeed *= -1; }
if (Math.round(Math.random())) { ySpeed *= -1; }

// Tamaño del sprite
let spriteSize = 100;

// Flags de fondo (solo visual; NO hay música)
let spacemode = false;
let spacebackground = true;

// Fondo personalizado
let customBackground;
let backgroundSize; // 0 cover, 1 contain

// Volumen del click
let clickVolume = 0.7;

// Estilos iniciales
section.style.height = window.innerHeight + "px";
section.style.width = window.innerWidth + "px";
section.style.backgroundColor = 'black';
logo.style.height = spriteSize + 'px';
logo.style.width = spriteSize + 'px';

// Propiedades de Wallpaper Engine
window.wallpaperPropertyListener = {
    applyUserProperties: function (properties) {
        if (properties.backgroundcolor) {
            let schemeColor = properties.backgroundcolor.value.split(' ').map(c => Math.ceil(c * 255));
            section.style.backgroundColor = `rgb(${schemeColor})`;
        }

        if (properties.backgroundimage) {
            customBackground = "url('file:///" + properties.backgroundimage.value + "')";
            setCustomBackground();
        }

        if (properties.backgroundsize) {
            backgroundSize = properties.backgroundsize.value;
            if (backgroundSize == 0) section.style.backgroundSize = "cover";
            else if (backgroundSize == 1) section.style.backgroundSize = "contain";
        }

        // Tamaño del sprite (mantengo ID original por compatibilidad)
        if (properties.dogothickness) {
            spriteSize = properties.dogothickness.value;
            logo.style.height = spriteSize + 'px';
            logo.style.width = spriteSize + 'px';
        }

        // Velocidad (mantengo ID original por compatibilidad)
        if (properties.dogospeed) {
            const speed = properties.dogospeed.value;
            xSpeed = speed;
            ySpeed = speed;
        }

        // NUEVO: imagen del sprite (GIF/PNG)
        if (properties.spriteimage && properties.spriteimage.value) {
            // Wallpaper Engine suele pasar rutas absolutas, agregamos file:/// si falta
            const v = properties.spriteimage.value;
            logo.src = v.startsWith('file:///') ? v : ('file:///' + v);
        }

        // NUEVO: volumen del click
        if (properties.volume) {
            let v = properties.volume.value;
            v = Math.max(0, Math.min(1, v));
            clickVolume = v;
        }

        // Visual “space” sin audio
        if (properties.spacemode) {
            spacemode = properties.spacemode.value;
            if (spacemode && spacebackground) setSpaceBackground();
            else setCustomBackground();
        }
        if (properties.spacebackground) {
            spacebackground = properties.spacebackground.value;
            if (spacemode && spacebackground) setSpaceBackground();
            else if (spacemode && !spacebackground) setCustomBackground();
        }
    },
};

// Bucle de movimiento / rebote
function update() {
    logo.style.left = xPosition + "px";
    logo.style.top = yPosition + "px";
}

setInterval(() => {
    // Rebote horizontal
    if (xPosition + logo.clientWidth >= window.innerWidth || xPosition <= 0) {
        xSpeed = -xSpeed;
    }
    // Rebote vertical (29px era el margen inferior usado en el original; lo dejamos)
    if (yPosition + logo.clientHeight >= window.innerHeight - 29 || yPosition <= 0) {
        ySpeed = -ySpeed;
    }
    xPosition += xSpeed;
    yPosition += ySpeed;
    update();
}, 1000 / FPS);

// Adaptación al resize
window.addEventListener("resize", () => {
    xPosition = 10;
    yPosition = 10;
    section.style.height = window.innerHeight + "px";
    section.style.width = window.innerWidth + "px";
});

// CLICK del sprite: solo audio.mp3 + pequeño “pop”
function spriteClicked() {
    clickAudio.pause();
    clickAudio.currentTime = 0;

    // efecto “pop”
    logo.style.height = (spriteSize * 0.9) + 'px';
    logo.style.width = (spriteSize * 0.9) + 'px';
    setTimeout(() => {
        logo.style.height = spriteSize + 'px';
        logo.style.width = spriteSize + 'px';
    }, 100);

    clickAudio.volume = clickVolume;
    clickAudio.play().catch(() => { });
}

// Fondo personalizado
function setCustomBackground() {
    section.style.backgroundImage = customBackground || "";
    section.style.backgroundRepeat = "no-repeat";
    section.style.backgroundAttachment = "fixed";
    section.style.backgroundPosition = "center";
    if (backgroundSize == 0) section.style.backgroundSize = "cover";
    else if (backgroundSize == 1) section.style.backgroundSize = "contain";
}

// Fondo “espacial” visual (sin música)
function setSpaceBackground() {
    section.style.backgroundImage = "url('animatedspacebackground.gif')";
    section.style.backgroundRepeat = "no-repeat";
    section.style.backgroundAttachment = "fixed";
    section.style.backgroundPosition = "center";
    section.style.backgroundSize = "cover";
}
