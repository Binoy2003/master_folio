/**
 * Binoy Sarker — Personal Portfolio
 * Navigation, articles, modals, GitHub enrichment and form handling.
 * All motion lives in animations.js.
 */

const CONTACT_EMAIL = 'binoysarker2003@gmail.com';

// Sends a form to the serverless mail function (api/contact.js), which emails it to Binoy.
async function sendToInbox(payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);
  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || !result || result.ok !== true) {
      throw new Error((result && result.error) || 'The message could not be sent right now.');
    }
  } catch (err) {
    if (err.name === 'AbortError') throw new Error('The request timed out.');
    if (err instanceof TypeError) throw new Error('Network connection problem.');
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

// Pre-filled email link, so a visitor never loses a message if sending fails.
function buildMailto(subject, body) {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.slice(0, 1500))}`;
}

document.addEventListener('DOMContentLoaded', () => {

  // 1. Dynamic Copyright Year
  const yearElement = document.getElementById('current-year');
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  // 2. Mobile Navigation Toggle
  const mobileToggle = document.getElementById('mobile-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  if (mobileToggle && mobileNav) {
    mobileToggle.addEventListener('click', () => {
      const isExpanded = mobileToggle.getAttribute('aria-expanded') === 'true';
      mobileToggle.setAttribute('aria-expanded', !isExpanded);
      if (isExpanded) {
        mobileNav.setAttribute('hidden', '');
      } else {
        mobileNav.removeAttribute('hidden');
      }
    });

    // Close mobile nav when clicking a link
    const mobileLinks = mobileNav.querySelectorAll('.mobile-nav-link');
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileToggle.setAttribute('aria-expanded', 'false');
        mobileNav.setAttribute('hidden', '');
      });
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileToggle.getAttribute('aria-expanded') === 'true') {
        mobileToggle.setAttribute('aria-expanded', 'false');
        mobileNav.setAttribute('hidden', '');
        mobileToggle.focus();
      }
    });
  }

  // 4. Scroll Spy for Desktop Navigation
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.desktop-nav .nav-link');

  if ('IntersectionObserver' in window && sections.length > 0 && navLinks.length > 0) {
    const spyObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const currentId = entry.target.getAttribute('id');
          // Sections without their own nav item keep the previous highlight
          if (![...navLinks].some(link => link.getAttribute('href') === `#${currentId}`)) return;
          navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
          });
        }
      });
    }, {
      root: null,
      rootMargin: '-40% 0px -55% 0px',
      threshold: 0
    });

    sections.forEach(section => spyObserver.observe(section));
  }

  // 5. Featured Articles Accordion / Details Drawer
  const articleButtons = document.querySelectorAll('.article-button');
  articleButtons.forEach(button => {
    button.addEventListener('click', () => {
      const isExpanded = button.getAttribute('aria-expanded') === 'true';
      const detailDrawer = button.parentElement.querySelector('.article-detail');

      // Close all other article drawers for clean editorial focus
      articleButtons.forEach(otherBtn => {
        if (otherBtn !== button) {
          otherBtn.setAttribute('aria-expanded', 'false');
          const otherDrawer = otherBtn.parentElement.querySelector('.article-detail');
          if (otherDrawer) otherDrawer.setAttribute('hidden', '');
        }
      });

      // Toggle current
      if (isExpanded) {
        button.setAttribute('aria-expanded', 'false');
        if (detailDrawer) detailDrawer.setAttribute('hidden', '');
      } else {
        button.setAttribute('aria-expanded', 'true');
        if (detailDrawer) detailDrawer.removeAttribute('hidden');
      }
    });
  });

  // 6. Archive Interactive Items & Modal Dialog
  const modal = document.getElementById('archive-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalClose = document.getElementById('modal-close');
  const modalOk = document.getElementById('modal-ok-btn');

  const archiveData = {
    'academic-modal': {
      title: 'Academic Journey — UIU',
      content: `
        <p><strong>Institution:</strong> United International University (UIU), Dhaka, Bangladesh</p>
        <p><strong>Degree:</strong> Bachelor of Science in Computer Science and Engineering (Undergraduate)</p>
        <h4>Core Focus Areas:</h4>
        <ul>
          <li>Algorithmic Problem Solving & Data Structures (C / C++)</li>
          <li>Object-Oriented System Modeling (Java)</li>
          <li>Web Standards, Modern Markup & Frontend Architecture</li>
          <li>Foundations of Probability, Discrete Mathematics & Linear Algebra</li>
          <li>Recent Exploration: Bioinformatics & Machine Learning Inquiry</li>
        </ul>
        <p><em>Curriculum progresses through fundamental computer science principles toward specialized electives in computational biology, data analysis, and artificial intelligence.</em></p>
      `
    },
    'activities-modal': {
      title: 'Campus Activities & Clubs',
      content: `
        <p>Active participation in university co-curricular organizations fostering technical collaboration, peer learning, and entrepreneurial initiatives:</p>
        <h4>Club Memberships:</h4>
        <ul>
          <li><strong>UIU Data Science Club:</strong> General Member — Engaging in workshops, competitive analytical sessions, and peer discussions around dataset exploration.</li>
          <li><strong>UIU Computer Club:</strong> General Member — Participating in departmental coding challenges, software development sessions, and technology seminars.</li>
          <li><strong>UIU Entrepreneur Development Forum:</strong> General Member — Exploring innovation frameworks, project leadership, and real-world technology ventures.</li>
        </ul>
      `
    }
  };

  const interactiveRows = document.querySelectorAll('.archive-interactive');
  interactiveRows.forEach(row => {
    row.addEventListener('click', () => {
      const targetKey = row.getAttribute('data-archive-target');
      const itemData = archiveData[targetKey];
      if (itemData && modal) {
        modalTitle.textContent = itemData.title;
        modalBody.innerHTML = itemData.content;
        if (typeof modal.showModal === 'function') {
          modal.showModal();
        } else {
          modal.setAttribute('open', '');
        }
      }
    });
  });

  const closeModal = () => {
    if (modal) {
      if (typeof modal.close === 'function') {
        modal.close();
      } else {
        modal.removeAttribute('open');
      }
    }
  };

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalOk) modalOk.addEventListener('click', closeModal);

  if (modal) {
    modal.addEventListener('click', (e) => {
      const rect = modal.getBoundingClientRect();
      const isInDialog = (
        rect.top <= e.clientY &&
        e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX &&
        e.clientX <= rect.left + rect.width
      );
      if (!isInDialog) {
        closeModal();
      }
    });
  }

  // 7. Toast Notification Helper
  const toast = document.getElementById('toast');
  let toastTimeout;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.removeAttribute('hidden');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.setAttribute('hidden', '');
    }, 3200);
  };

  // 8. Copy Contact Email
  const copyBtn = document.getElementById('copy-email-btn');
  const emailText = document.getElementById('email-text');

  if (copyBtn && emailText) {
    copyBtn.addEventListener('click', () => {
      const textToCopy = emailText.textContent.trim();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(textToCopy).then(() => {
          showToast('Email copied to clipboard: ' + textToCopy);
          copyBtn.textContent = 'Copied!';
          setTimeout(() => {
            copyBtn.textContent = 'Copy';
          }, 2000);
        }).catch(() => {
          fallbackCopyText(textToCopy);
        });
      } else {
        fallbackCopyText(textToCopy);
      }
    });
  }

  function fallbackCopyText(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      showToast('Email copied to clipboard: ' + text);
      if (copyBtn) {
        copyBtn.textContent = 'Copied!';
        setTimeout(() => { copyBtn.textContent = 'Copy'; }, 2000);
      }
    } catch (err) {
      showToast('Contact email: ' + text);
    }
    document.body.removeChild(textArea);
  }

  // 9. Share Your Research Idea Form Handler
  const ideaForm = document.getElementById('research-idea-form');
  const ideaFeedback = document.getElementById('idea-feedback');
  const ideaSubmitBtn = document.getElementById('idea-submit-btn');
  let isSubmittingIdea = false;

  if (ideaForm) {
    const nameInput = document.getElementById('idea-name');
    const emailInput = document.getElementById('idea-email');
    const titleInput = document.getElementById('idea-title');
    const areaSelect = document.getElementById('idea-area');
    const stageSelect = document.getElementById('idea-stage');
    const descInput = document.getElementById('idea-description');
    const linkInput = document.getElementById('idea-link');

    const nameError = document.getElementById('idea-name-error');
    const emailError = document.getElementById('idea-email-error');
    const titleError = document.getElementById('idea-title-error');
    const areaError = document.getElementById('idea-area-error');
    const descError = document.getElementById('idea-description-error');
    const linkError = document.getElementById('idea-link-error');

    // Real-time input listeners to clear errors as user corrects them
    const clearError = (input, errorSpan) => {
      if (input) input.classList.remove('has-error');
      if (errorSpan) errorSpan.setAttribute('hidden', '');
    };

    if (nameInput) nameInput.addEventListener('input', () => clearError(nameInput, nameError));
    if (emailInput) emailInput.addEventListener('input', () => clearError(emailInput, emailError));
    if (titleInput) titleInput.addEventListener('input', () => clearError(titleInput, titleError));
    if (areaSelect) areaSelect.addEventListener('change', () => clearError(areaSelect, areaError));
    if (descInput) descInput.addEventListener('input', () => clearError(descInput, descError));
    if (linkInput) linkInput.addEventListener('input', () => clearError(linkInput, linkError));

    ideaForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      if (isSubmittingIdea) return; // Prevent duplicate submissions while in progress

      let isValid = true;
      let firstInvalidInput = null;
      if (ideaFeedback) ideaFeedback.setAttribute('hidden', '');

      // Name validation
      if (!nameInput || !nameInput.value.trim()) {
        if (nameInput) nameInput.classList.add('has-error');
        if (nameError) nameError.removeAttribute('hidden');
        if (!firstInvalidInput) firstInvalidInput = nameInput;
        isValid = false;
      } else {
        clearError(nameInput, nameError);
      }

      // Email validation
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const emailVal = emailInput ? emailInput.value.trim() : '';
      if (!emailVal || !emailPattern.test(emailVal)) {
        if (emailInput) emailInput.classList.add('has-error');
        if (emailError) emailError.removeAttribute('hidden');
        if (!firstInvalidInput) firstInvalidInput = emailInput;
        isValid = false;
      } else {
        clearError(emailInput, emailError);
      }

      // Title validation
      if (!titleInput || !titleInput.value.trim()) {
        if (titleInput) titleInput.classList.add('has-error');
        if (titleError) titleError.removeAttribute('hidden');
        if (!firstInvalidInput) firstInvalidInput = titleInput;
        isValid = false;
      } else {
        clearError(titleInput, titleError);
      }

      // Area validation
      if (!areaSelect || !areaSelect.value) {
        if (areaSelect) areaSelect.classList.add('has-error');
        if (areaError) areaError.removeAttribute('hidden');
        if (!firstInvalidInput) firstInvalidInput = areaSelect;
        isValid = false;
      } else {
        clearError(areaSelect, areaError);
      }

      // Description validation
      if (!descInput || !descInput.value.trim()) {
        if (descInput) descInput.classList.add('has-error');
        if (descError) descError.removeAttribute('hidden');
        if (!firstInvalidInput) firstInvalidInput = descInput;
        isValid = false;
      } else {
        clearError(descInput, descError);
      }

      // Optional Link validation (if provided)
      const linkVal = linkInput ? linkInput.value.trim() : '';
      if (linkVal) {
        try {
          const urlObj = new URL(linkVal);
          if (urlObj.protocol !== 'http:' && urlObj.protocol !== 'https:') {
            throw new Error('Invalid protocol');
          }
          clearError(linkInput, linkError);
        } catch (_) {
          if (linkInput) linkInput.classList.add('has-error');
          if (linkError) linkError.removeAttribute('hidden');
          if (!firstInvalidInput) firstInvalidInput = linkInput;
          isValid = false;
        }
      } else {
        clearError(linkInput, linkError);
      }

      if (!isValid) {
        if (firstInvalidInput && typeof firstInvalidInput.focus === 'function') {
          firstInvalidInput.focus();
        }
        showToast('Please fill in all required fields marked with *');
        return;
      }

      const payload = {
        form: 'research',
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        title: titleInput.value.trim(),
        area: areaSelect.value,
        stage: stageSelect ? stageSelect.value : '',
        description: descInput.value.trim(),
        link: linkVal,
        website: ideaForm.elements.website.value
      };

      isSubmittingIdea = true;
      setButtonLoading(ideaSubmitBtn, true, 'Sending idea...');

      try {
        await sendToInbox(payload);
        showFeedback(ideaFeedback, 'success', `
          <strong>Research idea sent!</strong><br>
          Thank you, <em>${escapeHTML(payload.name)}</em>. Your idea "<strong>${escapeHTML(payload.title)}</strong>" is on its way to Binoy's inbox.
        `);
        ideaForm.reset();
        showToast('Research idea sent. Thank you!');
      } catch (err) {
        console.error('Research idea submission error:', err);
        showSendError(ideaFeedback, err, `[Research Idea] ${payload.title}`, `${payload.area}\n\n${payload.description}\n\n${payload.link}\n\n${payload.name}`);
      } finally {
        isSubmittingIdea = false;
        setButtonLoading(ideaSubmitBtn, false, 'Submit Research Idea');
      }
    });
  }

  // 10. Contact Form Handler
  const contactForm = document.getElementById('contact-form');
  const formFeedback = document.getElementById('form-feedback');
  const contactSubmitBtn = document.getElementById('contact-submit-btn');
  let isSubmittingContact = false;

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      if (isSubmittingContact) return; // Prevent duplicate clicks while in progress

      const nameInput = document.getElementById('form-name');
      const emailInput = document.getElementById('form-email');
      const subjectInput = document.getElementById('form-subject');
      const messageInput = document.getElementById('form-message');

      const nameError = document.getElementById('name-error');
      const emailError = document.getElementById('email-error');
      const subjectError = document.getElementById('subject-error');
      const messageError = document.getElementById('message-error');

      let isValid = true;
      formFeedback.setAttribute('hidden', '');

      // Name validation
      if (!nameInput.value.trim()) {
        nameError.removeAttribute('hidden');
        isValid = false;
      } else {
        nameError.setAttribute('hidden', '');
      }

      // Email validation
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(emailInput.value.trim())) {
        emailError.removeAttribute('hidden');
        isValid = false;
      } else {
        emailError.setAttribute('hidden', '');
      }

      // Subject validation
      if (!subjectInput.value.trim()) {
        subjectError.removeAttribute('hidden');
        isValid = false;
      } else {
        subjectError.setAttribute('hidden', '');
      }

      // Message validation
      if (!messageInput.value.trim()) {
        messageError.removeAttribute('hidden');
        isValid = false;
      } else {
        messageError.setAttribute('hidden', '');
      }

      if (!isValid) return;

      const payload = {
        form: 'contact',
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        subject: subjectInput.value.trim(),
        message: messageInput.value.trim(),
        website: contactForm.elements.website.value
      };

      isSubmittingContact = true;
      setButtonLoading(contactSubmitBtn, true, 'Sending message...');

      try {
        await sendToInbox(payload);
        showFeedback(formFeedback, 'success', `
          <strong>Message sent!</strong><br>
          Thank you, <em>${escapeHTML(payload.name)}</em>. Your message is on its way to Binoy's inbox, and he will reply to <strong>${escapeHTML(payload.email)}</strong>.
        `);
        contactForm.reset();
        showToast('Message sent. Thank you!');
      } catch (err) {
        console.error('Contact form error:', err);
        showSendError(formFeedback, err, payload.subject, `${payload.message}\n\n${payload.name}`);
      } finally {
        isSubmittingContact = false;
        setButtonLoading(contactSubmitBtn, false, 'Send Message');
      }
    });
  }

  // 11. Optional Client-Side GitHub API Enrichment
  // Gracefully attempts to fetch latest repositories without throwing errors if rate-limited or offline
  async function enrichGitHubProjects() {
    try {
      const response = await fetch('https://api.github.com/users/Binoy2003/repos?sort=updated&per_page=8', {
        headers: { 'Accept': 'application/vnd.github.v3+json' }
      });
      if (!response.ok) return; // Rate-limited or non-200: keep pre-rendered HTML intact

      const repos = await response.json();
      if (!Array.isArray(repos) || repos.length === 0) return;

      // Ensure that verified repository links have correct star count or fresh timestamps if available
      repos.forEach(repo => {
        if (!repo.name) return;
        const matchingLink = document.querySelector(`a[href*="${repo.name}"]`);
        if (matchingLink && repo.stargazers_count > 0) {
          const card = matchingLink.closest('.project-card');
          if (card) {
            const badge = card.querySelector('.project-year');
            if (badge && !badge.textContent.includes('★')) {
              badge.textContent += ` · ★ ${repo.stargazers_count}`;
            }
          }
        }
      });
    } catch (_) {
      // Graceful fallback: pre-rendered HTML repository cards remain completely intact
    }
  }

  enrichGitHubProjects();

  // Helper functions
  function showFeedback(box, type, html) {
    if (!box) return;
    box.className = `form-feedback feedback-${type}`;
    box.innerHTML = html;
    box.removeAttribute('hidden');
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function showSendError(box, err, subject, body) {
    showFeedback(box, 'error', `
      <strong>Your message was not sent.</strong><br>
      ${escapeHTML(err.message)} Nothing you typed was lost: try again, or
      <a href="${escapeHTML(buildMailto(subject, body))}" class="feedback-link">send it from your email app</a>.
    `);
    showToast('Message not sent. Please try again.');
  }

  function setButtonLoading(btn, isLoading, text) {
    if (!btn) return;
    btn.disabled = isLoading;
    const btnText = btn.querySelector('.btn-text');
    if (btnText) {
      btnText.textContent = text;
    } else {
      btn.textContent = text;
    }
    const arrow = btn.querySelector('.arrow-icon');
    if (arrow) {
      arrow.style.display = isLoading ? 'none' : 'inline';
    }
  }

  function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
      }[tag] || tag)
    );
  }
});
