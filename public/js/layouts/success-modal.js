
(() => {
    const modal = document.getElementById('successModal');

    if (!modal) return;

    const closeButtons = modal.querySelectorAll('[data-close-success]');
    const dialog = modal.querySelector('.success-modal');

    document.body.style.overflow = 'hidden';

    function closeModal() {
        modal.remove();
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
