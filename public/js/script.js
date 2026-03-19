function openVideoModal(card) {
    const videoSrc = card.getAttribute('data-video');
    const title = card.querySelector('h3').textContent;
    const modal = document.getElementById('videoModal');
    const video = document.getElementById('modalVideo');
    const titleEl = document.getElementById('modalVideoTitle');
    
    const sources = video.querySelectorAll('source');
    const ext = videoSrc.split('.').pop().toLowerCase();
    sources.forEach(source => {
        if (ext === 'mp4') source.type = 'video/mp4';
        else if (ext === 'webm') source.type = 'video/webm';
        else if (ext === 'mkv') source.type = 'video/x-matroska';
        source.src = videoSrc;
    });
    
    video.load();
    video.play().catch(e => console.log('Autoplay prevented:', e));
    titleEl.textContent = title;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeVideoModal() {
    const modal = document.getElementById('videoModal');
    const video = document.getElementById('modalVideo');
    modal.classList.remove('active');
    video.pause();
    document.body.style.overflow = '';
}

document.addEventListener('DOMContentLoaded', () => {
    const container = document.querySelector('.downloads-grid');
    const searchInput = document.getElementById('searchInput');
    const clearSearchBtn = document.getElementById('clearSearch');
    const heroBtn = document.querySelector('.btn-primary');

    // --- 0. HAMBURGER MENU ---
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const navLinks = document.getElementById('navLinks');
    
    if (hamburgerBtn && navLinks) {
        hamburgerBtn.addEventListener('click', () => {
            hamburgerBtn.classList.toggle('active');
            navLinks.classList.toggle('open');
        });
        
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                hamburgerBtn.classList.remove('active');
                navLinks.classList.remove('open');
            });
        });
    }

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

    // --- 2B. TABS DE FILTRO POR CATEGORÍA ---
    const tabBtns = document.querySelectorAll('.tab-btn');
    let currentCategory = 'all';

    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Actualizar botón activo
            tabBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            currentCategory = this.getAttribute('data-category');
            filterByCategory(currentCategory);
        });
    });

    function filterByCategory(category) {
        const cards = document.querySelectorAll('.card');
        const searchTerm = searchInput.value.toLowerCase().trim();
        
        cards.forEach(card => {
            const hasCategory = card.classList.contains('type-' + category);
            const title = card.querySelector('h3').textContent.toLowerCase();
            const description = card.querySelector('p').textContent.toLowerCase();
            const matchesSearch = !searchTerm || title.includes(searchTerm) || description.includes(searchTerm);
            
            if ((category === 'all' || hasCategory) && matchesSearch) {
                card.style.display = 'flex';
                card.style.opacity = '1';
            } else {
                card.style.display = 'none';
                card.style.opacity = '0';
            }
        });
    }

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
    const dontShowAgain = document.getElementById("dontShowAgain");
    const NEWS_ID = "noticia_febrero_2026"; 

    function closeModal() {
        if (modal) modal.style.display = "none";
    }

    function handleClose() {
        if (dontShowAgain && dontShowAgain.checked) {
            localStorage.setItem(NEWS_ID, "true");
        }
        closeModal();
    }

    if (modal && !localStorage.getItem(NEWS_ID)) {
        setTimeout(() => {
            if (modal) modal.style.display = "flex";
        }, 1000);
    }

    if (closeBtn) {
        closeBtn.addEventListener("click", handleClose);
    }

    if (confirmBtn) {
        confirmBtn.addEventListener("click", handleClose);
    }

    // Cerrar al hacer click fuera
    if (modal) {
        modal.addEventListener("click", (e) => {
            if (e.target === modal) {
                handleClose();
            }
        });
    }

    // Cerrar con tecla Escape
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal && modal.style.display === "flex") {
            handleClose();
        }
    });

    // --- 6. CARRUSEL HERO DE NOTICIAS ---
    const newsSlider = document.getElementById('newsSlider');
    const newsPrev = document.getElementById('newsPrev');
    const newsNext = document.getElementById('newsNext');
    const newsDots = document.getElementById('newsDots');
    
    if (newsSlider) {
        const slides = newsSlider.querySelectorAll('.news-slide');
        let currentSlide = 0;
        
        // Crear dots
        slides.forEach((_, index) => {
            const dot = document.createElement('button');
            dot.classList.add('news-dot');
            if (index === 0) dot.classList.add('active');
            dot.addEventListener('click', () => goToSlide(index));
            newsDots.appendChild(dot);
        });
        
        const dots = newsDots.querySelectorAll('.news-dot');
        
        function goToSlide(index) {
            slides[currentSlide].classList.remove('active');
            dots[currentSlide].classList.remove('active');
            
            currentSlide = index;
            
            slides[currentSlide].classList.add('active');
            dots[currentSlide].classList.add('active');
        }
        
        function nextSlide() {
            const next = (currentSlide + 1) % slides.length;
            goToSlide(next);
        }
        
        function prevSlide() {
            const prev = (currentSlide - 1 + slides.length) % slides.length;
            goToSlide(prev);
        }
        
        if (newsNext) {
            newsNext.addEventListener('click', () => {
                nextSlide();
                resetAutoSlide();
            });
        }
        
        if (newsPrev) {
            newsPrev.addEventListener('click', () => {
                prevSlide();
                resetAutoSlide();
            });
        }
        
        // Auto slide
        let autoSlideInterval = setInterval(nextSlide, 6000);
        
        function resetAutoSlide() {
            clearInterval(autoSlideInterval);
            autoSlideInterval = setInterval(nextSlide, 6000);
        }
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') prevSlide();
            if (e.key === 'ArrowRight') nextSlide();
        });
    }
    window.addEventListener('resize', updateCarousel);

    // --- 7. BUSCADOR CLASIFICADOR PRESUPUESTARIO ---
    const classifierInput = document.getElementById('classifierInput');
    const clearClassifierBtn = document.getElementById('clearClassifier');
    const classifierResults = document.getElementById('classifierResults');
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    let clasificadorData = { recursos: [], egresos: [] };
    let currentFilter = 'all';

    // Cargar JSON
    fetch('./assets/data/clasificador.json')
        .then(response => response.json())
        .then(data => {
            clasificadorData = data;
        })
        .catch(error => {
            console.error('Error cargando clasificador:', error);
            classifierResults.innerHTML = '<p class="no-results"><i class="fas fa-exclamation-triangle"></i><br>Error al cargar los datos</p>';
        });

    function searchClasificador(searchTerm, filter) {
        if (!clasificadorData.recursos.length && !clasificadorData.egresos.length) {
            return [];
        }

        const term = searchTerm.toLowerCase().trim();
        let results = [];

        // Buscar en recursos
        if (filter === 'all' || filter === 'recursos') {
            const recursosResults = clasificadorData.recursos.filter(item => 
                item.codigo.includes(term) || item.nombre.toLowerCase().includes(term)
            ).map(item => ({ ...item, tipo: 'recurso' }));
            results = results.concat(recursosResults);
        }

        // Buscar en egresos
        if (filter === 'all' || filter === 'egresos') {
            const egresosResults = clasificadorData.egresos.filter(item => 
                item.codigo.includes(term) || item.nombre.toLowerCase().includes(term)
            ).map(item => ({ ...item, tipo: 'egreso' }));
            results = results.concat(egresosResults);
        }

        // Limitar resultados a 50
        return results.slice(0, 50);
    }

    function renderResults(results, searchTerm) {
        if (!searchTerm) {
            classifierResults.innerHTML = '<p class="results-hint">Ingresa un código o palabra clave para buscar</p>';
            return;
        }

        if (results.length === 0) {
            classifierResults.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-search"></i>
                    <p>No se encontraron resultados para "${searchTerm}"</p>
                </div>
            `;
            return;
        }

        let html = '';
        results.forEach(item => {
            // Resaltar el término buscado en el nombre
            let nombreResaltado = item.nombre;
            if (searchTerm) {
                const regex = new RegExp(`(${searchTerm})`, 'gi');
                nombreResaltado = item.nombre.replace(regex, '<strong>$1</strong>');
            }

            html += `
                <div class="result-item">
                    <div class="result-code">${item.codigo}</div>
                    <div class="result-name">${nombreResaltado}</div>
                    <span class="result-type ${item.tipo}">${item.tipo === 'recurso' ? 'Recurso' : 'Egreso'}</span>
                </div>
            `;
        });

        if (results.length === 50) {
            html += '<p class="results-hint">Mostrando primeros 50 resultados. Refina tu búsqueda para ver más.</p>';
        }

        classifierResults.innerHTML = html;
    }

    if (classifierInput) {
        classifierInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value;
            const filter = currentFilter;
            
            // Mostrar/ocultar botón limpiar
            clearClassifierBtn.style.display = searchTerm ? 'flex' : 'none';

            const results = searchClasificador(searchTerm, filter);
            renderResults(results, searchTerm);
        });
    }

    if (clearClassifierBtn) {
        clearClassifierBtn.addEventListener('click', () => {
            classifierInput.value = '';
            classifierInput.dispatchEvent(new Event('input'));
            classifierInput.focus();
        });
    }

    // Filtros de botones
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            
            const searchTerm = classifierInput.value;
            const results = searchClasificador(searchTerm, currentFilter);
            renderResults(results, searchTerm);
        });
    });

    // --- 8. VALIDADOR DE CUENTAS BANCARIAS ---
    const accountInput = document.getElementById('accountInput');
    const validateAccountBtn = document.getElementById('validateAccount');
    const clearAccountBtn = document.getElementById('clearAccount');
    const validationResult = document.getElementById('validationResult');
    
    // Ocultar botón limpiar inicialmente
    if (clearAccountBtn) clearAccountBtn.style.display = 'none';
    
    let bancosData = [];

    // Cargar datos de bancos
    fetch('./assets/data/bancos.json')
        .then(response => {
            if (!response.ok) throw new Error('Network response was not ok');
            return response.json();
        })
        .then(data => {
            bancosData = data.bancos;
            console.log('Bancos cargados:', bancosData.length);
        })
        .catch(error => {
            console.error('Error cargando bancos:', error);
        });

    function validarCuentaVenezuela(cuenta) {
        const digitos = cuenta.replace(/\D/g, '');
        
        if (digitos.length !== 20) {
            return { valido: false, mensaje: 'La cuenta debe tener 20 dígitos' };
        }

        const digitoValidador = parseInt(digitos.substring(8, 10));
        
        // Cadena 01: posiciones 4-7 + posiciones 10-19 (VBA: Mid(Ctta, 5, 4) + Mid(Ctta, 11, 10))
        const cadena01 = digitos.substring(4, 8) + digitos.substring(10, 20);
        // Cadena 02: posiciones 0-7 (VBA: Mid(Ctta, 1, 8))
        const cadena02 = digitos.substring(0, 8);

        const pesos = [3, 2, 7, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2];

        // Calcular primer dígito
        let a1 = 0;
        for (let i = 0; i < 14; i++) {
            a1 += parseInt(cadena01.charAt(i)) * pesos[i];
        }

        let b = Math.floor(a1 / 11);
        let c1 = 11 - (a1 - b * 11);

        if (c1 === 10) c1 = 0;
        if (c1 === 11) c1 = 1;

        // Calcular segundo dígito
        let a2 = 0;
        for (let i = 0; i < 8; i++) {
            a2 += parseInt(cadena02.charAt(i)) * pesos[i];
        }

        b = Math.floor(a2 / 11);
        let c2 = 11 - (a2 - b * 11);

        if (c2 === 10) c2 = 0;
        if (c2 === 11) c2 = 1;

        const dv = c2 * 10 + c1;

        // Debug
        console.log('Cuenta:', digitos);
        console.log('Cadena 01:', cadena01, 'Cadena 02:', cadena02);
        console.log('DV esperado:', digitoValidador, 'DV calculado:', dv);

        return {
            valido: digitoValidador === dv,
            dvCalculado: dv,
            dvEsperado: digitoValidador
        };
    }

    function obtenerBanco(codigo) {
        const banco = bancosData.find(b => b.codigo === codigo);
        return banco || { nombre: 'Banco desconocido', siglas: 'N/A', logo: null };
    }

    function obtenerLogoBanco(codigo) {
        const banco = obtenerBanco(codigo);
        if (banco.logo) {
            return `./assets/data/logos/${banco.logo}`;
        }
        return null;
    }

    function formatearNumeroCuenta(numero) {
        return numero.replace(/(\d{4})(?=\d)/g, '$1-');
    }

    function mostrarResultado(resultado, cuenta) {
        const bancoCodigo = cuenta.substring(0, 4);
        const banco = obtenerBanco(bancoCodigo);
        const numeroFormateado = formatearNumeroCuenta(cuenta);
        const rutaLogo = obtenerLogoBanco(bancoCodigo);
        
        const logoFinal = rutaLogo || './assets/data/logos/generico.png';

        htmlLogo = `<img src="${logoFinal}" alt="${banco.nombre}" style="width:36px;height:36px;object-fit:contain;border-radius:8px;">`;

        if (resultado.valido) {
            validationResult.innerHTML = `
                <div class="result-card valid">
                    <div class="bank-logo">
                        ${htmlLogo}
                    </div>
                    <div class="result-content">
                        <div class="result-header">
                            <span class="result-icon valid"><i class="fas fa-check-circle"></i></span>
                            <span class="result-title valid">Cuenta Válida</span>
                        </div>
                        <div class="bank-name">${banco.nombre}</div>
                        <div class="account-number">${numeroFormateado}</div>
                    </div>
                </div>
            `;
        } else {
            validationResult.innerHTML = `
                <div class="result-card invalid">
                    <div class="bank-logo">
                        ${htmlLogo}
                    </div>
                    <div class="result-content">
                        <div class="result-header">
                            <span class="result-icon invalid"><i class="fas fa-times-circle"></i></span>
                            <span class="result-title invalid">Cuenta Inválida</span>
                        </div>
                        <div class="bank-name">${banco.nombre}</div>
                        <div class="account-number">${numeroFormateado}</div>
                        <p class="result-message">DV: ${resultado.dvEsperado} ≠ ${resultado.dvCalculado}</p>
                    </div>
                </div>
            `;
        }
    }

    if (validateAccountBtn) {
        validateAccountBtn.addEventListener('click', () => {
            console.log('Botón validado clickeado');
            const cuenta = accountInput.value.replace(/\s/g, '');
            
            if (cuenta.length === 0) {
                accountInput.classList.add('error');
                validationResult.innerHTML = '';
                return;
            }

            if (cuenta.length !== 20 || !/^\d+$/.test(cuenta)) {
                accountInput.classList.add('error');
                validationResult.innerHTML = `
                    <div class="result-card invalid">
                        <div class="result-icon invalid">
                            <i class="fas fa-exclamation-triangle"></i>
                        </div>
                        <div class="result-title invalid">Formato Inválido</div>
                        <p class="result-message">La cuenta debe contener exactamente 20 dígitos numéricos.</p>
                    </div>
                `;
                return;
            }

            accountInput.classList.remove('error');
            const resultado = validarCuentaVenezuela(cuenta);
            mostrarResultado(resultado, cuenta);
        });
    }

    // Permitir validar con Enter
    if (accountInput) {
        accountInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                validateAccountBtn.click();
            }
        });

        // Limpiar error al escribir
        accountInput.addEventListener('input', () => {
            accountInput.classList.remove('error');
            validationResult.innerHTML = '';
            if (clearAccountBtn) {
                clearAccountBtn.style.display = accountInput.value ? 'flex' : 'none';
            }
        });

        // Botón limpiar cuenta
        if (clearAccountBtn) {
            clearAccountBtn.addEventListener('click', () => {
                accountInput.value = '';
                accountInput.classList.remove('error');
                validationResult.innerHTML = '';
                accountInput.focus();
            });
        }

        // --- 9. FAQ ACORDEÓN ---
        const faqItems = document.querySelectorAll('.faq-item');
        
        faqItems.forEach(item => {
            const question = item.querySelector('.faq-question');
            question.addEventListener('click', () => {
                const isActive = item.classList.contains('active');
                
                // Cerrar todos los demás
                faqItems.forEach(otherItem => {
                    otherItem.classList.remove('active');
                });
                
                // Toggle el actual
                if (!isActive) {
                    item.classList.add('active');
                }
            });
        });

        // --- 10. MODALES DE CONTACTOS ---
        const divisionCards = document.querySelectorAll('.division-card');
        const modals = document.querySelectorAll('.division-modal');
        
        divisionCards.forEach(card => {
            card.addEventListener('click', () => {
                const division = card.getAttribute('data-division');
                const modal = document.getElementById(`modal-${division}`);
                if (modal) {
                    modal.classList.add('active');
                    document.body.style.overflow = 'hidden';
                }
            });
        });
        
        modals.forEach(modal => {
            const closeBtn = modal.querySelector('.modal-close');
            closeBtn.addEventListener('click', () => {
                modal.classList.remove('active');
                document.body.style.overflow = '';
            });
            
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                    document.body.style.overflow = '';
                }
            });
        });
        
        // Cerrar con ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                modals.forEach(modal => {
                    modal.classList.remove('active');
                });
                document.body.style.overflow = '';
            }
        });

        // --- 11. VIDEO MODAL CLOSE HANDLERS ---
        const videoModal = document.getElementById('videoModal');
        const modalVideo = document.getElementById('modalVideo');
        
        if (videoModal && modalVideo) {
            videoModal.addEventListener('click', (e) => {
                if (e.target === videoModal) closeVideoModal();
            });
            
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && videoModal.classList.contains('active')) {
                    closeVideoModal();
                }
            });
        }

        // --- 12. FILTRO DE VIDEOS POR TIPO ---
        const videoTabs = document.querySelectorAll('.videos-tabs .tab-btn');
        
        videoTabs.forEach(btn => {
            btn.addEventListener('click', function() {
                videoTabs.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                
                const category = this.getAttribute('data-category');
                filterVideos(category);
            });
        });

        function filterVideos(category) {
            const cards = document.querySelectorAll('.video-card');
            
            cards.forEach(card => {
                if (category === 'all' || card.classList.contains('type-' + category)) {
                    card.style.display = '';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'scale(1)';
                    }, 10);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'scale(0.95)';
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 300);
                }
            });
        }

        // --- 13. SCROLL SPY PARA NAV ---
        const navLinks = document.querySelectorAll('.nav-links a');
        const sections = document.querySelectorAll('section[id]');
        
        window.addEventListener('scroll', () => {
            let current = '';
            sections.forEach(section => {
                const sectionTop = section.offsetTop - 150;
                if (window.scrollY >= sectionTop) {
                    current = section.getAttribute('id');
                }
            });
            
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === '#' + current) {
                    link.classList.add('active');
                }
            });
        });
    }
});