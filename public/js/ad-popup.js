const promoPopup = document.getElementById('promoPopup');
const closePromoPopup = document.getElementById('closePromoPopup');
const popupCookieName = 'docshare_promo_closed';

function getCookie(name) {
    const cookies = document.cookie.split(';').map((item) => item.trim());
    const target = cookies.find((item) => item.startsWith(`${name}=`));
    return target ? decodeURIComponent(target.split('=').slice(1).join('=')) : '';
}

function setCookie(name, value, days) {
    const expires = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toUTCString();
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/`;
}

if (promoPopup && !getCookie(popupCookieName)) {
    window.setTimeout(() => {
        promoPopup.classList.add('active');
        promoPopup.setAttribute('aria-hidden', 'false');
    }, 60000);
}

if (promoPopup && closePromoPopup) {
    closePromoPopup.addEventListener('click', () => {
        promoPopup.classList.remove('active');
        promoPopup.setAttribute('aria-hidden', 'true');
        setCookie(popupCookieName, '1', 365);
    });
}
