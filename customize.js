(() => {
  const PREVIEW_STORAGE_KEY = "spin_prank_custom_draft_v1";

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  const baseConfig = window.SPIN_PRANK_CONFIG || {};
  let draftConfig = deepClone(baseConfig);

  // Restore saved draft in customizer if user previously edited
  try {
    const saved = localStorage.getItem(PREVIEW_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.images && parsed.promo) {
        draftConfig = parsed;
      }
    }
  } catch (_e) {
    // Ignore storage access errors
  }

  const statusToast = document.getElementById("statusToast");
  const emailInput = document.getElementById("emailInput");
  const subjectInput = document.getElementById("subjectInput");
  const ribbonInput = document.getElementById("ribbonInput");
  const headlineInput = document.getElementById("headlineInput");
  const subheadlineInput = document.getElementById("subheadlineInput");

  const heroPreview = document.getElementById("heroPreview");
  const heroSizeInfo = document.getElementById("heroSizeInfo");
  const heroUrlInput = document.getElementById("heroUrlInput");
  const heroBadgeInput = document.getElementById("heroBadgeInput");
  const heroFitSelect = document.getElementById("heroFitSelect");
  const prizeSlotsContainer = document.getElementById("prizeSlotsContainer");

  function showToast(msg) {
    statusToast.textContent = msg;
    statusToast.classList.remove("hidden");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      statusToast.classList.add("hidden");
    }, 5000);
  }

  function saveDraft() {
    try {
      localStorage.setItem(PREVIEW_STORAGE_KEY, JSON.stringify(draftConfig));
    } catch (_e) {
      // Ignore quota exceeded if huge data URLs
    }
  }

  // Compress raster image files via canvas so exported config.js stays compact & fast
  function processImageFile(file, maxWidth) {
    return new Promise((resolve, reject) => {
      if (file.type === "image/svg+xml" || file.type === "image/gif") {
        const reader = new FileReader();
        reader.onload = () => {
          const kind = file.type === "image/gif" ? "GIF" : "SVG";
          resolve({
            dataUrl: String(reader.result),
            label: `${Math.max(1, Math.round(file.size / 1024))} KB ${kind}`
          });
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
        return;
      }

      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const targetW = Math.round(img.width * scale);
          const targetH = Math.round(img.height * scale);

          const canvas = document.createElement("canvas");
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, targetW, targetH);

          // Keep PNG if original is PNG with potential transparency, otherwise WebP/JPEG
          const usePng = file.type === "image/png" && file.size < 350000;
          const outMime = usePng ? "image/png" : "image/jpeg";
          const dataUrl = canvas.toDataURL(outMime, 0.84);
          const approxKb = Math.max(1, Math.round((dataUrl.length * 0.75) / 1024));
          resolve({ dataUrl, label: `${targetW}x${targetH} (${approxKb} KB)` });
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  function formatImageSourceLabel(src) {
    if (!src) return "No image";
    if (src.startsWith("data:")) {
      const kb = Math.max(1, Math.round((src.length * 0.75) / 1024));
      return `Embedded image (~${kb} KB)`;
    }
    return src;
  }

  function bindDropAndUpload(dropZoneEl, onFileSelected) {
    ["dragenter", "dragover"].forEach((evt) => {
      dropZoneEl.addEventListener(evt, (e) => {
        e.preventDefault();
        dropZoneEl.classList.add("is-dragover");
      });
    });

    ["dragleave", "drop"].forEach((evt) => {
      dropZoneEl.addEventListener(evt, (e) => {
        e.preventDefault();
        dropZoneEl.classList.remove("is-dragover");
      });
    });

    dropZoneEl.addEventListener("drop", (e) => {
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file && file.type.startsWith("image/")) {
        onFileSelected(file);
      }
    });
  }

  function renderUI() {
    emailInput.value = draftConfig.recipientEmail || "";
    subjectInput.value = draftConfig.emailSubject || "";
    ribbonInput.value = (draftConfig.promo && draftConfig.promo.ribbonText) || "";
    headlineInput.value = (draftConfig.promo && draftConfig.promo.headline) || "";
    subheadlineInput.value = (draftConfig.promo && draftConfig.promo.subheadline) || "";

    const hero = draftConfig.images.heroBanner;
    heroPreview.src = hero.src;
    heroPreview.style.objectFit = hero.fit || "cover";
    heroUrlInput.value = hero.src.startsWith("data:") ? "" : hero.src;
    heroBadgeInput.value = hero.badge || "";
    heroFitSelect.value = hero.fit || "cover";
    heroSizeInfo.textContent = formatImageSourceLabel(hero.src);

    renderPrizeEditors();
  }

  function renderPrizeEditors() {
    prizeSlotsContainer.innerHTML = "";
    const showcase = draftConfig.images.prizeShowcase || [];

    showcase.forEach((item, index) => {
      const card = document.createElement("div");
      card.className = "prize-editor-card";

      const head = document.createElement("div");
      head.className = "prize-editor-head";
      const label = document.createElement("strong");
      label.textContent = `Prize Image Slot ${index + 1}`;
      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "btn-ghost";
      resetBtn.textContent = "Reset";
      resetBtn.addEventListener("click", () => {
        const orig = baseConfig.images.prizeShowcase[index];
        draftConfig.images.prizeShowcase[index] = deepClone(orig);
        saveDraft();
        renderPrizeEditors();
      });
      head.appendChild(label);
      head.appendChild(resetBtn);

      const dropZone = document.createElement("div");
      dropZone.className = "drop-zone";
      const previewImg = document.createElement("img");
      previewImg.src = item.src;
      previewImg.alt = item.title;
      previewImg.style.objectFit = item.fit || "cover";
      const overlay = document.createElement("div");
      overlay.className = "drop-overlay";
      overlay.innerHTML = "<span>Drop image here</span>";
      dropZone.appendChild(previewImg);
      dropZone.appendChild(overlay);

      const uploadRow = document.createElement("div");
      uploadRow.className = "upload-row";
      const fileLabel = document.createElement("label");
      fileLabel.className = "file-btn";
      fileLabel.innerHTML = `<span>Upload Photo</span><input type="file" accept="image/*" />`;
      const sizeSpan = document.createElement("span");
      sizeSpan.className = "size-badge";
      sizeSpan.textContent = formatImageSourceLabel(item.src);
      uploadRow.appendChild(fileLabel);
      uploadRow.appendChild(sizeSpan);

      const urlField = document.createElement("div");
      urlField.className = "field";
      urlField.innerHTML = `<label>Image URL / Path</label><input type="text" placeholder="assets/prize-${index + 1}.jpg or https://..." />`;
      const urlInput = urlField.querySelector("input");
      urlInput.value = item.src.startsWith("data:") ? "" : item.src;

      const titleField = document.createElement("div");
      titleField.className = "field";
      titleField.innerHTML = `<label>Card Title</label><input type="text" />`;
      const titleInput = titleField.querySelector("input");
      titleInput.value = item.title || "";

      const captionField = document.createElement("div");
      captionField.className = "field";
      captionField.innerHTML = `<label>Card Caption</label><input type="text" />`;
      const captionInput = captionField.querySelector("input");
      captionInput.value = item.caption || "";

      const tagField = document.createElement("div");
      tagField.className = "field";
      tagField.innerHTML = `<label>Corner Tag (empty to hide)</label><input type="text" />`;
      const tagInput = tagField.querySelector("input");
      tagInput.value = item.tag || "";

      const handleUpload = async (file) => {
        const result = await processImageFile(file, 800);
        draftConfig.images.prizeShowcase[index].src = result.dataUrl;
        previewImg.src = result.dataUrl;
        urlInput.value = "";
        sizeSpan.textContent = result.label;
        saveDraft();
        showToast(`Updated Prize Card ${index + 1} image (${result.label}).`);
      };

      fileLabel.querySelector("input").addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (file) handleUpload(file);
      });
      bindDropAndUpload(dropZone, handleUpload);

      urlInput.addEventListener("input", () => {
        const val = urlInput.value.trim();
        if (val) {
          draftConfig.images.prizeShowcase[index].src = val;
          previewImg.src = val;
          sizeSpan.textContent = val;
          saveDraft();
        }
      });

      titleInput.addEventListener("input", () => {
        draftConfig.images.prizeShowcase[index].title = titleInput.value;
        saveDraft();
      });

      captionInput.addEventListener("input", () => {
        draftConfig.images.prizeShowcase[index].caption = captionInput.value;
        saveDraft();
      });

      tagInput.addEventListener("input", () => {
        draftConfig.images.prizeShowcase[index].tag = tagInput.value;
        saveDraft();
      });

      card.appendChild(head);
      card.appendChild(dropZone);
      card.appendChild(uploadRow);
      card.appendChild(urlField);
      card.appendChild(titleField);
      card.appendChild(captionField);
      card.appendChild(tagField);
      prizeSlotsContainer.appendChild(card);
    });
  }

  // Hero banner listeners
  const heroUploadInput = document.querySelector("[data-upload-slot='heroBanner']");
  const heroDropZone = document.querySelector("[data-drop-slot='heroBanner']");

  async function handleHeroFile(file) {
    const result = await processImageFile(file, 1280);
    draftConfig.images.heroBanner.src = result.dataUrl;
    if (draftConfig.images.heroBanner.badge === "PROMO BANNER SLOT") {
      draftConfig.images.heroBanner.badge = "";
      heroBadgeInput.value = "";
    }
    heroPreview.src = result.dataUrl;
    heroUrlInput.value = "";
    heroSizeInfo.textContent = result.label;
    saveDraft();
    showToast(`Updated Hero Banner image (${result.label}).`);
  }

  heroUploadInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) handleHeroFile(file);
  });
  bindDropAndUpload(heroDropZone, handleHeroFile);

  heroUrlInput.addEventListener("input", () => {
    const val = heroUrlInput.value.trim();
    if (val) {
      draftConfig.images.heroBanner.src = val;
      heroPreview.src = val;
      heroSizeInfo.textContent = val;
      saveDraft();
    }
  });

  heroBadgeInput.addEventListener("input", () => {
    draftConfig.images.heroBanner.badge = heroBadgeInput.value;
    saveDraft();
  });

  heroFitSelect.addEventListener("change", () => {
    draftConfig.images.heroBanner.fit = heroFitSelect.value;
    heroPreview.style.objectFit = heroFitSelect.value;
    saveDraft();
  });

  document.querySelector("[data-reset-slot='heroBanner']").addEventListener("click", () => {
    draftConfig.images.heroBanner = deepClone(baseConfig.images.heroBanner);
    saveDraft();
    renderUI();
  });

  // Text & Email input listeners
  emailInput.addEventListener("input", () => {
    draftConfig.recipientEmail = emailInput.value.trim() || "YOUR_EMAIL_HERE";
    saveDraft();
  });
  subjectInput.addEventListener("input", () => {
    draftConfig.emailSubject = subjectInput.value;
    saveDraft();
  });
  ribbonInput.addEventListener("input", () => {
    draftConfig.promo.ribbonText = ribbonInput.value;
    saveDraft();
  });
  headlineInput.addEventListener("input", () => {
    draftConfig.promo.headline = headlineInput.value;
    saveDraft();
  });
  subheadlineInput.addEventListener("input", () => {
    draftConfig.promo.subheadline = subheadlineInput.value;
    saveDraft();
  });

  // Actions: Preview, Download config.js, Reset All
  function openPreview() {
    saveDraft();
    window.open("index.html?preview=1", "_blank");
  }

  function downloadConfigFile() {
    saveDraft();
    const serialized = JSON.stringify(draftConfig, null, 2);
    const fileText =
      "/**\n" +
      " * Generated by Spin Wheel Prank Customizer\n" +
      " * Replace config.js in your project folder with this file before hosting.\n" +
      " */\n" +
      `window.SPIN_PRANK_CONFIG = ${serialized};\n`;

    const blob = new Blob([fileText], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "config.js";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    showToast("Downloaded updated config.js! Replace the existing config.js in your folder before hosting.");
  }

  document.getElementById("previewPageBtn").addEventListener("click", openPreview);
  document.getElementById("previewPageBtnBottom").addEventListener("click", openPreview);
  document.getElementById("downloadConfigBtn").addEventListener("click", downloadConfigFile);
  document.getElementById("downloadConfigBtnBottom").addEventListener("click", downloadConfigFile);

  document.getElementById("resetAllBtn").addEventListener("click", () => {
    draftConfig = deepClone(baseConfig);
    try {
      localStorage.removeItem(PREVIEW_STORAGE_KEY);
    } catch (_e) {
      // ignore
    }
    renderUI();
    showToast("Reset all images and text back to defaults.");
  });

  renderUI();
})();
