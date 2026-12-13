/**
 * Bootstrap Modal Content Handler for pages/projects.html
 */
(function () {
  'use strict';

  const modalEl = document.getElementById('projectDetailModal');
  if (!modalEl) return;

  modalEl.addEventListener('show.bs.modal', function (event) {
    const triggerBtn = event.relatedTarget;
    if (!triggerBtn) return;

    const title = triggerBtn.getAttribute('data-title') || 'Project Details';
    const role = triggerBtn.getAttribute('data-role') || '';
    const stack = triggerBtn.getAttribute('data-stack') || '';
    const summary = triggerBtn.getAttribute('data-summary') || '';
    const highlights = (triggerBtn.getAttribute('data-highlights') || '').split('|').filter(Boolean);

    const modalTitle = modalEl.querySelector('#projectModalLabel');
    const modalRole = modalEl.querySelector('#modal-project-role');
    const modalStack = modalEl.querySelector('#modal-project-stack');
    const modalSummary = modalEl.querySelector('#modal-project-summary');
    const modalList = modalEl.querySelector('#modal-project-highlights');

    if (modalTitle) modalTitle.textContent = title;
    if (modalRole) modalRole.textContent = role;
    if (modalStack) modalStack.textContent = stack;
    if (modalSummary) modalSummary.textContent = summary;

    if (modalList) {
      modalList.innerHTML = '';
      highlights.forEach(function (item) {
        const li = document.createElement('li');
        li.textContent = item;
        modalList.appendChild(li);
      });
    }
  });
})();
