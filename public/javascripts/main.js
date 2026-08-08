// Client-side interactions for Connectify

document.addEventListener('DOMContentLoaded', () => {
    // 1. Auto-dismiss alerts after 5 seconds
    const alerts = document.querySelectorAll('.alert');
    alerts.forEach(alert => {
        const closeBtn = alert.querySelector('.alert-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                alert.style.opacity = '0';
                setTimeout(() => alert.remove(), 200);
            });
        }
        setTimeout(() => {
            if (alert && alert.parentElement) {
                alert.style.transition = 'opacity 0.5s ease';
                alert.style.opacity = '0';
                setTimeout(() => alert.remove(), 500);
            }
        }, 5000);
    });

    // 2. AJAX Like Toggling
    const likeForms = document.querySelectorAll('.like-form');
    likeForms.forEach(form => {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const url = form.action;
            const button = form.querySelector('.like-btn');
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
                    if (data.success) {
                        countSpan.textContent = data.likesCount;
                        if (data.isLiked) {
                            button.classList.add('liked');
                            icon.classList.remove('fa-regular');
                            icon.classList.add('fa-solid');
                        } else {
                            button.classList.remove('liked');
                            icon.classList.remove('fa-solid');
                            icon.classList.add('fa-regular');
                        }
                    }
                } else {
                    // Fallback to normal form submit if fetch fails
                    form.submit();
                }
            } catch (err) {
                console.error('AJAX error:', err);
                form.submit();
            }
        });
    });

    // 3. Post Content Character Counter
    const postTextarea = document.querySelector('textarea[name="content"]');
    const charCounter = document.getElementById('char-count');
    if (postTextarea && charCounter) {
        postTextarea.addEventListener('input', () => {
            const currentLen = postTextarea.value.length;
            charCounter.textContent = currentLen;
            if (currentLen > 500) {
                charCounter.style.color = '#ef4444';
            } else {
                charCounter.style.color = 'inherit';
            }
        });
    }
});
