// TEMPORARY CLOSURES: change a location to true, then back to false after reopening.
// Presentation only: metadata, structured data, and regular business hours stay intact.
const TEMPORARY_LOCATION_CLOSURES = {
  sevierville: false,
  ooltewah: false,
  chattanooga: false,
};

// INCLEMENT WEATHER: change a location to true when it is closing early today.
// Reset to false when regular hours resume. Maintenance closures take priority.
const INCLEMENT_WEATHER_CLOSURES = {
  sevierville: false,
  ooltewah: false,
  chattanooga: false,
};

// Date-specific exceptions: do not repeat these hours in future years.
const HOLIDAY_HOURS = {
  "2026-12-24": { name: "Christmas Eve", closed: false },
  "2026-12-25": { name: "Christmas Day", closed: true },
  "2026-12-31": { name: "New Year's Eve", closed: false },
};
const LOCATION_TIME_ZONE = "America/New_York";

function getLocationDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: LOCATION_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function getHolidayHours(locationKey, date = new Date()) {
  if (!["sevierville", "ooltewah"].includes(locationKey)) return null;
  return HOLIDAY_HOURS[getLocationDateKey(date)] || null;
}

document.addEventListener("DOMContentLoaded", () => {
  const SITE_LOCATIONS = {
    sevierville: {
      name: "Sevierville",
      status: "open",
      address: "994 Parkway",
      city: "Sevierville",
      state: "TN",
      zip: "37862",
      phone: "865-286-9051",
      phoneHref: "tel:+18652869051",
      mapTitle: "Map showing Smoky Express Car Wash in Sevierville, Tennessee",
      mapSrc:
        "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3233.884647839153!2d-83.57397301174258!3d35.8518319497732!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x885bf93345313adb%3A0x48024f86b06e75f6!2sSmoky%20Express%20Car%20Wash!5e0!3m2!1sen!2sus!4v1774367775602!5m2!1sen!2sus",
    },
    ooltewah: {
      name: "Ooltewah",
      status: "open",
      address: "9025 Jac Cate Rd",
      city: "Ooltewah",
      state: "TN",
      zip: "37363",
      phone: "423-910-0020",
      phoneHref: "tel:+14239100020",
      mapTitle: "Map showing 9025 Jac Cate Rd in Ooltewah, Tennessee",
      mapSrc:
        "https://www.google.com/maps?q=9025%20Jac%20Cate%20Rd%2C%20Ooltewah%2C%20TN%2037363&output=embed",
    },
    chattanooga: {
      name: "Chattanooga",
      status: "coming-soon",
      address: "4907 TN-58",
      city: "Chattanooga",
      state: "TN",
      zip: "37416",
      phone: "",
      phoneHref: "",
      mapTitle: "Map showing 4907 TN-58 in Chattanooga, Tennessee",
      mapSrc:
        "https://www.google.com/maps?q=4907%20TN-58%2C%20Chattanooga%2C%20TN%2037416&output=embed",
    },
  };

  const DEFAULT_SITE_LOCATION = "sevierville";

  const TEMPORARY_CLOSURE_MESSAGE =
    "Closed today for a mechanical repair. We expect to reopen tomorrow, once repairs are complete.";
  const INCLEMENT_WEATHER_MESSAGE =
    "This wash location is closing early today due to inclement weather. Check Google for updated hours.";

  function getLocationNotice(locationKey) {
    // Resolve priority once so all notices and location details stay consistent.
    if (TEMPORARY_LOCATION_CLOSURES[locationKey] === true) {
      return {
        type: "maintenance",
        status: "Closed today · Reopening soon",
        label: "Closed today",
        message: TEMPORARY_CLOSURE_MESSAGE,
      };
    }

    const holiday = getHolidayHours(locationKey);
    const holidayNotice = holiday
      ? {
          type: "holiday",
          closed: holiday.closed,
          label: holiday.name,
          status: holiday.closed
            ? `Closed today · ${holiday.name}`
            : `TODAY · 8 AM TO 5 PM · ${holiday.name}`,
          message: holiday.closed
            ? `Closed today for ${holiday.name}.`
            : `Open today from 8 AM to 5 PM for ${holiday.name}.`,
        }
      : null;

    // A full holiday closure takes priority over an early weather closing.
    if (holidayNotice?.closed) return holidayNotice;

    if (INCLEMENT_WEATHER_CLOSURES[locationKey] === true) {
      return {
        type: "weather",
        status: "Closing early today · Check Google for hours",
        label: "Inclement Weather",
        message: INCLEMENT_WEATHER_MESSAGE,
      };
    }

    return holidayNotice;
  }

  function initializeTemporaryClosures() {
    document.querySelector(".temporary-closure-notice")?.remove();
    const pagePath = getComparablePath(window.location.pathname).replace(/\/$/, "") || "/";
    const closedLocations = Object.keys(SITE_LOCATIONS).filter((key) => {
      // The homepage shows all notices; each location page shows only its own.
      if (pagePath !== "/" && pagePath !== `/locations/${key}`) return false;
      const notice = getLocationNotice(key);
      return notice && notice.type !== "holiday";
    });

    if (!closedLocations.length) return;

    const notice = document.createElement("aside");
    notice.className = "temporary-closure-notice";
    notice.setAttribute("role", "status");
    notice.setAttribute("aria-label", "Temporary location notices");

    closedLocations.forEach((key) => {
      const locationNotice = getLocationNotice(key);
      const message = document.createElement("p");
      const label = document.createElement("strong");
      label.textContent = `${SITE_LOCATIONS[key].name} · ${locationNotice.label}`;
      const detail = document.createElement("span");
      detail.textContent = locationNotice.message;
      message.append(label, detail);

      if (locationNotice.type === "weather") {
        const googleLink = document.createElement("a");
        const query = `Smoky Express Car Wash ${getLocationAddress(SITE_LOCATIONS[key])}`;
        googleLink.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
        googleLink.textContent = `Check ${SITE_LOCATIONS[key].name} hours on Google`;
        message.append(googleLink);
      }

      notice.append(message);
    });

    document.querySelector(".holiday-banner, .grand-opening-banner, main")?.before(notice);
  }

  function getLocationStatus(locationKey) {
    const location = getLocationByKey(locationKey);
    return getLocationNotice(locationKey)?.status ||
      (location.status === "open" ? "TODAY · 8 AM TO 7 PM" : "Coming soon");
  }

  function initializeLiveHours() {
    const originalClosureCopy = new Map(
      Array.from(document.querySelectorAll("[data-location-closure]"), (item) =>
        [item, item.textContent]),
    );
    let lastDateKey;

    function refreshHours() {
      const dateKey = getLocationDateKey();
      if (dateKey === lastDateKey) return;
      lastDateKey = dateKey;

      document.querySelectorAll("[data-holiday-banner]").forEach((banner) => {
        banner.hidden = dateKey < "2026-12-01" || dateKey > "2026-12-31";
      });

      document.querySelectorAll("[data-location-status]").forEach((item) => {
        const key = item.dataset.locationStatus;
        const notice = getLocationNotice(key);
        item.textContent = getLocationStatus(key);
        item.classList.toggle("is-temporarily-closed",
          notice?.type === "maintenance" || notice?.closed === true);
        item.classList.toggle("is-closing-early",
          notice?.type === "weather" || (notice?.type === "holiday" && !notice.closed));
      });

      document.querySelectorAll("[data-location-hours]").forEach((item) => {
        const keys = item.dataset.locationHours.split(" ");
        item.textContent = keys.map((key) => {
          const notice = getLocationNotice(key);
          const location = getLocationByKey(key);
          const hours = notice?.message || (location.status === "open"
            ? "Today: 8 AM–7 PM"
            : "Coming soon");
          // Keep weather / maintenance notices brief in menus and footers.
          return `${location.name}: ${notice && notice.type !== "holiday" ? notice.status : hours}`;
        }).join(" · ");
      });

      originalClosureCopy.forEach((original, item) => {
        const notice = getLocationNotice(item.dataset.locationClosure);
        item.textContent = notice
          ? notice.type === "maintenance"
            ? item.dataset.closureCopy || notice.message
            : notice.status
          : original;
      });

      initializeTemporaryClosures();
      if (document.querySelector("[data-location-selector]")) {
        setLocationPanel(document.documentElement.dataset.selectedLocation || DEFAULT_SITE_LOCATION);
      }
    }

    refreshHours();
    // Recheck after midnight and when a suspended tab is opened again.
    window.setInterval(refreshHours, 60 * 1000);
    document.addEventListener("visibilitychange", refreshHours);
    window.addEventListener("focus", refreshHours);
  }

  const ATTRIBUTION_QUERY_KEYS = [
    "src",
    "sub",
    "ref",
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_content",
    "utm_term",
  ];
  const INTERNAL_ATTRIBUTION_SUB_VALUES = new Set([
    "nav",
    "site_banner",
    "homepage_banner",
    "location_page",
  ]);
  const INTERNAL_ATTRIBUTION_REF_VALUES = new Set([
    "site_nav",
    "homepage_banner",
    "sevierville",
    "ooltewah",
    "chattanooga",
  ]);

  function getCurrentAttributionParams() {
    if (window.SmokyAttribution?.getOriginalParams) {
      return window.SmokyAttribution.getOriginalParams();
    }

    const currentParams = new URLSearchParams(window.location.search);
    const attributionParams = new URLSearchParams();

    ATTRIBUTION_QUERY_KEYS.forEach((key) => {
      const value = currentParams.get(key);

      if (value) {
        attributionParams.set(key, value);
      }
    });

    return attributionParams;
  }

  function hasAttributionParams(attributionParams) {
    if (window.SmokyAttribution?.hasAttributionParams) {
      return window.SmokyAttribution.hasAttributionParams(attributionParams);
    }

    return ATTRIBUTION_QUERY_KEYS.some((key) => attributionParams.has(key));
  }

  function getNormalizedAttributionParam(attributionParams, key) {
    return String(attributionParams.get(key) || "")
      .trim()
      .toLowerCase();
  }

  function isInternalOnlyAttribution(attributionParams) {
    if (window.SmokyAttribution?.isInternalOnlyAttribution) {
      return window.SmokyAttribution.isInternalOnlyAttribution(
        attributionParams,
      );
    }

    const hasUtmParams = ATTRIBUTION_QUERY_KEYS.some((key) => {
      return key.startsWith("utm_") && attributionParams.has(key);
    });

    if (!hasAttributionParams(attributionParams) || hasUtmParams) {
      return false;
    }

    const src = getNormalizedAttributionParam(attributionParams, "src");
    const sub = getNormalizedAttributionParam(attributionParams, "sub");
    const ref = getNormalizedAttributionParam(attributionParams, "ref");

    if (!src && !sub && ref && INTERNAL_ATTRIBUTION_REF_VALUES.has(ref)) {
      return true;
    }

    if (src !== "website") {
      return false;
    }

    if (!sub && !ref) {
      return true;
    }

    return (
      (!sub || INTERNAL_ATTRIBUTION_SUB_VALUES.has(sub)) &&
      (!ref || INTERNAL_ATTRIBUTION_REF_VALUES.has(ref))
    );
  }

  function applyAttributionParams(url, attributionParams) {
    ATTRIBUTION_QUERY_KEYS.forEach((key) => {
      if (attributionParams.has(key)) {
        url.searchParams.set(key, attributionParams.get(key));
      } else {
        url.searchParams.delete(key);
      }
    });

    return url;
  }

  function getAttributionParamsFromUrl(url) {
    if (window.SmokyAttribution?.getAttributionParamsFromSearch) {
      return window.SmokyAttribution.getAttributionParamsFromSearch(url.search);
    }

    const params = new URLSearchParams();

    ATTRIBUTION_QUERY_KEYS.forEach((key) => {
      const value = url.searchParams.get(key);

      if (value) {
        params.set(key, value);
      }
    });

    return params;
  }

  function stripAttributionParams(url) {
    ATTRIBUTION_QUERY_KEYS.forEach((key) => {
      url.searchParams.delete(key);
    });

    return url;
  }

  function applySessionAttributionToUrl(url, attributionParams) {
    if (window.SmokyAttribution?.applyOriginalToUrl) {
      return window.SmokyAttribution.applyOriginalToUrl(url);
    }

    if (hasAttributionParams(attributionParams)) {
      return applyAttributionParams(url, attributionParams);
    }

    if (isInternalOnlyAttribution(getAttributionParamsFromUrl(url))) {
      return stripAttributionParams(url);
    }

    return url;
  }

  function getRelativeUrl(url) {
    return `${url.pathname}${url.search}${url.hash}`;
  }

  function preserveAttributionAcrossInternalLinks() {
    const attributionParams = getCurrentAttributionParams();

    document.querySelectorAll("a[href]").forEach((link) => {
      const href = link.getAttribute("href");

      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        href.startsWith("javascript:")
      ) {
        return;
      }

      let url;

      try {
        url = new URL(href, window.location.href);
      } catch (error) {
        return;
      }

      if (url.origin !== window.location.origin) {
        return;
      }

      link.setAttribute(
        "href",
        getRelativeUrl(applySessionAttributionToUrl(url, attributionParams)),
      );
    });
  }

  function initializeAttributionButtons() {
    document.querySelectorAll("[data-attribution-href]").forEach((button) => {
      const fallbackHref = button.getAttribute("data-attribution-href");

      if (!fallbackHref) {
        return;
      }

      button.addEventListener("click", () => {
        if (button.disabled) {
          return;
        }

        const destination = new URL(fallbackHref, window.location.href);
        const attributionParams = getCurrentAttributionParams();

        window.location.href = getRelativeUrl(
          applySessionAttributionToUrl(destination, attributionParams),
        );
      });
    });
  }

  function getLocationByKey(locationKey) {
    return SITE_LOCATIONS[locationKey] || SITE_LOCATIONS[DEFAULT_SITE_LOCATION];
  }

  function getLocationAddress(location) {
    return `${location.address}, ${location.city}, ${location.state} ${location.zip}`;
  }

  function setTextContent(selector, value) {
    document.querySelectorAll(selector).forEach((item) => {
      item.textContent = value;
    });
  }

  function setLocationPanel(locationKey) {
    const selectedLocation = getLocationByKey(locationKey);
    const isComingSoon = selectedLocation.status !== "open";
    const locationNotice = getLocationNotice(locationKey);
    const isTemporarilyClosed = locationNotice?.type === "maintenance" || locationNotice?.closed === true;
    const isClosingEarly = locationNotice?.type === "weather" ||
      (locationNotice?.type === "holiday" && !locationNotice.closed);
    const selectedAddress = getLocationAddress(selectedLocation);

    document.documentElement.dataset.selectedLocation = locationKey;

    document.querySelectorAll("[data-location-selector]").forEach((group) => {
      group.querySelectorAll("[data-location-option]").forEach((button) => {
        const isActive = button.dataset.locationOption === locationKey;

        button.classList.toggle("is-active", isActive);
        button.setAttribute("aria-pressed", isActive ? "true" : "false");
      });
    });

    document.querySelectorAll("[data-location-dependent]").forEach((panel) => {
      panel.classList.toggle("is-coming-soon", isComingSoon);
      panel.classList.toggle("is-temporarily-closed", isTemporarilyClosed);
      panel.classList.toggle("is-closing-early", isClosingEarly);
      panel.dataset.activeLocation = locationKey;
    });

    setTextContent("[data-selected-location-name]", selectedLocation.name);
    setTextContent("[data-selected-location-address]", selectedAddress);
    setTextContent(
      "[data-selected-location-status]",
      getLocationStatus(locationKey),
    );
    document
      .querySelectorAll("[data-selected-location-status]")
      .forEach((item) => {
        item.classList.toggle("is-temporarily-closed", isTemporarilyClosed);
        item.classList.toggle("is-closing-early", isClosingEarly);
      });

    const locationTitle = locationNotice?.type === "holiday"
      ? `${selectedLocation.name} · ${locationNotice.label}`
      : isTemporarilyClosed
      ? `${selectedLocation.name} · Back soon`
      : isClosingEarly
        ? `${selectedLocation.name} · Closing early today`
        : isComingSoon
          ? `Coming Soon In ${selectedLocation.name}`
          : `Visit Us In ${selectedLocation.name}`;
    setTextContent("[data-location-title]", locationTitle);
    setTextContent(
      "[data-location-note]",
      locationNotice?.message ||
        (isComingSoon
          ? "Coming soon."
          : "Chattanooga is coming soon. Select a location above for the address."),
    );

    document
      .querySelectorAll("[data-selected-location-phone]")
      .forEach((link) => {
        if (selectedLocation.phone && selectedLocation.phoneHref) {
          link.hidden = false;
          link.textContent = selectedLocation.phone;
          link.setAttribute("href", selectedLocation.phoneHref);
        } else {
          link.hidden = true;
          link.textContent = "";
          link.removeAttribute("href");
        }
      });

    document.querySelectorAll("[data-location-map]").forEach((container) => {
      const frame = container.querySelector("iframe");

      container.hidden = !selectedLocation.mapSrc;

      if (frame && selectedLocation.mapSrc) {
        frame.src = selectedLocation.mapSrc;
        frame.title =
          selectedLocation.mapTitle || `Map showing ${selectedLocation.name}`;
      }
    });
  }

  function initializeLocationSelectors() {
    const selectors = document.querySelectorAll("[data-location-selector]");

    if (!selectors.length) {
      return;
    }

    selectors.forEach((group) => {
      group.querySelectorAll("[data-location-option]").forEach((button) => {
        button.addEventListener("click", () => {
          setLocationPanel(
            button.dataset.locationOption || DEFAULT_SITE_LOCATION,
          );
        });
      });
    });

    setLocationPanel(DEFAULT_SITE_LOCATION);
  }

  function initializeLocationCarousels() {
    document
      .querySelectorAll("[data-location-carousel]")
      .forEach((carousel, carouselIndex) => {
        const viewport = carousel.querySelector("[data-carousel-viewport]");
        const slides = Array.from(
          carousel.querySelectorAll("[data-carousel-slide]"),
        );
        const previousButton = carousel.querySelector(
          "[data-carousel-previous]",
        );
        const nextButton = carousel.querySelector("[data-carousel-next]");
        const dots = Array.from(
          carousel.querySelectorAll("[data-carousel-dot]"),
        );
        const count = carousel.querySelector("[data-carousel-count]");
        const prefersReducedCarouselMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;

        if (!viewport || !slides.length) {
          return;
        }

        const carouselId =
          carousel.id || `location-carousel-${carouselIndex + 1}`;

        if (!carousel.id) {
          carousel.id = carouselId;
        }

        slides.forEach((slide, index) => {
          const slideId = slide.id || `${carouselId}-slide-${index + 1}`;

          if (!slide.id) {
            slide.id = slideId;
          }

          slide.setAttribute("aria-label", `${index + 1} of ${slides.length}`);

          if (dots[index]) {
            dots[index].setAttribute("aria-controls", slideId);
          }
        });

        function getActiveSlideIndex() {
          const viewportCenter = viewport.scrollLeft + viewport.clientWidth / 2;
          let activeIndex = 0;
          let shortestDistance = Number.POSITIVE_INFINITY;

          slides.forEach((slide, index) => {
            const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
            const distance = Math.abs(viewportCenter - slideCenter);

            if (distance < shortestDistance) {
              shortestDistance = distance;
              activeIndex = index;
            }
          });

          return activeIndex;
        }

        function updateCarouselState() {
          const activeIndex = getActiveSlideIndex();

          slides.forEach((slide, index) => {
            slide.classList.toggle("is-active", index === activeIndex);
          });

          dots.forEach((dot, index) => {
            const isActive = index === activeIndex;

            dot.classList.toggle("is-active", isActive);

            if (isActive) {
              dot.setAttribute("aria-current", "true");
            } else {
              dot.removeAttribute("aria-current");
            }
          });

          if (count) {
            count.textContent = `${activeIndex + 1} / ${slides.length}`;
          }
        }

        function scrollToSlide(index) {
          const targetIndex = (index + slides.length) % slides.length;
          const targetSlide = slides[targetIndex];

          viewport.scrollTo({
            left: targetSlide.offsetLeft,
            behavior: prefersReducedCarouselMotion ? "auto" : "smooth",
          });
        }

        if (slides.length < 2) {
          carousel.classList.add("location-carousel--single");
        }

        if (previousButton) {
          previousButton.addEventListener("click", () => {
            scrollToSlide(getActiveSlideIndex() - 1);
          });
        }

        if (nextButton) {
          nextButton.addEventListener("click", () => {
            scrollToSlide(getActiveSlideIndex() + 1);
          });
        }

        dots.forEach((dot, index) => {
          dot.addEventListener("click", () => {
            scrollToSlide(index);
          });
        });

        viewport.addEventListener("keydown", (event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            scrollToSlide(getActiveSlideIndex() - 1);
          }

          if (event.key === "ArrowRight") {
            event.preventDefault();
            scrollToSlide(getActiveSlideIndex() + 1);
          }
        });

        let scrollFrame = 0;

        viewport.addEventListener(
          "scroll",
          () => {
            window.cancelAnimationFrame(scrollFrame);
            scrollFrame = window.requestAnimationFrame(updateCarouselState);
          },
          { passive: true },
        );

        window.addEventListener("resize", updateCarouselState);

        updateCarouselState();
      });
  }

  function getHashTarget(hash = window.location.hash) {
    if (!hash || hash === "#") {
      return null;
    }

    let targetId = hash.slice(1);

    try {
      targetId = decodeURIComponent(targetId);
    } catch (error) {
      return null;
    }

    return document.getElementById(targetId);
  }

  function getComparablePath(pathname) {
    return pathname.replace(/\/index\.html$/, "/");
  }

  function initializeLocationCollapsibleSections() {
    const sections = Array.from(
      document.querySelectorAll("[data-location-collapsible-section]"),
    );

    if (!sections.length) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const currentPath = getComparablePath(window.location.pathname);
    const sectionById = new Map();

    function getSectionLabel(section, button) {
      return (
        button?.dataset.sectionToggleTargetLabel ||
        section.querySelector("h2")?.textContent.trim() ||
        "section"
      );
    }

    function setSectionExpanded(section, isExpanded) {
      const button = section.querySelector("[data-section-toggle]");
      const panel = section.querySelector("[data-section-panel]");
      const label = button?.querySelector("[data-section-toggle-label]");
      const actionLabel = isExpanded ? "Hide" : "Show";

      section.classList.add("location-collapsible-section--ready");
      section.classList.toggle("is-expanded", isExpanded);
      section.classList.toggle("is-collapsed", !isExpanded);

      if (panel) {
        panel.hidden = !isExpanded;
        panel.setAttribute("aria-hidden", isExpanded ? "false" : "true");

        if (isExpanded) {
          panel.querySelectorAll(".reveal-up").forEach((item) => {
            item.classList.add("is-visible");
          });
        }
      }

      if (button) {
        button.setAttribute("aria-expanded", isExpanded ? "true" : "false");
        button.setAttribute(
          "aria-label",
          `${actionLabel} ${getSectionLabel(section, button)}`,
        );

        if (label) {
          label.textContent = actionLabel;
        }
      }
    }

    function getControlledSectionFromTarget(target) {
      if (!target) {
        return null;
      }

      if (sectionById.has(target.id)) {
        return sectionById.get(target.id);
      }

      const parentSection = target.closest(
        "[data-location-collapsible-section]",
      );

      if (parentSection && sectionById.has(parentSection.id)) {
        return parentSection;
      }

      return null;
    }

    function scrollToHashTarget(target, behavior = "smooth") {
      window.requestAnimationFrame(() => {
        target.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : behavior,
          block: "start",
        });
      });
    }

    function revealHashTarget({
      shouldScroll = false,
      behavior = "smooth",
    } = {}) {
      const target = getHashTarget();
      const section = getControlledSectionFromTarget(target);

      if (!target || !section) {
        return;
      }

      setSectionExpanded(section, true);

      if (shouldScroll) {
        scrollToHashTarget(target, behavior);
      }
    }

    function getSamePageHashTarget(link) {
      const href = link.getAttribute("href");

      if (!href) {
        return null;
      }

      let url;

      try {
        url = new URL(href, window.location.href);
      } catch (error) {
        return null;
      }

      if (
        url.origin !== window.location.origin ||
        getComparablePath(url.pathname) !== currentPath
      ) {
        return null;
      }

      return getHashTarget(url.hash);
    }

    sections.forEach((section) => {
      const button = section.querySelector("[data-section-toggle]");

      if (section.id) {
        sectionById.set(section.id, section);
      }

      if (button) {
        button.addEventListener("click", () => {
          setSectionExpanded(
            section,
            !section.classList.contains("is-expanded"),
          );
        });
      }
    });

    const initialSection = getControlledSectionFromTarget(getHashTarget());

    sections.forEach((section) => {
      setSectionExpanded(section, section === initialSection);
    });

    document.addEventListener("click", (event) => {
      if (
        event.defaultPrevented ||
        (event instanceof MouseEvent &&
          (event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey))
      ) {
        return;
      }

      const link =
        event.target instanceof Element
          ? event.target.closest("a[href]")
          : null;
      const target = link ? getSamePageHashTarget(link) : null;
      const section = getControlledSectionFromTarget(target);

      if (!target || !section) {
        return;
      }

      event.preventDefault();
      setSectionExpanded(section, true);

      if (window.location.hash !== `#${target.id}`) {
        history.pushState(null, "", `#${target.id}`);
      }

      scrollToHashTarget(target);
    });

    revealHashTarget({
      shouldScroll: Boolean(initialSection),
      behavior: "auto",
    });
    window.addEventListener("hashchange", () => {
      revealHashTarget({ shouldScroll: true });
    });
    window.addEventListener("popstate", () => {
      revealHashTarget();
    });
  }

  preserveAttributionAcrossInternalLinks();
  initializeAttributionButtons();
  initializeLocationSelectors();
  initializeLiveHours();
  initializeLocationCarousels();
  initializeLocationCollapsibleSections();

  const header = document.querySelector("header");
  const nav = document.querySelector("nav");
  if (!header) {
    return;
  }

  const locationMenuDetails = document.querySelectorAll(
    ".nav-location-menu details",
  );
  const desktopNavQuery = window.matchMedia("(min-width: 1180px)");

  function closeLocationMenus(exceptDetails) {
    locationMenuDetails.forEach((details) => {
      if (details !== exceptDetails) {
        details.open = false;
      }
    });
  }

  let lastScrollY = window.scrollY;
  const hideOffset = 80;

  window.addEventListener(
    "scroll",
    () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > lastScrollY && currentScrollY > hideOffset) {
        header.classList.add("header--hidden");

        if (desktopNavQuery.matches) {
          closeLocationMenus();
        }
      } else {
        header.classList.remove("header--hidden");
      }

      lastScrollY = currentScrollY;
    },
    { passive: true },
  );

  const menuToggle = document.querySelector(".menu-toggle");

  if (locationMenuDetails.length) {
    locationMenuDetails.forEach((details) => {
      details.addEventListener("toggle", () => {
        if (details.open) {
          closeLocationMenus(details);
        }
      });
    });

    document.addEventListener("click", (event) => {
      const clickedLocationMenu =
        event.target instanceof Element
          ? event.target.closest(".nav-location-menu")
          : null;

      if (!clickedLocationMenu) {
        closeLocationMenus();
      }
    });
  }

  if (menuToggle && nav) {
    const closeMenu = () => {
      nav.classList.remove("nav--open");
      header.classList.remove("header--menu-open");
      menuToggle.classList.remove("active");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open menu");
      closeLocationMenus();
      document.body.style.overflow = "";
    };

    const openMenu = () => {
      nav.classList.add("nav--open");
      header.classList.add("header--menu-open");
      menuToggle.classList.add("active");
      menuToggle.setAttribute("aria-expanded", "true");
      menuToggle.setAttribute("aria-label", "Close menu");
      document.body.style.overflow = "hidden";
    };

    menuToggle.setAttribute("aria-expanded", "false");

    menuToggle.addEventListener("click", () => {
      if (nav.classList.contains("nav--open")) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    document
      .querySelectorAll(".nav-links a, .mobile-menu-home")
      .forEach((link) => {
        link.addEventListener("click", closeMenu);
      });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") {
        return;
      }

      if (nav.classList.contains("nav--open")) {
        closeMenu();
      } else {
        closeLocationMenus();
      }
    });
  } else if (locationMenuDetails.length) {
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeLocationMenus();
      }
    });
  }

  const faqItems = document.querySelectorAll(".faq-item");

  faqItems.forEach((item, index) => {
    const button = item.querySelector(".faq-question");
    const answer = item.querySelector(".faq-answer");

    if (!button || !answer) {
      return;
    }

    const questionId = `faq-question-${index + 1}`;
    const answerId = `faq-answer-${index + 1}`;

    button.id = questionId;
    button.type = "button";
    button.setAttribute("aria-controls", answerId);
    button.setAttribute("aria-expanded", "false");

    answer.id = answerId;
    answer.setAttribute("role", "region");
    answer.setAttribute("aria-labelledby", questionId);
    answer.setAttribute("aria-hidden", "true");

    button.addEventListener("click", () => {
      const isOpen = item.classList.contains("active");

      faqItems.forEach((i) => {
        const currentButton = i.querySelector(".faq-question");
        const currentAnswer = i.querySelector(".faq-answer");

        i.classList.remove("active");
        if (currentButton) {
          currentButton.setAttribute("aria-expanded", "false");
        }
        if (currentAnswer) {
          currentAnswer.setAttribute("aria-hidden", "true");
          currentAnswer.style.maxHeight = null;
        }
      });

      if (!isOpen) {
        item.classList.add("active");
        button.setAttribute("aria-expanded", "true");
        answer.setAttribute("aria-hidden", "false");
        answer.style.maxHeight = answer.scrollHeight + "px";
      }
    });
  });

  const revealItems = document.querySelectorAll(".reveal-up");
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => {
      item.classList.add("is-visible");
    });
  } else {
    const observer = new IntersectionObserver(
      (entries, activeObserver) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          entry.target.classList.add("is-visible");
          activeObserver.unobserve(entry.target);
        });
      },
      {
        threshold: 0.16,
        rootMargin: "0px 0px -48px 0px",
      },
    );

    revealItems.forEach((item, index) => {
      item.style.setProperty("--reveal-delay", `${(index % 4) * 80}ms`);
      observer.observe(item);
    });
  }
});
