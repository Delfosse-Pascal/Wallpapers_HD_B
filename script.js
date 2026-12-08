// script.js - Fonctionnalités interactives pour la galerie

document.addEventListener('DOMContentLoaded', function() {
    // Initialisation de la lightbox
    initLightbox();
    
    // Ajout d'effets de chargement progressif pour les images
    initLazyLoading();
    
    // Ajout de raccourcis clavier
    initKeyboardShortcuts();
});

// Lightbox pour afficher les images en plein écran
function initLightbox() {
    const lightboxTriggers = document.querySelectorAll('.lightbox-trigger');
    const body = document.body;
    
    // Créer l'élément modal s'il n'existe pas
    let modal = document.getElementById('imageModal');
    
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'imageModal';
        modal.className = 'modal';
        modal.innerHTML = `
            <span class="modal-close">&times;</span>
            <span class="modal-nav modal-prev">&lsaquo;</span>
            <span class="modal-nav modal-next">&rsaquo;</span>
            <img class="modal-content" id="modalImage">
            <div class="modal-caption" id="modalCaption"></div>
        `;
        body.appendChild(modal);
    }
    
    const modalImg = document.getElementById('modalImage');
    const modalCaption = document.getElementById('modalCaption');
    const closeBtn = modal.querySelector('.modal-close');
    const prevBtn = modal.querySelector('.modal-prev');
    const nextBtn = modal.querySelector('.modal-next');
    
    // Ouvrir la lightbox au clic sur une image
    lightboxTriggers.forEach(trigger => {
        trigger.addEventListener('click', function(e) {
            // Si on est sur mobile, on laisse le lien s'ouvrir normalement
            if (window.innerWidth <= 768) {
                return;
            }
            
            e.preventDefault();
            
            const imgSrc = this.getAttribute('href');
            const imgAlt = this.querySelector('img').getAttribute('alt');
            
            modalImg.src = imgSrc;
            modalCaption.textContent = imgAlt;
            modal.style.display = 'flex';
            body.style.overflow = 'hidden'; // Empêcher le défilement
            
            // Stocker les images de la page courante pour la navigation
            const currentPageImages = Array.from(document.querySelectorAll('.lightbox-trigger'));
            currentIndex = currentPageImages.indexOf(this);
            
            // Navigation dans la lightbox
            setupLightboxNavigation(currentPageImages, currentIndex);
        });
    });
    
    // Fermer la lightbox
    closeBtn.addEventListener('click', function() {
        modal.style.display = 'none';
        body.style.overflow = 'auto';
    });
    
    // Fermer en cliquant en dehors de l'image
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.style.display = 'none';
            body.style.overflow = 'auto';
        }
    });
    
    // Variables pour la navigation dans la lightbox
    let currentIndex = 0;
    let currentImages = [];
    
    function setupLightboxNavigation(images, index) {
        currentImages = images;
        currentIndex = index;
        
        // Navigation précédente
        prevBtn.onclick = function(e) {
            e.stopPropagation();
            navigateLightbox(-1);
        };
        
        // Navigation suivante
        nextBtn.onclick = function(e) {
            e.stopPropagation();
            navigateLightbox(1);
        };
    }
    
    function navigateLightbox(direction) {
        currentIndex += direction;
        
        // Gérer les boucles
        if (currentIndex < 0) {
            currentIndex = currentImages.length - 1;
        } else if (currentIndex >= currentImages.length) {
            currentIndex = 0;
        }
        
        const newImage = currentImages[currentIndex];
        const imgSrc = newImage.getAttribute('href');
        const imgAlt = newImage.querySelector('img').getAttribute('alt');
        
        modalImg.src = imgSrc;
        modalCaption.textContent = imgAlt;
    }
}

// Chargement progressif des images
function initLazyLoading() {
    const images = document.querySelectorAll('img[loading="lazy"]');
    
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src || img.src;
                    img.classList.add('loaded');
                    imageObserver.unobserve(img);
                }
            });
        }, {
            rootMargin: '50px 0px',
            threshold: 0.1
        });
        
        images.forEach(img => {
            // Stocker la source dans data-src si ce n'est pas déjà fait
            if (!img.dataset.src && img.src) {
                img.dataset.src = img.src;
            }
            imageObserver.observe(img);
        });
    }
}

// Raccourcis clavier pour la navigation
function initKeyboardShortcuts() {
    document.addEventListener('keydown', function(e) {
        const modal = document.getElementById('imageModal');
        
        // Si la lightbox est ouverte
        if (modal && modal.style.display === 'flex') {
            switch(e.key) {
                case 'Escape':
                    modal.style.display = 'none';
                    document.body.style.overflow = 'auto';
                    break;
                case 'ArrowLeft':
                    navigateLightbox(-1);
                    break;
                case 'ArrowRight':
                    navigateLightbox(1);
                    break;
            }
        }
    });
}

// Fonction pour générer des miniatures (si nécessaire côté client)
function generateThumbnail(imageFile, callback) {
    // Cette fonction est optionnelle et pourrait être utilisée
    // si on veut générer des miniatures côté client
    const reader = new FileReader();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            // Définir la taille de la miniature
            const maxWidth = 400;
            const maxHeight = 300;
            let width = img.width;
            let height = img.height;
            
            // Calculer les nouvelles dimensions
            if (width > height) {
                if (width > maxWidth) {
                    height *= maxWidth / width;
                    width = maxWidth;
                }
            } else {
                if (height > maxHeight) {
                    width *= maxHeight / height;
                    height = maxHeight;
                }
            }
            
            canvas.width = width;
            canvas.height = height;
            
            // Dessiner l'image redimensionnée
            ctx.drawImage(img, 0, 0, width, height);
            
            // Convertir en URL de données
            callback(canvas.toDataURL('image/jpeg', 0.85));
        };
        img.src = e.target.result;
    };
    
    reader.readAsDataURL(imageFile);
}