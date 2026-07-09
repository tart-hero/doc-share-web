document.addEventListener("DOMContentLoaded", () => {

    const menuBtn=document.getElementById("menuBtn");
    const sidebar=document.querySelector(".sidebar");
    const overlay=document.querySelector(".sidebar-overlay");

    if(!menuBtn || !sidebar || !overlay) return;

    menuBtn.onclick=()=>{

        sidebar.classList.add("active");
        overlay.classList.add("active");

    }

    function closeSidebar(){

        sidebar.classList.remove("active");
        overlay.classList.remove("active");

    }

    overlay.onclick=closeSidebar;

    document.addEventListener("keydown",(e)=>{

        if(e.key==="Escape"){

            closeSidebar();

        }

    });

    const dropdownBtns = document.querySelectorAll(".dropdown-btn");

    dropdownBtns.forEach(btn => {

        btn.addEventListener("click", () => {

            const submenu = btn.nextElementSibling;

            submenu.classList.toggle("active");

        });
    });
});


const searchBtn = document.getElementById("searchBtn");
const searchPopup = document.getElementById("searchPopup");
const searchInput = document.getElementById("searchInput");

if (searchBtn && searchPopup) {

    searchBtn.addEventListener("click", (e) => {

        e.stopPropagation();

        searchPopup.classList.toggle("active");

        if (searchPopup.classList.contains("active")) {
            searchInput.focus();
        }

    });

    document.addEventListener("click", (e) => {

        if (
            !searchPopup.contains(e.target) &&
            e.target !== searchBtn
        ) {
            searchPopup.classList.remove("active");
        }

    });

    document.addEventListener("keydown", (e) => {

        if (e.key === "Escape") {
            searchPopup.classList.remove("active");
        }

    });

}

const userBtn=document.getElementById("userBtn");
const userPopup=document.getElementById("userPopup");

if(userBtn&&userPopup){

    userBtn.addEventListener("click",(e)=>{

        e.stopPropagation();

        userPopup.classList.toggle("active");

    });

    document.addEventListener("click",(e)=>{

        if(
            !userPopup.contains(e.target)&&
            e.target!==userBtn
        ){
            userPopup.classList.remove("active");
        }

    });

    document.addEventListener("keydown",(e)=>{

        if(e.key==="Escape"){
            userPopup.classList.remove("active");
        }

    });

}
