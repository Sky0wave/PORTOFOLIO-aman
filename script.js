const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const revealItems = document.querySelectorAll(".reveal");
const contactForm = document.querySelector(".contact-form");
const vaultGrid = document.querySelector("#vaultGrid");
const vaultModal = document.querySelector("#vaultModal");
const vaultModalClose = document.querySelector("#vaultModalClose");
const vaultAccessForm = document.querySelector("#vaultAccessForm");
const vaultAccessInput = document.querySelector("#vaultAccessInput");
const vaultAccessNote = document.querySelector("#vaultAccessNote");
const vaultLockState = document.querySelector("#vaultLockState");
const unlockVaultButton = document.querySelector("#unlockVaultButton");
const lightbox = document.querySelector("#lightbox");
const lightboxMedia = document.querySelector("#lightboxMedia");
const lightboxTitle = document.querySelector("#lightboxTitle");
const lightboxMeta = document.querySelector("#lightboxMeta");
const lightboxClose = document.querySelector("#lightboxClose");
const whatsappFloat = document.querySelector("#whatsappFloat");
const heroVisual = document.querySelector(".hero-visual");
const vaultItems = Array.isArray(window.vaultItems) ? window.vaultItems : [];
const contactConfig = window.contactConfig || {
  whatsappNumber: "9582018983",
  email: "a3016996@gmail.com",
  whatsappMessage: "Hi, I want to book a wedding video editing project.",
  vaultAccessCode: "123456",
  webhookUrl: ""
};

let vaultUnlocked = false;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("is-open");
    document.body.classList.toggle("menu-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      siteNav.classList.remove("is-open");
      document.body.classList.remove("menu-open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 }
);

revealItems.forEach((item, index) => {
  item.style.transitionDelay = `${Math.min(index * 45, 280)}ms`;
  revealObserver.observe(item);
});

if (heroVisual && !prefersReducedMotion) {
  heroVisual.addEventListener("pointermove", (event) => {
    const rect = heroVisual.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * 10;
    const rotateX = (0.5 - y) * 8;
    heroVisual.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.01)`;
  });

  heroVisual.addEventListener("pointerleave", () => {
    heroVisual.style.transform = "";
  });
}

const openVaultModal = () => {
  if (!vaultModal) return;
  vaultModal.classList.add("is-open");
  vaultModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("menu-open");
  if (vaultAccessInput) {
    window.setTimeout(() => vaultAccessInput.focus(), 50);
  }
};

const closeVaultModal = () => {
  if (!vaultModal) return;
  vaultModal.classList.remove("is-open");
  vaultModal.setAttribute("aria-hidden", "true");
  if (!lightbox || !lightbox.classList.contains("is-open")) {
    document.body.classList.remove("menu-open");
  }
};

const closeLightbox = () => {
  const activeVideo = lightboxMedia ? lightboxMedia.querySelector("video") : null;
  if (activeVideo) {
    activeVideo.pause();
    activeVideo.currentTime = 0;
  }

  if (lightbox) {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
  }

  if (lightboxMedia) {
    lightboxMedia.innerHTML = "";
  }

  if (!vaultModal || !vaultModal.classList.contains("is-open")) {
    document.body.classList.remove("menu-open");
  }
};

const setVaultUnlocked = () => {
  vaultUnlocked = true;

  if (vaultGrid) {
    vaultGrid.classList.remove("is-locked");
  }

  if (vaultLockState) {
    vaultLockState.innerHTML =
      "<p>Vault unlocked. Clients can now open collage tiles and watch videos fullscreen.</p>";
  }

  if (unlockVaultButton) {
    unlockVaultButton.textContent = "Vault Unlocked";
    unlockVaultButton.disabled = true;
  }

  if (vaultAccessInput) {
    vaultAccessInput.value = "";
  }

  if (vaultAccessNote) {
    vaultAccessNote.textContent = "Access granted.";
  }

  closeVaultModal();
};

if (unlockVaultButton) {
  unlockVaultButton.addEventListener("click", openVaultModal);
}

if (vaultModalClose) {
  vaultModalClose.addEventListener("click", closeVaultModal);
}

if (vaultModal) {
  vaultModal.addEventListener("click", (event) => {
    if (event.target === vaultModal) {
      closeVaultModal();
    }
  });
}

if (vaultAccessForm) {
  vaultAccessForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!vaultAccessInput || !vaultAccessNote) return;

    if (vaultAccessInput.value.trim() === contactConfig.vaultAccessCode) {
      setVaultUnlocked();
      return;
    }

    vaultAccessNote.textContent = "Wrong code. Please try again.";
  });
}

if (vaultGrid) {
  vaultGrid.innerHTML = vaultItems
    .map((item, index) => {
      const preview = item.type === "video"
        ? `
          <div class="vault-thumb">
            <img src="${item.poster}" alt="${item.title}" />
            <span class="vault-badge">Video</span>
          </div>
        `
        : `
          <div class="vault-thumb">
            <img src="${item.src}" alt="${item.title}" />
            <span class="vault-badge">Photo</span>
          </div>
        `;

      return `
        <article class="vault-card vault-card-${item.size || "small"} reveal">
          <button class="vault-open" type="button" data-vault-index="${index}">
            ${preview}
            <span class="vault-body">
              <span class="vault-meta">${item.event}</span>
              <strong>${item.title}</strong>
            </span>
          </button>
        </article>
      `;
    })
    .join("");

  vaultGrid.querySelectorAll(".reveal").forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index * 55, 320)}ms`;
    revealObserver.observe(item);
  });

  vaultGrid.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-vault-index]");
    if (!trigger) return;

    if (!vaultUnlocked) {
      openVaultModal();
      return;
    }

    const item = vaultItems[Number(trigger.dataset.vaultIndex)];
    if (!item || !lightbox || !lightboxMedia || !lightboxTitle || !lightboxMeta) return;

    lightboxMedia.innerHTML = item.type === "video"
      ? `<video controls playsinline autoplay poster="${item.poster}" src="${item.src}"></video>`
      : `<img src="${item.src}" alt="${item.title}" />`;

    lightboxTitle.textContent = item.title;
    lightboxMeta.textContent = item.event;
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("menu-open");

    const activeVideo = lightboxMedia.querySelector("video");
    if (activeVideo) {
      activeVideo.muted = false;
      activeVideo.play().catch(() => {});
    }
  });
}

if (lightbox && lightboxClose) {
  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });
}

if (whatsappFloat) {
  const message = encodeURIComponent(contactConfig.whatsappMessage);
  whatsappFloat.href = `https://wa.me/${contactConfig.whatsappNumber}?text=${message}`;
}

if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const button = contactForm.querySelector("button");
    if (!button) return;

    const formData = new FormData(contactForm);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const projectType = String(formData.get("projectType") || "").trim();
    const budgetRange = String(formData.get("budgetRange") || "").trim();
    const preferredContact = String(formData.get("preferredContact") || "").trim();
    const deadline = String(formData.get("deadline") || "").trim();
    const brief = String(formData.get("brief") || "").trim();

    const inquiryText = [
      "New booking inquiry",
      `Name: ${name}`,
      `Email: ${email}`,
      `Project Type: ${projectType}`,
      `Budget Range: ${budgetRange}`,
      `Preferred Contact: ${preferredContact}`,
      `Deadline: ${deadline || "Not specified"}`,
      `Project Brief: ${brief}`
    ].join("\n");

    const whatsappUrl =
      `https://wa.me/${contactConfig.whatsappNumber}?text=${encodeURIComponent(inquiryText)}`;
    const mailSubject = encodeURIComponent(`Booking Inquiry from ${name || "Website Client"}`);
    const mailBody = encodeURIComponent(inquiryText);
    const mailtoUrl = `mailto:${contactConfig.email}?subject=${mailSubject}&body=${mailBody}`;

    const originalLabel = button.textContent;
    button.textContent = "Opening WhatsApp & Email";
    button.disabled = true;

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    window.location.href = mailtoUrl;

    if (contactConfig.webhookUrl) {
      fetch(contactConfig.webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name,
          email,
          projectType,
          budgetRange,
          preferredContact,
          deadline,
          brief,
          createdAt: new Date().toISOString()
        })
      }).catch(() => {});
    }

    window.setTimeout(() => {
      button.textContent = originalLabel;
      button.disabled = false;
      contactForm.reset();
    }, 2400);
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && lightbox && lightbox.classList.contains("is-open")) {
    closeLightbox();
  }

  if (event.key === "Escape" && vaultModal && vaultModal.classList.contains("is-open")) {
    closeVaultModal();
  }
});
