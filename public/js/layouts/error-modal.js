
(() => {
    const modal = document.getElementById('errorModal');

    if (!modal) return;

    const closeButtons = modal.querySelectorAll('[data-close-errors]');
    const dialog = modal.querySelector('.error-modal');

    // Lock background scrolling
    document.body.style.overflow = 'hidden';

    function closeModal() {
        modal.remove();

        // Restore background scrolling
        document.body.style.overflow = '';

        document.removeEventListener('keydown', handleKeydown);
    }

    function handleKeydown(event) {
        if (event.key === 'Escape') {
            closeModal();
        }
    }

    closeButtons.forEach(button => {
        button.addEventListener('click', closeModal);
    });

    modal.addEventListener('click', event => {
        if (event.target === modal) {
            closeModal();
        }
    });

    document.addEventListener('keydown', handleKeydown);

    dialog.focus();
})();
