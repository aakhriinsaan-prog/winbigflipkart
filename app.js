(() => {
  const PREVIEW_STORAGE_KEY = "spin_prank_custom_draft_v1";
  const urlParams = new URLSearchParams(window.location.search);
  const isEditMode = urlParams.get("edit") === "1";
  const isPreviewMode = urlParams.get("preview") === "1";

  let config = window.SPIN_PRANK_CONFIG || {};
  if (isPreviewMode) {
    try {
      const saved = localStorage.getItem(PREVIEW_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.images && parsed.promo) {
          config = parsed;
        }
      }
    } catch (_e) {
      // Ignore storage errors
    }
  }

  const recipient = (config.recipientEmail || "").trim();
  const isPlaceholder = !recipient || recipient === "YOUR_EMAIL_HERE";
  const isFileProtocol = window.location.protocol === "file:";
  const isLocalHost =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";

  // Elements
  const setupBanner = document.getElementById("setupBanner");
  const setupBannerText = document.getElementById("setupBannerText");
  const imageEditorBar = document.getElementById("imageEditorBar");

  const promoRibbon = document.getElementById("promoRibbon");
  const promoHeadline = document.getElementById("promoHeadline");
  const promoSubheadline = document.getElementById("promoSubheadline");
  const promoDisclaimer = document.getElementById("promoDisclaimer");
  const promoFooterText = document.getElementById("promoFooterText");

  const heroBannerImg = document.getElementById("heroBannerImg");
  const heroBannerBadge = document.getElementById("heroBannerBadge");
  const prizeShowcaseGrid = document.getElementById("prizeShowcaseGrid");

  const stepIndicator1 = document.getElementById("stepIndicator1");
  const stepIndicator2 = document.getElementById("stepIndicator2");
  const stepIndicator3 = document.getElementById("stepIndicator3");

  const spinStep = document.getElementById("spinStep");
  const formStep = document.getElementById("formStep");
  const successStep = document.getElementById("successStep");

  const wheelCanvas = document.getElementById("wheelCanvas");
  const wheelCtx = wheelCanvas.getContext("2d");
  const spinBtn = document.getElementById("spinBtn");
  const centerHubBtn = document.getElementById("centerHubBtn");
  const preSpinBox = document.getElementById("preSpinBox");
  const postSpinBox = document.getElementById("postSpinBox");
  const wonPrizeTitle = document.getElementById("wonPrizeTitle");
  const wonPrizeDesc = document.getElementById("wonPrizeDesc");
  const continueToFormBtn = document.getElementById("continueToFormBtn");
  const respinBtn = document.getElementById("respinBtn");
  const backToWheelBtn = document.getElementById("backToWheelBtn");

  const formPrizeName = document.getElementById("formPrizeName");
  const claimForm = document.getElementById("claimForm");
  const submitBtn = document.getElementById("submitBtn");
  const btnLabel = submitBtn.querySelector(".btn-label");
  const btnSpinner = submitBtn.querySelector(".btn-spinner");
  const formAlert = document.getElementById("formAlert");
  const confettiCanvas = document.getElementById("confettiCanvas");

  // Populate Promo Text & Image Holders from config.js
  const promo = config.promo || {};
  if (promo.ribbonText) promoRibbon.textContent = promo.ribbonText;
  if (promo.headline) promoHeadline.textContent = promo.headline;
  if (promo.subheadline) promoSubheadline.textContent = promo.subheadline;
  if (promo.disclaimer) promoDisclaimer.textContent = promo.disclaimer;
  if (promo.footerText) promoFooterText.textContent = promo.footerText;

  const imagesCfg = config.images || {};
  if (imagesCfg.heroBanner) {
    heroBannerImg.src = imagesCfg.heroBanner.src || "assets/hero-banner.svg";
    heroBannerImg.alt = imagesCfg.heroBanner.alt || "Offer banner";
    heroBannerImg.style.objectFit = imagesCfg.heroBanner.fit || "cover";
    heroBannerImg.onerror = () => {
      heroBannerImg.onerror = null;
      heroBannerImg.src = "assets/hero-banner.svg";
    };
    const badgeText = (imagesCfg.heroBanner.badge || "").trim();
    if (badgeText) {
      heroBannerBadge.textContent = badgeText;
      heroBannerBadge.classList.remove("hidden");
    } else {
      heroBannerBadge.classList.add("hidden");
    }
  }

  const defaultPrizeFallbacks = [
    "assets/prize-cash.svg",
    "assets/prize-tv.svg",
    "assets/prize-fridge.svg"
  ];
  const prizeShowcase = Array.isArray(imagesCfg.prizeShowcase)
    ? imagesCfg.prizeShowcase
    : [];
  prizeShowcaseGrid.innerHTML = "";
  prizeShowcase.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = "prize-card";

    const imgWrap = document.createElement("div");
    imgWrap.className = "prize-img-wrap";

    const img = document.createElement("img");
    img.src = item.src || defaultPrizeFallbacks[index] || "assets/prize-cash.svg";
    img.alt = item.alt || item.title;
    img.dataset.slot = `prize${index}`;
    img.style.objectFit = item.fit || "cover";
    img.onerror = () => {
      img.onerror = null;
      img.src = defaultPrizeFallbacks[index] || "assets/prize-cash.svg";
    };

    imgWrap.appendChild(img);
    const tagText = (item.tag || "").trim();
    if (tagText) {
      const tag = document.createElement("span");
      tag.className = "prize-tag";
      tag.textContent = tagText;
      imgWrap.appendChild(tag);
    }

    const body = document.createElement("div");
    body.className = "prize-card-body";

    const titleEl = document.createElement("h3");
    titleEl.textContent = item.title;

    const captionEl = document.createElement("p");
    captionEl.textContent = item.caption;

    body.appendChild(titleEl);
    body.appendChild(captionEl);
    card.appendChild(imgWrap);
    card.appendChild(body);
    prizeShowcaseGrid.appendChild(card);
  });

  // Owner helper banners
  if (isPreviewMode) {
    setupBanner.classList.remove("hidden");
    setupBannerText.textContent =
      "Previewing your customizer draft (?preview=1). Remember to click 'Download config.js' in customize.html and replace config.js in your folder before hosting!";
  } else if (isFileProtocol) {
    setupBanner.classList.remove("hidden");
    setupBannerText.textContent =
      "Opened via file:// — FormSubmit.co requires hosting on HTTPS (Netlify Drop / GitHub Pages) or localhost. Use customize.html to add your images and email.";
  } else if (isPlaceholder && isLocalHost) {
    setupBanner.classList.remove("hidden");
    setupBannerText.textContent =
      "Replace YOUR_EMAIL_HERE in config.js (or use customize.html to upload your own images and set your email) before sharing.";
  }

  // Optional ?edit=1 local image preview mode
  if (isEditMode) {
    imageEditorBar.classList.remove("hidden");
    imageEditorBar.querySelectorAll("input[type='file']").forEach((input) => {
      input.addEventListener("change", (event) => {
        const file = event.target.files && event.target.files[0];
        if (!file) return;
        const slot = event.target.dataset.targetSlot;
        const objectUrl = URL.createObjectURL(file);
        if (slot === "heroBanner") {
          heroBannerImg.src = objectUrl;
        } else {
          const targetImg = prizeShowcaseGrid.querySelector(`img[data-slot="${slot}"]`);
          if (targetImg) targetImg.src = objectUrl;
        }
      });
    });
  }

  // Wheel State & Drawing
  const prizes =
    Array.isArray(config.wheelPrizes) && config.wheelPrizes.length >= 2
      ? config.wheelPrizes
      : [
          {
            shortLabel: "1M Monopoly $",
            fullTitle: "1,000,000 Monopoly Dollars",
            description: "Valid only in Monopoly!",
            color: "#10B981",
            textColor: "#042F2E"
          },
          {
            shortLabel: "Invisible TV",
            fullTitle: "Invisible 8K Smart TV",
            description: "Zero pixels, 100% imaginary.",
            color: "#3B82F6",
            textColor: "#EFF6FF"
          }
        ];

  const sliceCount = prizes.length;
  const sliceArc = (Math.PI * 2) / sliceCount;
  // Start with slice 0 centered under the top pointer (-90 deg / -PI/2)
  let currentRotation = -Math.PI / 2 - sliceArc / 2;
  let isSpinning = false;
  let selectedPrize = null;

  function drawWheel(rotation) {
    const size = wheelCanvas.width;
    const center = size / 2;
    const radius = center - 8;

    wheelCtx.clearRect(0, 0, size, size);

    for (let i = 0; i < sliceCount; i++) {
      const startAngle = rotation + i * sliceArc;
      const endAngle = startAngle + sliceArc;
      const slice = prizes[i];

      wheelCtx.beginPath();
      wheelCtx.moveTo(center, center);
      wheelCtx.arc(center, center, radius, startAngle, endAngle);
      wheelCtx.closePath();
      wheelCtx.fillStyle = slice.color || "#3B82F6";
      wheelCtx.fill();

      wheelCtx.lineWidth = 3;
      wheelCtx.strokeStyle = "#0F172A";
      wheelCtx.stroke();

      // Label text along the middle of the slice
      wheelCtx.save();
      wheelCtx.translate(center, center);
      wheelCtx.rotate(startAngle + sliceArc / 2);
      wheelCtx.textAlign = "right";
      wheelCtx.textBaseline = "middle";
      wheelCtx.fillStyle = slice.textColor || "#FFFFFF";
      wheelCtx.font = "700 16px 'Outfit', Arial, sans-serif";
      wheelCtx.fillText(slice.shortLabel, radius - 22, 0);
      wheelCtx.restore();
    }

    // Outer decorative pegs
    for (let i = 0; i < sliceCount * 2; i++) {
      const pegAngle = rotation + (i * Math.PI) / sliceCount;
      const px = center + Math.cos(pegAngle) * (radius - 6);
      const py = center + Math.sin(pegAngle) * (radius - 6);
      wheelCtx.beginPath();
      wheelCtx.arc(px, py, 3.5, 0, Math.PI * 2);
      wheelCtx.fillStyle = "rgba(255,255,255,0.75)";
      wheelCtx.fill();
    }
  }

  drawWheel(currentRotation);

  // Determine which slice is currently under the top pointer (-PI / 2)
  function getWinningSliceIndex(rotation) {
    const pointerAngle = -Math.PI / 2;
    const normalized =
      (((pointerAngle - rotation) % (Math.PI * 2)) + Math.PI * 2) %
      (Math.PI * 2);
    return Math.floor(normalized / sliceArc) % sliceCount;
  }

  // Lightweight confetti burst
  function launchConfetti() {
    confettiCanvas.classList.remove("hidden");
    const ctx = confettiCanvas.getContext("2d");
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;

    const colors = ["#FACC15", "#F97316", "#10B981", "#38BDF8", "#FB7185"];
    const pieces = Array.from({ length: 70 }, () => ({
      x: confettiCanvas.width * (0.2 + Math.random() * 0.6),
      y: confettiCanvas.height * 0.35,
      vx: (Math.random() - 0.5) * 10,
      vy: -Math.random() * 11 - 4,
      size: 6 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.25
    }));

    let frame = 0;
    function tick() {
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.35;
        p.rot += p.vRot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      });
      frame++;
      if (frame < 110) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        confettiCanvas.classList.add("hidden");
      }
    }
    requestAnimationFrame(tick);
  }

  function startSpin() {
    if (isSpinning) return;
    isSpinning = true;
    spinBtn.disabled = true;
    centerHubBtn.disabled = true;

    const forcedIdx =
      typeof config.forcePrizeIndex === "number" &&
      config.forcePrizeIndex >= 0 &&
      config.forcePrizeIndex < sliceCount
        ? config.forcePrizeIndex
        : null;

    const targetIndex =
      forcedIdx !== null ? forcedIdx : Math.floor(Math.random() * sliceCount);

    // Compute target rotation so targetIndex center lands under -PI/2 (plus small jitter inside wedge)
    const extraTurns = (5 + Math.floor(Math.random() * 3)) * Math.PI * 2;
    const jitter = (Math.random() - 0.5) * sliceArc * 0.55;
    const desiredMod =
      ((-Math.PI / 2 - (targetIndex + 0.5) * sliceArc + jitter) % (Math.PI * 2) +
        Math.PI * 2) %
      (Math.PI * 2);
    const currentMod =
      ((currentRotation % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    let deltaToTarget = desiredMod - currentMod;
    if (deltaToTarget < 0) deltaToTarget += Math.PI * 2;

    const startRotation = currentRotation;
    const totalDelta = extraTurns + deltaToTarget;
    const duration = 4200;
    const startTime = performance.now();

    function animate(now) {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      // Smooth quintic ease-out
      const easeOut = 1 - Math.pow(1 - t, 5);
      currentRotation = startRotation + totalDelta * easeOut;
      drawWheel(currentRotation);

      if (t < 1) {
        requestAnimationFrame(animate);
      } else {
        isSpinning = false;
        spinBtn.disabled = false;
        centerHubBtn.disabled = false;

        const actualIndex = getWinningSliceIndex(currentRotation);
        selectedPrize = prizes[actualIndex];
        wonPrizeTitle.textContent = selectedPrize.fullTitle;
        wonPrizeDesc.textContent = selectedPrize.description;

        preSpinBox.classList.add("hidden");
        postSpinBox.classList.remove("hidden");
        launchConfetti();
      }
    }

    requestAnimationFrame(animate);
  }

  spinBtn.addEventListener("click", startSpin);
  centerHubBtn.addEventListener("click", startSpin);
  respinBtn.addEventListener("click", () => {
    postSpinBox.classList.add("hidden");
    preSpinBox.classList.remove("hidden");
    startSpin();
  });

  // Step Switching
  function setActiveStep(stepNumber) {
    spinStep.classList.toggle("hidden", stepNumber !== 1);
    formStep.classList.toggle("hidden", stepNumber !== 2);
    successStep.classList.toggle("hidden", stepNumber !== 3);

    stepIndicator1.className = `step-pill ${stepNumber === 1 ? "is-active" : "is-done"}`;
    stepIndicator2.className = `step-pill ${
      stepNumber === 2 ? "is-active" : stepNumber > 2 ? "is-done" : ""
    }`;
    stepIndicator3.className = `step-pill ${stepNumber === 3 ? "is-active" : ""}`;
  }

  continueToFormBtn.addEventListener("click", () => {
    if (!selectedPrize) return;
    formPrizeName.textContent = selectedPrize.fullTitle;
    setActiveStep(2);
  });

  backToWheelBtn.addEventListener("click", () => {
    setActiveStep(1);
  });

  // Form Validation & FormSubmit.co Submission
  function setFieldError(name, message) {
    const errorEl = document.querySelector(`[data-error-for="${name}"]`);
    if (errorEl) errorEl.textContent = message || "";
    const inputEl = claimForm.elements[name];
    if (inputEl && inputEl.classList) {
      inputEl.classList.toggle("is-invalid", Boolean(message));
    }
  }

  function showAlert(message, isInfo = false) {
    formAlert.textContent = message;
    formAlert.classList.remove("hidden", "info");
    if (isInfo) formAlert.classList.add("info");
  }

  function hideAlert() {
    formAlert.textContent = "";
    formAlert.classList.add("hidden");
    formAlert.classList.remove("info");
  }

  claimForm.addEventListener("input", (event) => {
    if (event.target && event.target.name) {
      setFieldError(event.target.name, "");
      hideAlert();
    }
  });

  function setSubmitting(loading) {
    submitBtn.disabled = loading;
    btnLabel.textContent = loading ? "Submitting..." : "Submit Claim Details";
    btnSpinner.classList.toggle("hidden", !loading);
  }

  claimForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (claimForm._honey && claimForm._honey.value) {
      return;
    }

    const nameInput = claimForm.querySelector('[name="fullName"]');
    const nickInput = claimForm.querySelector('[name="nickname"]');
    const fullName =
      (nameInput && nameInput.value ? nameInput.value.trim() : "") || "(Not provided)";
    const nickname =
      (nickInput && nickInput.value ? nickInput.value.trim() : "") || "(Not provided)";

    if (isFileProtocol) {
      showAlert(
        "Opened from disk (file://). Host this folder on Netlify Drop, GitHub Pages, or a local server so FormSubmit.co can deliver emails.",
        true
      );
      return;
    }

    if (isPlaceholder) {
      showAlert(
        "Setup required: Open config.js and replace YOUR_EMAIL_HERE with your email address before sharing.",
        true
      );
      return;
    }

    const prizeWon = selectedPrize ? selectedPrize.fullTitle : "Mystery Dummy Prize";
    const prizeDesc = selectedPrize ? selectedPrize.description : "";
    const claimRef = `PRANK-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const endpoint = `https://formsubmit.co/ajax/${encodeURIComponent(recipient)}`;

    const payload = {
      "Name": fullName,
      "Nickname": nickname,
      "Spun Dummy Prize": prizeWon,
      "Prize Note": prizeDesc,
      "Claim Reference": claimRef,
      "Submitted At": new Date().toLocaleString(),
      _subject: config.emailSubject || `Spin Wheel Prank Submission from ${fullName}`,
      _template: "table",
      _captcha: "false"
    };

    setSubmitting(true);
    hideAlert();

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json().catch(() => ({}));
      const isSuccess =
        response.ok && (data.success === true || data.success === "true");

      if (isSuccess) {
        document.getElementById("receiptRef").textContent = claimRef;
        document.getElementById("receiptName").textContent = fullName;
        document.getElementById("receiptNickname").textContent = nickname;
        document.getElementById("receiptPrize").textContent = prizeWon;
        setActiveStep(3);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      const msg = data && data.message ? String(data.message) : "";
      if (msg.toLowerCase().includes("activat")) {
        showAlert(
          "FormSubmit activation needed: Check your inbox for the 'Activate Form' email from FormSubmit.co and click the link once.",
          true
        );
      } else {
        showAlert("Could not submit right now. Please try again in a moment.");
      }
    } catch (_err) {
      showAlert("Connection error while submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  });
})();

