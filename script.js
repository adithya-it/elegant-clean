var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// slider
if (document.querySelector(".hero")) {
  var slides = document.querySelectorAll(".slide");
  var buttons = document.querySelectorAll(".slide-button");
  var pictures = document.querySelectorAll(".bg");
  var current = 0;
  var timer;

  // words
  function splitWords(heading) {
    var words = heading.textContent.split(" ");
    heading.textContent = "";
    for (var i = 0; i < words.length; i++) {
      var span = document.createElement("span");
      span.className = "w";
      span.style.setProperty("--i", i);
      span.textContent = words[i];
      heading.appendChild(span);
      heading.appendChild(document.createTextNode(" "));
    }
  }
  var headings = document.querySelectorAll(".slide h1");
  for (var h = 0; h < headings.length; h++) {
    splitWords(headings[h]);
  }

  // progress
  var progress = document.createElement("div");
  progress.className = "progress";
  progress.innerHTML = "<span class='run'></span>";
  document.querySelector(".slide-buttons").after(progress);
  var progressBar = progress.querySelector("span");

  // show
  function showSlide(number) {
    current = number;
    for (var i = 0; i < slides.length; i++) {
      slides[i].classList.remove("active");
      buttons[i].classList.remove("active");
      pictures[i].classList.remove("active");
    }
    slides[number].classList.add("active");
    buttons[number].classList.add("active");
    pictures[number].classList.add("active");

    progressBar.classList.remove("run");
    void progressBar.offsetWidth;
    progressBar.classList.add("run");
  }

  // timer
  function startTimer() {
    clearInterval(timer);
    timer = setInterval(function () {
      showSlide((current + 1) % slides.length);
    }, 7000);
  }
  startTimer();

  for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener("click", function () {
      showSlide(Array.prototype.indexOf.call(buttons, this));
      startTimer();
    });
  }
}

// scroll
var header = document.querySelector(".header");

var topLine = document.createElement("div");
topLine.id = "topProgress";
document.body.appendChild(topLine);

var toTop = document.createElement("button");
toTop.className = "to-top";
toTop.textContent = "↑";
toTop.setAttribute("aria-label", "Back to top");
document.body.appendChild(toTop);
toTop.addEventListener("click", function () {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

function onScroll() {
  var y = window.scrollY;
  var max = document.documentElement.scrollHeight - window.innerHeight;
  header.classList.toggle("scrolled", y > 40);
  topLine.style.transform = "scaleX(" + y / max + ")";
  document.documentElement.style.setProperty("--scroll", y);
  toTop.classList.toggle("show", y > 700);
}
window.addEventListener("scroll", onScroll);
onScroll();

// reviews
var revTrack = document.querySelector(".rev-track");
var revPrev = document.getElementById("revPrev");
var revNext = document.getElementById("revNext");

if (revTrack) {
  revPrev.addEventListener("click", function () {
    revTrack.scrollBy({ left: -revTrack.clientWidth * 0.8, behavior: "smooth" });
  });
  revNext.addEventListener("click", function () {
    revTrack.scrollBy({ left: revTrack.clientWidth * 0.8, behavior: "smooth" });
  });
}

// reveal
var targetList = ".section h2, .section h3, .section p, .section .round-image, .section .photo, .section .video, .section .reason, .section .card, .section .areas li, .section details, .section .more, .section .phone, .section .rev-sum, .section .rev-wrap, .footer-grid > div, .footer-links, .bottom";

if (!reduceMotion && "IntersectionObserver" in window) {
  var items = document.querySelectorAll(targetList);

  var observer = new IntersectionObserver(function (entries) {
    for (var i = 0; i < entries.length; i++) {
      if (entries[i].isIntersecting) {
        var el = entries[i].target;
        el.classList.add("in");
        observer.unobserve(el);

        (function (item) {
          setTimeout(function () {
            item.classList.remove("reveal", "in", "zoom");
            item.style.removeProperty("--d");
          }, 1800);
        })(el);
      }
    }
  }, { threshold: 0.01, rootMargin: "0px 0px 120px 0px" });

  for (var j = 0; j < items.length; j++) {
    var item = items[j];

    if (item.parentElement.closest(targetList) || item.closest(".rev-track")) {
      continue;
    }

    var parent = item.parentElement;
    parent._count = (parent._count || 0) + 1;
    item.style.setProperty("--d", Math.min(parent._count - 1, 6) * 0.09 + "s");

    item.classList.add("reveal");
    if (item.matches(".round-image, .photo, .video")) {
      item.classList.add("zoom");
    }
    observer.observe(item);
  }
}

// forms
var forms = document.querySelectorAll("form.form-box");

function holderOf(input) {
  return input.closest(".field") || input.closest(".full");
}

function setError(input, message) {
  var holder = holderOf(input);
  holder.classList.add("invalid");
  var msg = holder.querySelector(".error");
  if (!msg) {
    msg = document.createElement("small");
    msg.className = "error";
    holder.appendChild(msg);
  }
  msg.textContent = message;
}

function clearError(input) {
  var holder = holderOf(input);
  holder.classList.remove("invalid");
  var msg = holder.querySelector(".error");
  if (msg) {
    msg.remove();
  }
}

// messages
function messageFor(input) {
  var form = input.form;
  var v = input.value.trim();

  if (input.type === "radio") {
    if (input.name === "experience" && !form.querySelector("[name=experience]:checked")) {
      return "Please choose Yes or No.";
    }
    return "";
  }

  if (input.type === "checkbox") {
    return input.checked ? "" : "Please accept the terms to continue.";
  }

  if (input.type === "file") {
    var file = input.files[0];
    if (!file) {
      return input.id === "resume" ? "Please upload your resume." : "";
    }
    if (!/\.(pdf|doc|docx)$/i.test(file.name)) {
      return "Please upload a PDF or Word file.";
    }
    if (file.size > 5 * 1024 * 1024) {
      return "The file must be smaller than 5 MB.";
    }
    return "";
  }

  if (input.id === "first-name" || input.id === "last-name") {
    var word = input.id === "first-name" ? "first" : "last";
    if (v.length < 2) {
      return "Please enter your " + word + " name.";
    }
    if (!/^[A-Za-z\u00C0-\u024F' .-]+$/.test(v)) {
      return "Names can only have letters.";
    }
    return "";
  }

  if (input.id === "email") {
    if (!v) {
      return "Please enter your email address.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
      return "Please enter a valid email address.";
    }
    return "";
  }

  if (input.id === "phone") {
    var digits = v.replace(/\D/g, "");
    if (!v) {
      return "Please enter your phone number.";
    }
    if (!/^[0-9+\s\-()]+$/.test(v) || digits.length < 7 || digits.length > 15) {
      return "Please enter a valid phone number.";
    }
    return "";
  }

  if (input.id === "dob") {
    if (!v) {
      return "Please enter your date of birth.";
    }
    var born = new Date(v);
    var today = new Date();
    var age = today.getFullYear() - born.getFullYear();
    var m = today.getMonth() - born.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < born.getDate())) {
      age--;
    }
    if (isNaN(age) || age > 100) {
      return "Please check your date of birth.";
    }
    if (age < 16) {
      return "You must be at least 16 years old to apply.";
    }
    return "";
  }

  if (input.id === "specify") {
    return v ? "" : "Please tell us how you were referred.";
  }

  return "";
}

// validate
function validateForm(form) {
  var inputs = form.querySelectorAll("input, select, textarea");
  var firstBad = null;
  var seen = {};

  for (var i = 0; i < inputs.length; i++) {
    var input = inputs[i];

    if (input.type === "radio") {
      if (seen[input.name]) {
        continue;
      }
      seen[input.name] = true;
    }

    var message = messageFor(input);
    if (message) {
      setError(input, message);
      if (!firstBad) {
        firstBad = input;
      }
    } else {
      clearError(input);
    }
  }
  return firstBad;
}

// email
function sendEmail(form) {
  var lines = [];
  var fields = form.querySelectorAll(".field");

  for (var i = 0; i < fields.length; i++) {
    var label = fields[i].querySelector("label").textContent.replace("*", "").trim();
    var control = fields[i].querySelector("input, select, textarea");
    var value = "";

    if (control.type === "radio") {
      var picked = fields[i].querySelector("input:checked");
      value = picked ? picked.value : "";
    } else if (control.type === "file") {
      value = control.files[0] ? control.files[0].name + " (please attach this file to the email)" : "";
    } else {
      value = control.value.trim();
    }

    if (value) {
      lines.push(label + ": " + value);
    }
  }

  var subject = /career/.test(window.location.pathname) ? "Job application from website" : "Free quote request from website";
  window.location.href = "mailto:info@elegantclean.co.nz?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));

  var note = document.createElement("p");
  note.className = "form-success";
  note.textContent = "Thank you! Your email app should open now. Please press Send to finish.";
  form.appendChild(note);
}

for (var f = 0; f < forms.length; f++) {
  (function (form) {
    form.setAttribute("novalidate", "novalidate");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var old = form.querySelector(".form-success");
      if (old) {
        old.remove();
      }
      var bad = validateForm(form);
      if (bad) {
        bad.focus();
        return;
      }
      sendEmail(form);
    });

    // recheck
    function recheck(e) {
      var input = e.target;
      if (holderOf(input) && holderOf(input).classList.contains("invalid")) {
        var message = messageFor(input);
        if (message) {
          setError(input, message);
        } else {
          clearError(input);
        }
      }
    }
    form.addEventListener("input", recheck);
    form.addEventListener("change", recheck);
  })(forms[f]);
}

// menu
var menuButton = document.getElementById("menuButton");
var mainMenu = document.getElementById("mainMenu");

menuButton.addEventListener("click", function () {
  mainMenu.classList.toggle("open");
});
