document.addEventListener('DOMContentLoaded', () => {
    const container = document.querySelector('.downloads-grid');
    const searchInput = document.getElementById('searchInput');
    const clearSearchBtn = document.getElementById('clearSearch');
    const heroBtn = document.querySelector('.btn-primary');

    // --- 1. LÓGICA DE ORDENAMIENTO CRONOLÓGICO ---
    const sortCards = () => {
        const cards = Array.from(document.querySelectorAll('.card'));
        
        cards.sort((a, b) => {
            const dateA = new Date(a.getAttribute('data-date') || '2000-01-01');
            const dateB = new Date(b.getAttribute('data-date') || '2000-01-01');
            return dateB - dateA; 
        });

        cards.forEach(card => container.appendChild(card));
    };

    sortCards(); 

    // --- 2. LÓGICA DEL BUSCADOR ---
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase().trim();
        const cards = document.querySelectorAll('.card');

        // Mostrar/ocultar botón X
        clearSearchBtn.style.display = searchTerm ? 'flex' : 'none';

        cards.forEach(card => {
            const title = card.querySelector('h3').textContent.toLowerCase();
            const description = card.querySelector('p').textContent.toLowerCase();
            
            if (title.includes(searchTerm) || description.includes(searchTerm)) {
                card.style.display = 'flex';
                card.style.opacity = '1';
                card.style.transform = 'scale(1)';
            } else {
                card.style.display = 'none';
                card.style.opacity = '0';
                card.style.transform = 'scale(0.95)';
            }
        });
    });

    // Limpiar búsqueda
    clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchInput.dispatchEvent(new Event('input'));
        searchInput.focus();
    });

    // --- 3. REGISTRO DE DESCARGAS (FIREBASE) ---
    const downloadCards = document.querySelectorAll('.card');
    downloadCards.forEach(card => {
        card.addEventListener('click', function() {
            const fileName = this.querySelector('h3').textContent.trim();
            const fileType = this.classList.contains('type-pdf') ? 'pdf' : 
                             this.classList.contains('type-xlsx') ? 'xlsx' : 'exe';
            
            if (typeof firebase !== 'undefined') {
                firebase.analytics().logEvent('file_download', {
                    file_name: fileName,
                    file_extension: fileType
                });
            }
            console.log('Descarga registrada:', fileName);
        });
    });

    // --- 4. SMOOTH SCROLL ---
    if (heroBtn) {
        heroBtn.addEventListener('click', (e) => {
            const targetId = heroBtn.getAttribute('href');
            if (targetId.startsWith('#')) {
                e.preventDefault();
                const targetSection = document.querySelector(targetId);
                targetSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }

    // --- 5. MODAL DE NOTICIAS ---
    const modal = document.getElementById("newsModal");
    const closeBtn = document.getElementById("closeModal");
    const confirmBtn = document.getElementById("confirmSeen");
    const NEWS_ID = "noticia_febrero_2026"; 

    if (modal && !localStorage.getItem(NEWS_ID)) {
        setTimeout(() => {
            modal.style.display = "flex";
        }, 1000);
    }

    function markAsRead() {
        if (modal) modal.style.display = "none";
        localStorage.setItem(NEWS_ID, "true");
    }

    if (closeBtn) {
        closeBtn.addEventListener("click", () => {
            if (modal) modal.style.display = "none"; 
        });
    }

    if (confirmBtn) {
        confirmBtn.addEventListener("click", markAsRead);
    }

    if (modal) {
        window.addEventListener("click", (e) => {
            if (e.target === modal) {
                modal.style.display = "none";
            }
        });
    }

    // --- 6. CARRUSEL DE NOTICIAS ---
    const track = document.getElementById('carouselTrack');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    let currentIndex = 0;

    function getVisibleCards() {
        const width = window.innerWidth;
        if (width <= 480) return 1;
        if (width <= 768) return 2;
        return 3;
    }

    function updateCarousel() {
        if (!track) return;
        
        const gap = 24;
        const cards = track.querySelectorAll('.news-card');
        if (cards.length === 0) return;
        
        const cardWidth = cards[0].offsetWidth + gap;
        const visible = getVisibleCards();
        const maxIndex = cards.length - visible;

        if (currentIndex > maxIndex) currentIndex = 0;
        if (currentIndex < 0) currentIndex = maxIndex;

        track.style.transform = `translateX(-${currentIndex * cardWidth}px)`;
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            currentIndex--;
            updateCarousel();
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            currentIndex++;
            updateCarousel();
        });
    }

    // Inicializar carrusel al cargar
    updateCarousel();
    window.addEventListener('resize', updateCarousel);
});