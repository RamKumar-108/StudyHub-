
   
(function authGuard() {
  /* Sign-in page doesn't need the guard */
  var page = window.location.pathname.split('/').pop() || 'index.html';
  if (page === 'signin.html') return;

  /* Read session from localStorage */
  var session = null;
  try { session = JSON.parse(localStorage.getItem('sh_session') || 'null'); } catch (e) {}

  if (!session || !session.loggedIn) {
    /* Not logged in — redirect to sign-in page */
    window.location.href = 'signin.html';
    return; /* stop rest of script */
  }
})();

/* ------------------------------------------------
   2. NAVBAR — show logged-in user + Sign Out button
      Replaces the "Sign In" link with the user's
      name and a Sign Out button once logged in.
   ------------------------------------------------ */
(function updateNavForUser() {
  var session = null;
  try { session = JSON.parse(localStorage.getItem('sh_session') || 'null'); } catch (e) {}
  if (!session || !session.loggedIn) return;

  /* Desktop nav: replace Sign In link with user info */
  var navLinks = document.querySelector('.nav-links');
  if (navLinks) {
    /* Remove any existing Sign In link */
    navLinks.querySelectorAll('a').forEach(function (a) {
      if (a.getAttribute('href') === 'signin.html') {
        a.parentElement.remove();
      }
    });

    /* Add user name + sign-out button */
    var li = document.createElement('li');
    li.innerHTML =
      '<span style="display:flex;align-items:center;gap:8px;">' +
        '<span style="font-size:0.85rem;color:var(--text-muted);font-weight:600;">👤 ' + escHtml(session.name) + '</span>' +
        '<button onclick="signOut()" style="' +
          'padding:6px 14px;border-radius:6px;border:1px solid var(--border);' +
          'background:var(--bg-card);color:var(--danger);' +
          'font-family:\'Nunito\',sans-serif;font-size:0.84rem;font-weight:700;cursor:pointer;' +
          'transition:background-color 0.2s;' +
        '" onmouseover="this.style.background=\'rgba(224,92,92,0.1)\'" ' +
           'onmouseout="this.style.background=\'var(--bg-card)\'">Sign Out</button>' +
      '</span>';
    navLinks.appendChild(li);
  }

  /* Mobile nav: add user + sign-out at bottom */
  var mobileMenu = document.getElementById('mobileMenu');
  if (mobileMenu) {
    /* Remove existing sign-in link */
    mobileMenu.querySelectorAll('a').forEach(function (a) {
      if (a.getAttribute('href') === 'signin.html') a.remove();
    });
    /* Add sign-out row */
    var signOutLink = document.createElement('a');
    signOutLink.href = '#';
    signOutLink.textContent = '🚪 Sign Out (' + escHtml(session.name) + ')';
    signOutLink.style.color = 'var(--danger)';
    signOutLink.addEventListener('click', function (e) { e.preventDefault(); signOut(); });
    mobileMenu.appendChild(signOutLink);
  }
})();

/* Sign out function — clears session and goes to sign-in */
function signOut() {
  localStorage.removeItem('sh_session');
  window.location.href = 'signin.html';
}

/* Simple HTML escape helper */
function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ------------------------------------------------
   3. HAMBURGER MENU (mobile navigation)
   ------------------------------------------------ */
var hamburger = document.getElementById('hamburger');
var mobileMenu = document.getElementById('mobileMenu');

if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', function () {
    mobileMenu.classList.toggle('open');
  });
  mobileMenu.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      mobileMenu.classList.remove('open');
    });
  });
}

/* ------------------------------------------------
   4. ACTIVE NAV LINK HIGHLIGHT
   ------------------------------------------------ */
(function markActiveLink() {
  var currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(function (link) {
    if (link.getAttribute('href') === currentPage) link.classList.add('active');
  });
})();

/* ------------------------------------------------
   5. NOTES PAGE — Live Search / Filter
   ------------------------------------------------ */
var searchInput = document.getElementById('noteSearch');
var noResults   = document.getElementById('noResults');

if (searchInput) {
  searchInput.addEventListener('input', function () {
    var query = searchInput.value.toLowerCase().trim();
    var cards = document.querySelectorAll('.note-card');
    var visibleCount = 0;

    cards.forEach(function (card) {
      var text = card.textContent.toLowerCase();
      if (text.indexOf(query) !== -1) {
        card.style.display = '';
        visibleCount++;
      } else {
        card.style.display = 'none';
      }
    });

    if (noResults) {
      noResults.classList.toggle('show', visibleCount === 0);
    }
  });
}

/* ------------------------------------------------
   6. VIDEOS PAGE — Lazy-load YouTube iframes
   ------------------------------------------------ */
document.querySelectorAll('.video-thumb').forEach(function (thumb) {
  thumb.addEventListener('click', function () {
    var videoId = thumb.getAttribute('data-id');
    if (!videoId) return;
    var iframe = document.createElement('iframe');
    iframe.src = 'https://www.youtube.com/embed/' + videoId + '?autoplay=1&rel=0';
    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    iframe.allowFullscreen = true;
    iframe.style.cssText = 'width:100%;height:100%;border:none;';
    thumb.parentElement.replaceChild(iframe, thumb);
  });
});

/* ------------------------------------------------
   7. FEEDBACK FORM — Validation
   ------------------------------------------------ */
var feedbackForm = document.getElementById('feedbackForm');

if (feedbackForm) {
  feedbackForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var isValid = true;

    var nameInput  = document.getElementById('fname');
    var nameError  = document.getElementById('nameError');
    var emailInput = document.getElementById('femail');
    var emailError = document.getElementById('emailError');
    var msgInput   = document.getElementById('fmessage');
    var msgError   = document.getElementById('msgError');

    if (nameInput.value.trim().length < 2) {
      showFieldError(nameInput, nameError, 'Please enter your full name (at least 2 characters).'); isValid = false;
    } else { clearFieldError(nameInput, nameError); }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim())) {
      showFieldError(emailInput, emailError, 'Please enter a valid email address.'); isValid = false;
    } else { clearFieldError(emailInput, emailError); }

    if (msgInput.value.trim().length < 10) {
      showFieldError(msgInput, msgError, 'Message must be at least 10 characters.'); isValid = false;
    } else { clearFieldError(msgInput, msgError); }

    if (isValid) {
      var successBanner = document.getElementById('successBanner');
      feedbackForm.reset();
      if (successBanner) {
        successBanner.classList.add('show');
        setTimeout(function () { successBanner.classList.remove('show'); }, 6000);
      }
    }
  });

  feedbackForm.querySelectorAll('.form-control').forEach(function (input) {
    input.addEventListener('input', function () {
      input.classList.remove('is-error');
      var errEl = input.closest('.form-group') ? input.closest('.form-group').querySelector('.error-text') : null;
      if (errEl) { errEl.textContent = ''; errEl.classList.remove('show'); }
    });
  });
}

/* ------------------------------------------------
   HELPER FUNCTIONS
   ------------------------------------------------ */
function showFieldError(inputEl, errorEl, message) {
  if (inputEl) inputEl.classList.add('is-error');
  if (errorEl) { errorEl.textContent = message; errorEl.classList.add('show'); }
}
function clearFieldError(inputEl, errorEl) {
  if (inputEl) inputEl.classList.remove('is-error');
  if (errorEl) { errorEl.textContent = ''; errorEl.classList.remove('show'); }
}
