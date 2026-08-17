// Connectify — Client-Side Micro-interactions & Glassmorphism UI Controller

document.addEventListener('DOMContentLoaded', () => {

    // 1. Password Visibility Toggle
    const passwordToggleButtons = document.querySelectorAll('.password-toggle-btn');
    passwordToggleButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const input = btn.previousElementSibling || btn.parentElement.querySelector('input');
            const icon = btn.querySelector('i');

            if (input && input.type === 'password') {
                input.type = 'text';
                icon.className = 'fa-solid fa-eye-slash';
            } else if (input) {
                input.type = 'password';
                icon.className = 'fa-solid fa-eye';
            }
        });
    });

    // 2. Global Create Post Modal Triggers
    const createModalTriggers = document.querySelectorAll('.open-create-modal-trigger');
    const globalCreateModal = document.getElementById('global-create-post-modal');

    createModalTriggers.forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            if (globalCreateModal) {
                globalCreateModal.classList.add('active');
                const textarea = globalCreateModal.querySelector('textarea[name="content"]');
                if (textarea) setTimeout(() => textarea.focus(), 150);
            }
        });
    });

    if (globalCreateModal) {
        globalCreateModal.addEventListener('click', (e) => {
            if (e.target === globalCreateModal) {
                globalCreateModal.classList.remove('active');
            }
        });
    }

    // 3. File Upload Dropzone Image Preview
    const fileInputs = document.querySelectorAll('.file-upload-input');
    fileInputs.forEach(input => {
        input.addEventListener('change', (e) => {
            const file = e.target.files[0];
            const form = input.closest('form');
            if (!form) return;

            let previewBox = form.querySelector('.upload-preview-box');
            let fileNameSpan = form.querySelector('.file-name-text');

            if (file) {
                if (fileNameSpan) fileNameSpan.textContent = file.name;

                if (previewBox) {
                    const img = previewBox.querySelector('img');
                    if (img) img.src = URL.createObjectURL(file);
                    previewBox.style.display = 'block';
                }
            } else {
                if (fileNameSpan) fileNameSpan.textContent = '';
                if (previewBox) previewBox.style.display = 'none';
            }
        });
    });

    // Remove file preview function
    const removePreviewBtns = document.querySelectorAll('.remove-preview-btn');
    removePreviewBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const form = btn.closest('form');
            if (!form) return;

            const fileInput = form.querySelector('.file-upload-input');
            const previewBox = form.querySelector('.upload-preview-box');
            const fileNameSpan = form.querySelector('.file-name-text');

            if (fileInput) fileInput.value = '';
            if (previewBox) previewBox.style.display = 'none';
            if (fileNameSpan) fileNameSpan.textContent = '';
        });
    });

    // 4. AJAX Like / Unlike Feature
    const likeForms = document.querySelectorAll('.like-form');
    likeForms.forEach(form => {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            await handleLikeSubmit(form);
        });
    });

    async function handleLikeSubmit(form) {
        const url = form.action;
        const button = form.querySelector('.like-action-btn') || form.querySelector('.like-btn');
        const countSpan = form.querySelector('.like-count');
        const icon = form.querySelector('i');

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });

            if (response.ok) {
                const data = await response.json();
                if (data && typeof data.likesCount !== 'undefined') {
                    if (countSpan) countSpan.textContent = data.likesCount;
                    if (data.isLiked) {
                        if (button) button.classList.add('liked');
                        if (icon) icon.className = 'fa-solid fa-heart';
                    } else {
                        if (button) button.classList.remove('liked');
                        if (icon) icon.className = 'fa-regular fa-heart';
                    }
                    return;
                }
            }
            form.submit();
        } catch (err) {
            console.error('AJAX like error:', err);
            form.submit();
        }
    }

    // 5. Double-Tap Image to Like
    const postMediaContainers = document.querySelectorAll('.post-media-container');
    postMediaContainers.forEach(container => {
        let lastTap = 0;
        container.addEventListener('click', (e) => {
            const currentTime = new Date().getTime();
            const tapLength = currentTime - lastTap;
            if (tapLength < 300 && tapLength > 0) {
                // Trigger Double Tap Heart Animation
                const heart = container.querySelector('.double-tap-heart');
                if (heart) {
                    heart.classList.add('animate');
                    setTimeout(() => heart.classList.remove('animate'), 800);
                }

                // Submit like form
                const card = container.closest('.post-card');
                if (card) {
                    const likeForm = card.querySelector('.like-form');
                    const likeBtn = card.querySelector('.like-action-btn');
                    if (likeForm && likeBtn && !likeBtn.classList.contains('liked')) {
                        handleLikeSubmit(likeForm);
                    }
                }
                e.preventDefault();
            }
            lastTap = currentTime;
        });
    });

    // 6. Post Dropdown Action Menu Toggle
    const dropdownToggleBtns = document.querySelectorAll('.post-menu-btn');
    dropdownToggleBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const wrapper = btn.closest('.post-menu-wrapper');
            const dropdown = wrapper ? wrapper.querySelector('.post-dropdown') : null;
            
            document.querySelectorAll('.post-dropdown.show').forEach(d => {
                if (d !== dropdown) d.classList.remove('show');
            });

            if (dropdown) {
                dropdown.classList.toggle('show');
            }
        });
    });

    document.addEventListener('click', () => {
        document.querySelectorAll('.post-dropdown.show').forEach(d => d.classList.remove('show'));
    });

    // 7. Delete Post Custom Modal Confirmation
    const deletePostBtns = document.querySelectorAll('.delete-post-trigger');
    const deleteModal = document.getElementById('delete-modal');
    const confirmDeleteBtn = document.getElementById('confirm-delete-link');
    const cancelDeleteBtn = document.getElementById('cancel-delete-btn');

    deletePostBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const deleteUrl = btn.getAttribute('href');
            if (deleteModal && confirmDeleteBtn) {
                confirmDeleteBtn.setAttribute('href', deleteUrl);
                deleteModal.classList.add('active');
            } else {
                if (confirm('Are you sure you want to delete this post?')) {
                    window.location.href = deleteUrl;
                }
            }
        });
    });

    if (cancelDeleteBtn && deleteModal) {
        cancelDeleteBtn.addEventListener('click', () => {
            deleteModal.classList.remove('active');
        });
        deleteModal.addEventListener('click', (e) => {
            if (e.target === deleteModal) deleteModal.classList.remove('active');
        });
    }

    // 8. Auto-Dismiss Toast Alerts
    const alerts = document.querySelectorAll('.alert');
    alerts.forEach(alert => {
        const closeBtn = alert.querySelector('.alert-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                alert.style.opacity = '0';
                setTimeout(() => alert.remove(), 250);
            });
        }
        setTimeout(() => {
            if (alert && alert.parentElement) {
                alert.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
                alert.style.opacity = '0';
                alert.style.transform = 'translateY(-10px)';
                setTimeout(() => alert.remove(), 400);
            }
        }, 5000);
    });

    // 9. Character Counter
    const contentTextareas = document.querySelectorAll('textarea[name="content"]');
    contentTextareas.forEach(textarea => {
        const form = textarea.closest('form');
        const charCounter = form ? form.querySelector('#char-count') : null;
        if (charCounter) {
            textarea.addEventListener('input', () => {
                const len = textarea.value.length;
                charCounter.textContent = len;
                if (len > 480) {
                    charCounter.style.color = '#ef4444';
                } else {
                    charCounter.style.color = 'var(--text-muted)';
                }
            });
        }
    });

});
