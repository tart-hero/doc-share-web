const categoryBtn = document.getElementById('categoryBtn');
const megaMenu = document.getElementById('megaMenu');

if (categoryBtn && megaMenu) {
    categoryBtn.addEventListener('click', () => {
        megaMenu.classList.toggle('active');
    });

    document.addEventListener('click', (event) => {
        const clickedInsideMenu = megaMenu.contains(event.target);
        const clickedButton = categoryBtn.contains(event.target);

        if (!clickedInsideMenu && !clickedButton) {
            megaMenu.classList.remove('active');
        }
    });
}
