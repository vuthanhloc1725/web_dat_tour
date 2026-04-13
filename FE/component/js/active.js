export const setActive = () => {
    const bodyClass = document.body.className;

    document.querySelectorAll('a[data-page]').forEach(link => {
        if (link.dataset.page === bodyClass) {
            link.classList.add('active');
        }
    });
}