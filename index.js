/* ==============================================
   CUSTOM UMBRELLA DESIGNER
   A modern web application for customizing umbrellas
   ============================================== */

// ==============================================
// CONSTANTS
// ==============================================
const CONFIG = {
    MIN_LOADING_DURATION: 2000,
    MAX_FILE_SIZE: 5 * 1024 * 1024,
    ALLOWED_FILE_TYPES: ['image/png', 'image/jpeg', 'image/jpg'],
    
    COLORS: {
        blue: {
            image: "images/Blue umbrella.png",
            background: "#e8f4f8",
            loaderClass: "blue",
            buttonColor: "#0099cc"
        },
        yellow: {
            image: "images/Yello umbrella.png",
            background: "#fffef5",
            loaderClass: "yellow",
            buttonColor: "#ffd100"
        },
        pink: {
            image: "images/Pink umbrella.png",
            background: "#fef0f7",
            loaderClass: "pink",
            buttonColor: "#d9027d"
        }
    }
};

const SELECTORS = {
    colorButtons: ".color",
    fileInput: "#fileInput",
    umbrellaImg: "#umbrellaImg",
    logoPreview: "#logoPreview",
    loader: "#loader",
    loaderImg: "#loader img",
    btnLoader: "#btnLoader",
    uploadIcon: ".upload-icon",
    uploadBtn: ".upload-btn",
    btnText: ".btn-text",
    closeIcon: "#closeIcon",
    activeColor: ".color.active"
};

// ==============================================
// STATE MANAGEMENT
// ==============================================
const state = {
    isImageUploaded: false,
    isUploadInProgress: false
};

// ==============================================
// DOM ELEMENTS CACHE
// ==============================================
const elements = {
    colorButtons: document.querySelectorAll(SELECTORS.colorButtons),
    fileInput: document.getElementById("fileInput"),
    umbrellaImg: document.getElementById("umbrellaImg"),
    logoPreview: document.getElementById("logoPreview"),
    loader: document.getElementById("loader"),
    loaderImg: document.querySelector(SELECTORS.loaderImg),
    btnLoader: document.getElementById("btnLoader"),
    uploadIcon: document.querySelector(SELECTORS.uploadIcon),
    uploadBtn: document.querySelector(SELECTORS.uploadBtn),
    btnText: document.querySelector(SELECTORS.btnText),
    closeIcon: document.getElementById("closeIcon"),
    body: document.body
};

// ==============================================
// VALIDATION FUNCTIONS
// ==============================================
function validateFileType(file) {
    return CONFIG.ALLOWED_FILE_TYPES.includes(file.type);
}

function validateFileSize(file) {
    return file.size <= CONFIG.MAX_FILE_SIZE;
}

function validateFile(file) {
    if (!validateFileType(file)) {
        alert("Invalid file type! Only .png and .jpg files are allowed.");
        return false;
    }

    if (!validateFileSize(file)) {
        alert("File too large! Max file size is 5MB.");
        return false;
    }

    return true;
}

// ==============================================
// LOADER MANAGEMENT
// ==============================================
function showLoader() {
    elements.loader.classList.add("active");
    elements.umbrellaImg.classList.add("loading");
    elements.logoPreview.classList.add("loading");
}

function hideLoader() {
    elements.loader.classList.remove("active");
    elements.umbrellaImg.classList.remove("loading");
    elements.logoPreview.classList.remove("loading");
}

function showButtonLoader() {
    elements.btnLoader.classList.add("active");
    elements.uploadIcon.classList.add("hidden");
}

function hideButtonLoader() {
    elements.btnLoader.classList.remove("active");
    elements.uploadIcon.classList.remove("hidden");
}

function setLoaderColor(colorName) {
    elements.loaderImg.classList.remove("blue", "yellow", "pink");
    elements.loaderImg.classList.add(colorName);
}

// ==============================================
// UTILITY FUNCTIONS
// ==============================================
async function loadImage(src) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
        img.src = src;
    });
}

async function waitMinimumDuration(startTime) {
    const elapsed = Date.now() - startTime;
    const remainingTime = Math.max(0, CONFIG.MIN_LOADING_DURATION - elapsed);
    
    if (remainingTime > 0) {
        await new Promise(resolve => setTimeout(resolve, remainingTime));
    }
}

function setActiveColor(button) {
    elements.colorButtons.forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");
}

async function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            setTimeout(() => resolve(e.target.result), 0);
        };
        
        reader.onerror = () => reject(new Error("Failed to read file"));
        
        setTimeout(() => reader.readAsDataURL(file), 0);
    });
}

// ==============================================
// COLOR CHANGE HANDLER
// ==============================================
async function handleColorChange(button) {
    const startTime = Date.now();
    
    const colorName = button.getAttribute("data-color");
    const colorConfig = CONFIG.COLORS[colorName];
    
    if (!colorConfig) {
        console.error(`Invalid color: ${colorName}`);
        return;
    }
    
    setActiveColor(button);

    if (state.isImageUploaded) {
        showButtonLoader();
    }

    showLoader();

    setLoaderColor(colorConfig.loaderClass);
    elements.uploadBtn.style.backgroundColor = colorConfig.buttonColor;
    elements.body.style.backgroundColor = colorConfig.background;

    try {
        await loadImage(colorConfig.image);
        elements.umbrellaImg.src = colorConfig.image;

        await waitMinimumDuration(startTime);

        hideLoader();
        if (state.isImageUploaded) {
            hideButtonLoader();
        }
    } catch (error) {
        console.error("Error loading umbrella image:", error);
        hideLoader();
        hideButtonLoader();
        alert("Error loading umbrella. Please try again.");
    }
}

// ==============================================
// LOGO UPLOAD HANDLER
// ==============================================
async function handleLogoUpload(file) {
    if (!validateFile(file)) {
        return;
    }

    const startTime = Date.now();
    state.isUploadInProgress = true;

    elements.logoPreview.style.display = "none";

    showButtonLoader();
    showLoader();

    try {
        const dataUrl = await readFileAsDataURL(file);

        if (!state.isUploadInProgress) return;

        await loadImage(dataUrl);

        if (!state.isUploadInProgress) return;

        elements.logoPreview.src = dataUrl;
        state.isImageUploaded = true;

        elements.btnText.textContent = file.name;
        elements.closeIcon.classList.add("active");

        await waitMinimumDuration(startTime);

        if (!state.isUploadInProgress) return;

        hideLoader();
        hideButtonLoader();
        elements.logoPreview.style.display = "block";
        state.isUploadInProgress = false;

    } catch (error) {
        console.error("Error uploading logo:", error);
        hideLoader();
        hideButtonLoader();
        state.isUploadInProgress = false;
        alert("Error uploading logo. Please try again.");
    }
}

// ==============================================
// LOGO REMOVAL HANDLER
// ==============================================
function handleLogoRemoval(event) {
    event.preventDefault();
    event.stopPropagation();

    state.isUploadInProgress = false;

    hideLoader();
    hideButtonLoader();

    const logoPreview = elements.logoPreview;
    logoPreview.src = "";
    logoPreview.style.display = "none";
    logoPreview.classList.remove("loading");

    state.isImageUploaded = false;

    elements.btnText.textContent = "UPLOAD LOGO";
    elements.closeIcon.classList.remove("active");
    elements.fileInput.value = "";
}

// ==============================================
// EVENT LISTENERS
// ==============================================
function initEventListeners() {
    elements.colorButtons.forEach(button => {
        button.addEventListener("click", () => handleColorChange(button));
    });

    elements.fileInput.addEventListener("change", function() {
        const file = this.files[0];
        if (file) {
            handleLogoUpload(file);
        }
    });

    elements.closeIcon.addEventListener("click", handleLogoRemoval);
}

// ==============================================
// INITIALIZATION
// ==============================================
function initializeApp() {
    const activeColor = document.querySelector(SELECTORS.activeColor);
    if (activeColor) {
        const colorName = activeColor.getAttribute("data-color");
        const colorConfig = CONFIG.COLORS[colorName];
        if (colorConfig) {
            setLoaderColor(colorConfig.loaderClass);
        }
    }
    
    initEventListeners();

    console.log("Custom Umbrella Designer initialized successfully!");
}

// ==============================================
// START APPLICATION
// ==============================================
initializeApp();
