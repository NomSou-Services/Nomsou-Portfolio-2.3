/* =============================================================================
   main.js — everything the site does in the browser.
   -----------------------------------------------------------------------------
   Sections:
     1. Footer year
     2. Mobile navigation
     3. Sticky header shadow
     4. Scroll reveal animations
     5. Contact form (validation + Supabase submit)
     6. Hero video + before/after sliders
     7. Case study view counter
     8. Header logo decode intro
   Each part checks that the elements it needs exist first, so the same file
   can be loaded on every page.
   ========================================================================== */

(function () {
  "use strict";

  var config = window.NOMSOU_CONFIG || {};
  var data = window.NomSouData;

  /* 1. FOOTER YEAR ---------------------------------------------------------- */

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* 2. MOBILE NAVIGATION ---------------------------------------------------- */

  var navToggle = document.getElementById("navToggle");
  var nav = document.getElementById("primaryNav");

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    // Close the menu after tapping a link.
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a") && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });

    // Close the menu on Escape.
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.focus();
      }
    });
  }

  /* 3. STICKY HEADER -------------------------------------------------------- */

  var header = document.getElementById("siteHeader");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* 4. SCROLL REVEAL -------------------------------------------------------- */

  /* Elements marked .reveal start faded out and slide up as they come into
     view. One sweep function handles it, run on scroll and on resize.

     Why a sweep instead of IntersectionObserver: the observer only reports
     elements that CROSS the viewport edge. Jump straight down the page — an
     anchor link, a restored scroll position after a refresh, a fast flick on a
     phone — and everything skipped over never fires, so that content stays
     invisible forever. Checking positions directly cannot miss anything. */

  var revealTargets = document.querySelectorAll(".reveal");

  if (revealTargets.length) {
    var prefersReducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var showAll = function () {
      Array.prototype.forEach.call(document.querySelectorAll(".reveal"), function (el) {
        el.classList.add("is-visible");
      });
    };

    if (prefersReducedMotion) {
      showAll(); // no animation for visitors who asked for less motion
    } else {
      var ticking = false;

      var sweep = function () {
        ticking = false;
        var pending = document.querySelectorAll(".reveal:not(.is-visible)");

        Array.prototype.forEach.call(pending, function (el) {
          // Reveal once the element's top edge reaches 88% of the way down
          // the window — or once it is already above the fold.
          if (el.getBoundingClientRect().top < window.innerHeight * 0.88) {
            el.classList.add("is-visible");
          }
        });

        // Everything is showing: stop listening.
        if (pending.length === 0) {
          window.removeEventListener("scroll", onScrollReveal);
          window.removeEventListener("resize", onScrollReveal);
        }
      };

      var onScrollReveal = function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(sweep);
      };

      sweep(); // first pass for whatever is on screen at load
      window.addEventListener("scroll", onScrollReveal, { passive: true });
      window.addEventListener("resize", onScrollReveal);
      window.addEventListener("load", sweep); // images can shift the layout
    }
  }

  /* 5. CONTACT FORM --------------------------------------------------------- */

  var form = document.getElementById("contactForm");
  var contactFallback = document.getElementById("contactFallback");
  var contactFormOn = config.ENABLE_CONTACT_FORM === true;

  // The form ships hidden and the email link ships visible, so visitors
  // only ever see the form once it is switched on in js/config.js.
  if (form) form.hidden = !contactFormOn;
  if (contactFallback) contactFallback.hidden = contactFormOn;

  if (form && data && contactFormOn) {
    var statusEl = document.getElementById("formStatus");
    var submitBtn = document.getElementById("formSubmit");
    var submitLabel = submitBtn ? submitBtn.innerHTML : "";

    var showStatus = function (message, kind) {
      if (!statusEl) return;
      statusEl.textContent = message;
      statusEl.className = "form__status is-visible " + (kind === "error" ? "is-error" : "is-success");
    };

    var clearStatus = function () {
      if (statusEl) statusEl.className = "form__status";
    };

    var setFieldError = function (fieldName, message) {
      var el = form.querySelector('[data-error-for="' + fieldName + '"]');
      var input = form.elements[fieldName];
      if (el) el.textContent = message || "";
      if (input) {
        if (message) input.setAttribute("aria-invalid", "true");
        else input.removeAttribute("aria-invalid");
      }
    };

    /** Returns an object of { fieldName: errorMessage } — empty means valid. */
    var validate = function (values) {
      var errors = {};
      if (!values.name) errors.name = "Please add your name.";
      if (!values.email) errors.email = "Please add an email address.";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)) errors.email = "That email does not look right.";
      if (!values.message) errors.message = "Tell me a little about the project.";
      else if (values.message.length < 20) errors.message = "Please write at least 20 characters.";
      return errors;
    };

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearStatus();

      var values = {
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        company: form.elements.company.value.trim(),
        service: form.elements.service.value,
        message: form.elements.message.value.trim()
      };

      // Spam trap: if the hidden field is filled in, it was a bot.
      // Pretend it worked so the bot does not learn anything.
      if (form.elements.website && form.elements.website.value) {
        showStatus("Thanks, your message is on its way.", "success");
        form.reset();
        return;
      }

      var errors = validate(values);
      ["name", "email", "company", "message"].forEach(function (field) {
        setFieldError(field, errors[field]);
      });

      var firstError = Object.keys(errors)[0];
      if (firstError) {
        var firstInput = form.elements[firstError];
        if (firstInput) firstInput.focus();
        showStatus("Please fix the highlighted fields.", "error");
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending…";
      }

      data.submitInquiry(values)
        .then(function () {
          form.reset();
          showStatus("Thanks, I got your message. I'll reply within two business days.", "success");
        })
        .catch(function (error) {
          // The reason is for us, not for the visitor — a raw "Supabase is not
          // configured" string in the UI just reads as broken software.
          if (window.console && console.error) {
            console.error("Inquiry submission failed:", error);
          }
          showStatus(
            "Your message didn't send. Email nomsouservices@gmail.com and I'll reply.",
            "error"
          );
        })
        .then(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = submitLabel;
          }
        });
    });

    // Clear a field's error as soon as the visitor starts fixing it.
    form.addEventListener("input", function (event) {
      if (event.target.name) setFieldError(event.target.name, "");
    });
  }

  /* 6. HERO VIDEO + BEFORE/AFTER -------------------------------------------- */

  var heroVideo = document.querySelector(".hero__video");
  if (heroVideo) {
    var reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    var syncHeroVideo = function () {
      var allow = !reduceQuery.matches;
      if (!allow) {
        heroVideo.pause();
        heroVideo.removeAttribute("autoplay");
        return;
      }
      if (!heroVideo.querySelector("source")) {
        var source = document.createElement("source");
        source.src = "assets/media/hero-loop.mp4";
        source.type = "video/mp4";
        heroVideo.appendChild(source);
        heroVideo.preload = "metadata";
        heroVideo.load();
      }
      heroVideo.setAttribute("autoplay", "");
      var playPromise = heroVideo.play();
      if (playPromise && playPromise.catch) playPromise.catch(function () {});
    };

    syncHeroVideo();
    if (reduceQuery.addEventListener) reduceQuery.addEventListener("change", syncHeroVideo);
  }

  var baFrames = document.querySelectorAll(".ba__frame");
  Array.prototype.forEach.call(baFrames, function (frame) {
    var range = frame.querySelector(".ba__range");
    if (!range) return;

    var setSplit = function (value) {
      var pct = Math.max(0, Math.min(100, Number(value)));
      frame.style.setProperty("--ba-split", pct + "%");
    };

    setSplit(range.value);
    range.addEventListener("input", function () {
      setSplit(range.value);
    });
  });

  /* 7. CASE STUDY VIEW COUNTER ---------------------------------------------- */

  var counterEl = document.querySelector("[data-project-slug]");

  if (counterEl && data && config.ENABLE_VIEW_COUNTER === true) {
    var slug = counterEl.getAttribute("data-project-slug");
    var valueEl = counterEl.querySelector("[data-view-value]");

    data.recordProjectView(slug)
      .then(function (total) {
        if (valueEl && isFinite(total)) {
          valueEl.textContent = total.toLocaleString();
          counterEl.hidden = false;
        }
      })
      .catch(function () {
        // No counter is better than a broken counter — leave it hidden.
        counterEl.hidden = true;
      });
  }

  /* 8. HEADER LOGO DECODE INTRO --------------------------------------------- */

  /* The head script may add .logo-intro before first paint. The animation
     copies the existing SVG wordmark so every locked letter has exactly the
     same outline, size, spacing and position as the finished logo. */
  var introTimers = [];
  var clearLogoIntro = function () {
    introTimers.forEach(function (timer) { window.clearTimeout(timer); });
    introTimers = [];
    document.documentElement.classList.remove("logo-intro");
    document.documentElement.classList.remove("logo-intro-ready");
    document.documentElement.classList.remove("logo-intro-done");
    document.documentElement.classList.remove("logo-glow");
  };

  /* Back/forward cache can restore a page frozen mid-intro. Show the
     finished wordmark instead of leaving the decode overlay stuck. */
  window.addEventListener("pageshow", function (event) {
    if (event.persisted) clearLogoIntro();
  });

  if (document.documentElement.classList.contains("logo-intro")) {
    var decodeRoot = document.querySelector(".site-header .brand__decode");
    var decodeSlots = decodeRoot ? decodeRoot.querySelectorAll(".brand__slot") : [];
    var decodeCaret = decodeRoot ? decodeRoot.querySelector(".brand__caret") : null;
    var wordmark = document.querySelector(".site-header .brand__wordmark");
    var finalWord = ["N", "o", "m", "S", "o", "u"];
    var scrambleGlyphs = "01/<>{}_#$";
    /* Bricolage Grotesque 640 outlines, the same typeface as the wordmark. */
    var scramblePaths = {
        "0": "M-0.4 100Q-9.9 100 -17 96.5Q-24.2 93 -29 86.5Q-33.8 79.9 -36.2 70.9Q-38.6 61.8 -38.6 50.7Q-38.6 34.6 -34 23.3Q-29.4 12 -20.7 6Q-12 0 0.4 0Q12.8 0 21.3 6Q29.8 12 34.2 23.3Q38.6 34.5 38.6 50.2Q38.6 61.4 36.1 70.6Q33.6 79.7 28.8 86.3Q23.9 92.9 16.6 96.4Q9.3 100 -0.4 100ZM0.2 84.1Q4.8 84.1 8.3 82.1Q11.7 80 14 75.8Q16.2 71.6 17.3 65.4Q18.4 59.2 18.4 51Q18.4 39.7 16.4 31.9Q14.5 24.1 10.4 20.1Q6.3 16 -0.1 16Q-6.2 16 -10.3 19.9Q-14.4 23.8 -16.4 31.5Q-18.4 39.1 -18.4 50.4Q-18.4 58.6 -17.3 64.9Q-16.2 71.2 -13.8 75.5Q-11.5 79.8 -8 81.9Q-4.5 84.1 0.2 84.1Z",
        "1": "M-3.4 98V29.5H-16.1V12.8Q-10.4 12.8 -6.2 11Q-1.9 9.1 -0.5 2H16.1V98Z",
        "/": "M-26.8 109.5 8.3 -3H26.8L-8.3 109.5Z",
        "<": "M28.8 85.4 -28.8 60.9V38.8L28.8 14.1V33.1L-12.3 49.4V50L28.8 66.4Z",
        ">": "M-28.8 85.4V66.4L12.3 50V49.4L-28.8 33.1V14.1L28.8 38.8V60.9Z",
        "{": "M-21.8 60.4V50.5Q-18.7 50.3 -16.4 48.6Q-14.2 46.9 -12.9 42.2Q-11.6 37.5 -11.3 28.8Q-11.1 19.7 -9.3 13.5Q-7.5 7.4 -4.4 3.8Q-1.3 0.1 2.7 -1.5Q6.7 -3.1 11.4 -3.1Q13.6 -3.1 16.3 -2.7Q19 -2.2 21.8 -1.5V13.3Q17.9 12.4 14.7 13Q11.6 13.7 9.5 17.2Q7.5 20.7 6.7 28.4Q6.1 34 4.7 38.7Q3.3 43.5 0.9 47.1Q-1.5 50.6 -5 52.7Q-8.4 54.8 -13 55.1V56Q-8.3 56.3 -4.9 58.5Q-1.4 60.7 1 64.2Q3.3 67.7 4.7 72.5Q6.1 77.2 6.7 82.7Q7.5 90.2 9.5 93.7Q11.5 97.3 14.6 98Q17.7 98.7 21.8 97.8V112.5Q19 113.4 16.2 114Q13.4 114.5 11.2 114.5Q6.6 114.5 2.6 112.9Q-1.4 111.2 -4.5 107.5Q-7.5 103.8 -9.3 97.6Q-11.1 91.4 -11.3 82.2Q-11.5 73.5 -12.8 68.8Q-14.2 64.1 -16.4 62.3Q-18.7 60.6 -21.8 60.4Z",
        "}": "M21.8 60.4Q18.8 60.6 16.5 62.3Q14.2 64.1 12.9 68.8Q11.5 73.5 11.3 82.2Q11.1 91.4 9.3 97.6Q7.5 103.8 4.5 107.5Q1.4 111.2 -2.6 112.9Q-6.6 114.5 -11.2 114.5Q-13.3 114.5 -16.1 114Q-18.9 113.4 -21.8 112.5V97.8Q-17.7 98.7 -14.6 98Q-11.5 97.3 -9.5 93.7Q-7.4 90.2 -6.7 82.7Q-6.1 77.2 -4.7 72.5Q-3.3 67.7 -1 64.2Q1.4 60.7 4.9 58.5Q8.3 56.3 13 56V55.1Q8.4 54.8 5 52.7Q1.5 50.6 -0.9 47.1Q-3.3 43.5 -4.7 38.7Q-6.1 34 -6.7 28.4Q-7.4 20.7 -9.5 17.2Q-11.6 13.7 -14.7 13Q-17.8 12.4 -21.8 13.3V-1.5Q-19 -2.2 -16.3 -2.7Q-13.6 -3.1 -11.4 -3.1Q-6.7 -3.1 -2.7 -1.5Q1.3 0.1 4.4 3.8Q7.5 7.4 9.3 13.5Q11.1 19.7 11.3 28.8Q11.6 37.5 12.9 42.2Q14.2 46.9 16.5 48.6Q18.8 50.3 21.8 50.5Z",
        "_": "M-40.7 119.5V102.3H40.7V119.5Z",
        "#": "M-2.1 98 20 2H37.2L15.2 98ZM-41.4 71.6V56.5H38.1V71.6ZM-37.3 98 -15.2 2H2L-20 98ZM-38.1 40.1V25H41.4V40.1Z",
        "$": "M-7.5 4.4 -9.6 -13.2H8.5L6.3 4.4ZM-9.6 113.5 -7.5 95.9H6.2L8.5 113.5ZM0.4 97.9Q-9.1 97.9 -16.4 95.8Q-23.7 93.7 -28.6 89.6Q-33.5 85.5 -35.8 79.6Q-38.2 73.7 -37.8 66.3L-20 62.6Q-20 69.8 -17.2 74.2Q-14.4 78.5 -9.5 80.5Q-4.7 82.4 1.2 82.4Q6.6 82.4 10.6 81.1Q14.7 79.8 16.9 77.3Q19.2 74.8 19.2 71.4Q19.2 67.2 16.2 64.7Q13.1 62.1 8.2 60.5Q3.3 58.9 -2.7 57.5Q-8.8 55.9 -14.8 54Q-20.9 52.1 -25.9 49.1Q-30.9 46.1 -33.9 41.3Q-36.9 36.5 -36.9 29.4Q-36.9 20.8 -32.5 14.7Q-28 8.6 -20.1 5.2Q-12.1 1.9 -1.6 1.9Q9.2 1.9 17.5 5.5Q25.8 9 30.4 15.9Q34.9 22.8 34.1 32.9L16.5 35.7Q16.8 31.2 15.6 27.8Q14.4 24.3 12 21.9Q9.5 19.5 5.9 18.3Q2.2 17.1 -2.3 17.1Q-7.4 17.1 -11 18.5Q-14.6 19.9 -16.5 22.5Q-18.4 25 -18.4 28.1Q-18.4 32.1 -15.6 34.5Q-12.8 36.9 -8 38.4Q-3.3 40 2.9 41.4Q9.1 42.9 15.2 44.9Q21.3 46.9 26.5 50Q31.7 53.2 34.8 58.1Q37.9 63.1 37.9 70.6Q37.9 79.6 33.1 85.7Q28.4 91.7 20 94.8Q11.5 97.9 0.4 97.9Z"
    };
    var introFinished = false;
    var introCancelled = false;
    var scrambleTimer = null;
    var svgNS = "http://www.w3.org/2000/svg";
    var wordGlyphs = wordmark ? wordmark.querySelectorAll(".brand__glyph") : [];
    var introSvg = null;
    var introLetters = [];
    var introScrambles = [];
    var introDot = null;
    var introCaret = null;
    var letterBoxes = [];

    if (decodeRoot && wordmark && decodeSlots.length === finalWord.length &&
        wordGlyphs.length === finalWord.length && wordmark.querySelector(".brand__dot rect")) {
      introSvg = wordmark.cloneNode(true);
      introSvg.setAttribute("class", "brand__decode-svg");
      introLetters = introSvg.querySelectorAll(".brand__glyph");
      introDot = introSvg.querySelector(".brand__dot");
      Array.prototype.forEach.call(introLetters, function (letter, index) {
        var box = wordGlyphs[index].getBBox();
        /* getBBox includes the child path, in the coordinates of its group. */
        letterBoxes.push(box);
        var scramble = document.createElementNS(svgNS, "path");
        scramble.setAttribute("fill", "#111827");
        scramble.setAttribute("visibility", "hidden");
        introSvg.appendChild(scramble);
        introScrambles.push(scramble);
      });
      introCaret = document.createElementNS(svgNS, "rect");
      introCaret.setAttribute("class", "brand__decode-caret");
      introCaret.setAttribute("fill", "#FF6B35");
      introCaret.setAttribute("x", "0");
      introCaret.setAttribute("y", "2");
      introCaret.setAttribute("width", "11");
      introCaret.setAttribute("height", "96");
      introSvg.appendChild(introCaret);
      introDot.setAttribute("visibility", "hidden");
      decodeRoot.appendChild(introSvg);
    }

    var finishLogoIntro = function () {
      if (introFinished || introCancelled) return;
      introFinished = true;
      if (scrambleTimer) window.clearInterval(scrambleTimer);
      if (decodeCaret) {
        decodeRoot.appendChild(decodeCaret);
        decodeCaret.classList.add("is-dot");
      }
      if (introDot) {
        introDot.removeAttribute("visibility");
        introCaret.setAttribute("visibility", "hidden");
        Array.prototype.forEach.call(introLetters, function (letter, index) {
          letter.removeAttribute("visibility");
          introScrambles[index].setAttribute("visibility", "hidden");
        });
      }
      /* The finished overlay is identical to the real wordmark. */
      document.documentElement.classList.add("logo-intro-done");
      introTimers.push(window.setTimeout(function () {
        if (introCancelled) return;
        document.documentElement.classList.add("logo-glow");
        introTimers.push(window.setTimeout(function () {
          clearLogoIntro();
        }, 1050));
      }, 280));
    };

    window.addEventListener("pageshow", function (event) {
      if (!event.persisted) return;
      introCancelled = true;
      introFinished = true;
      if (scrambleTimer) window.clearInterval(scrambleTimer);
      Array.prototype.forEach.call(decodeSlots, function (slot, index) {
        slot.textContent = finalWord[index];
        slot.classList.remove("is-locking");
      });
      clearLogoIntro();
    });

    if (introSvg) {
      var startedAt = Date.now();
      var lockEvery = 140;
      var firstLockAt = 220;
      var locked = [];

      var renderDecode = function () {
        if (introFinished || introCancelled) return;
        var elapsed = Date.now() - startedAt;
        var lockedCount = 0;

        Array.prototype.forEach.call(decodeSlots, function (slot, index) {
          var scramble = introScrambles[index];
          if (elapsed >= firstLockAt + index * lockEvery) {
            if (!locked[index]) {
              locked[index] = true;
              slot.textContent = finalWord[index];
              introLetters[index].removeAttribute("visibility");
              scramble.setAttribute("visibility", "hidden");
            }
            lockedCount += 1;
          } else {
            var character = scrambleGlyphs.charAt(Math.floor(Math.random() * scrambleGlyphs.length));
            var box = letterBoxes[index];
            slot.textContent = character;
            introLetters[index].setAttribute("visibility", "hidden");
            scramble.setAttribute("d", scramblePaths[character]);
            scramble.removeAttribute("transform");
            var sb = scramble.getBBox();
            var fit = Math.min(1, box.width / sb.width, 96 / sb.height);
            var center = box.x + box.width / 2;
            var baseline = 98;
            scramble.setAttribute("transform",
              "translate(" + center + " " + baseline * (1 - fit) + ") scale(" + fit + ")");
            scramble.setAttribute("visibility", "visible");
          }
        });

        if (lockedCount < finalWord.length) {
          /* Give the caret the next unlocked letter's space so it stays
             full height and doesn't overlap the surrounding characters. */
          var next = letterBoxes[lockedCount];
          var caretX = next.x + (next.width - 11) / 2;
          introScrambles[lockedCount].setAttribute("visibility", "hidden");
          introCaret.setAttribute("x", String(caretX));
        } else {
          window.clearInterval(scrambleTimer);
          finishLogoIntro();
        }
      };

      scrambleTimer = window.setInterval(renderDecode, 42);
      renderDecode();
      document.documentElement.classList.add("logo-intro-ready");

      window.setTimeout(function () {
        if (introFinished || introCancelled) return;
        window.clearInterval(scrambleTimer);
        Array.prototype.forEach.call(decodeSlots, function (slot, index) {
          slot.textContent = finalWord[index];
        });
        finishLogoIntro();
      }, 1400);
    } else {
      finishLogoIntro();
    }
  }
})();
