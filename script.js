// ===============================
// CONFETTI/PETALS ANIMATION (OPTIMIZED)
// ===============================
function createPetal() {
  // Jangan bikin petal kalo tab inactive
  if (document.hidden) return;
  
  const petal = document.createElement('div');
  petal.classList.add('petal');
  
  // Random petal shapes (hearts, flowers, sparkles)
  const shapes = ['❤️', '💕', '💖', '💗', '🌸', '🌺', '✨', '💝'];
  petal.innerHTML = shapes[Math.floor(Math.random() * shapes.length)];
  
  petal.style.left = Math.random() * 100 + 'vw';
  petal.style.fontSize = (Math.random() * 15 + 15) + 'px';
  
  const duration = Math.random() * 3 + 3;
  petal.style.animationDuration = duration + 's';
  
  // Random delay for staggered effect
  petal.style.animationDelay = Math.random() * 0.5 + 's';
  
  // Hardware acceleration
  petal.style.transform = 'translateZ(0)';
  petal.style.willChange = 'transform, opacity';
  
  document.body.appendChild(petal);
  
  setTimeout(() => {
    if (petal.parentNode) petal.remove();
  }, (duration + 0.5) * 1000);
}

function triggerConfetti() {
  // Kurangi jumlah petal dari 50 jadi 30 untuk performance
  for (let i = 0; i < 30; i++) {
    setTimeout(() => createPetal(), i * 30);
  }
}

// ===============================
// FLOATING HEARTS (OPTIMIZED WITH CLEANUP)
// ===============================
let heartInterval = null;

function createHeart() {
  const heart = document.createElement("div");
  heart.classList.add("heart");
  heart.innerHTML = "❤";
  
  // Hardware acceleration
  heart.style.transform = 'translateZ(0)';
  heart.style.willChange = 'transform, opacity';
  
  document.body.appendChild(heart);

  const size = Math.random() * 28 + 10;
  heart.style.left = Math.random() * 100 + "vw";
  heart.style.fontSize = size + "px";

  const duration = Math.random() * 4 + 4;
  heart.style.animationDuration = duration + "s";

  setTimeout(() => {
    if (heart.parentNode) heart.remove();
  }, duration * 1000);
}

function startHearts() {
  // Clear interval yang sudah ada sebelumnya
  if (heartInterval) clearInterval(heartInterval);
  
  heartInterval = setInterval(() => {
    createHeart();
  }, 600); // Lebih jarang untuk performance
}

function stopHearts() {
  if (heartInterval) {
    clearInterval(heartInterval);
    heartInterval = null;
  }
}

// Start hearts
startHearts();

// ===============================
// RIBBON CUT LOGIC (OPTIMIZED)
// ===============================
(function () {
  const ribbon = document.getElementById('ribbon');
  const envelope = document.getElementById('envelope');
  const scissor = document.getElementById('scissor-cursor');
  const letter = document.getElementById('letter');
  const overlay = document.getElementById('overlay');
  const closeBtn = document.getElementById('close-btn');
  const body = document.querySelector('.body');
  const hint = document.querySelector('.hint');

  let isDown = false;
  let lastPoint = null;
  let hasCut = false;
  let animationFrameId = null;

  function ribbonBox() {
    const rect = ribbon.getBoundingClientRect();
    return {
      left: rect.left,
      right: rect.right,
      yCenter: rect.top + rect.height / 2
    };
  }

  function crossesRibbonY(p1, p2, y) {
    return (p1.y <= y && p2.y >= y) || (p2.y <= y && p1.y >= y);
  }

  function triggerCut() {
    if (hasCut) return;
    hasCut = true;
    ribbon.classList.add('cut');
    
    // Tampilkan letter setelah ribbon dipotong
    body.classList.add('letter-visible');
    
    // HIDE HINT LANGSUNG SAAT RIBBON DIPOTONG
    if (hint) hint.classList.add('hidden');
    
    // Stop floating hearts untuk hemat performance
    stopHearts();
    
    // Buka envelope setelah delay
    setTimeout(() => {
      envelope.classList.add('open');
      
      // Trigger confetti saat envelope terbuka
      triggerConfetti();
    }, 700);
  }

  function showScissor(x, y) {
    if (!scissor) return;
    scissor.classList.remove('hidden');
    scissor.style.left = `${x}px`;
    scissor.style.top = `${y}px`;
  }

  function hideScissor() {
    if (!scissor) return;
    scissor.classList.add('hidden');
  }

  function getPoint(evt) {
    const ev = (evt.touches && evt.touches[0]) ? evt.touches[0] : evt;
    return { x: ev.clientX, y: ev.clientY };
  }

  function onDown(e) {
    isDown = true;
    lastPoint = getPoint(e);
    showScissor(lastPoint.x, lastPoint.y);
  }

  function onMove(e) {
    // Batasi frame rate untuk performance
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
    }
    
    animationFrameId = requestAnimationFrame(() => {
      const p = getPoint(e);
      if (!p) return;

      if (isDown) {
        showScissor(p.x, p.y);

        if (lastPoint) {
          const angle = Math.atan2(p.y - lastPoint.y, p.x - lastPoint.x) * 180 / Math.PI;
          scissor.style.transform = `translate(-50%, -50%) rotate(${angle}deg) translateZ(0)`;
        }
      }

      if (lastPoint) {
        const box = ribbonBox();
        if (!hasCut && crossesRibbonY(lastPoint, p, box.yCenter)) {
          const t = (box.yCenter - lastPoint.y) / (p.y - lastPoint.y || 0.00001);
          const interX = lastPoint.x + (p.x - lastPoint.x) * t;
          if (interX >= box.left + 6 && interX <= box.right - 6) {
            triggerCut();
          }
        }
      }
      lastPoint = p;
    });
  }

  function onUp() {
    isDown = false;
    lastPoint = null;
    hideScissor();
    
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  }

  // Cleanup function
  function cleanup() {
    document.removeEventListener('mousedown', onDown);
    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('mouseup', onUp);
    document.removeEventListener('touchstart', onDown);
    document.removeEventListener('touchmove', onMove);
    document.removeEventListener('touchend', onUp);
  }

  // Attach events
  document.addEventListener('mousedown', onDown);
  document.addEventListener('mousemove', onMove);
  document.addEventListener('mouseup', onUp);

  document.addEventListener('touchstart', onDown, { passive: true });
  document.addEventListener('touchmove', onMove, { passive: true });
  document.addEventListener('touchend', onUp, { passive: true });

  window.addEventListener('beforeunload', cleanup);

  letter.addEventListener('click', (e) => {
    e.stopPropagation();
    overlay.classList.add('show');
  });

  closeBtn.addEventListener('click', () => {
    overlay.classList.remove('show');
  });

  window.addEventListener('click', (e) => {
    if (e.target == overlay) {
      overlay.classList.remove('show');
    }
  });

})(); // End IIFE

// ===============================
// CHOCOLATE EATING WITH SECRET MESSAGE
// ===============================
(function() {
  const chocolateBar = document.getElementById('chocolate-bar');
  const eatChocolateBtn = document.getElementById('eat-chocolate-btn');
  
  // Buat elemen secret message
  const secretMessageDiv = document.createElement('div');
  secretMessageDiv.classList.add('secret-message');
  secretMessageDiv.style.display = 'none';
  
  // Cari wrapper atau append ke body
  const chocolateWrapper = document.querySelector('.chocolate-wrapper');
  if (chocolateWrapper) {
    chocolateWrapper.appendChild(secretMessageDiv);
  } else {
    document.body.appendChild(secretMessageDiv);
  }

  if (chocolateBar && eatChocolateBtn) {
    const pieces = chocolateBar.querySelectorAll('.chocolate-piece');
    let eatenCount = 0;
    let isEating = false;
    
    // ===== SECRET MESSAGE LOGIC =====
    // Urutan untuk layout ATM:
    // [1] [2] [3]  → index 0,1,2
    // [4] [5] [6]  → index 3,4,5
    // [7] [8] [9]  → index 6,7,8
    // [∞] [0] [.]  → index 9,10,11
    const secretSequence = [6, 10, 4, 7]; // 7,0,5,8 dalam layout ATM
    let userSequence = [];
    let secretTriggered = false;
    
    function checkSecretSequence(index) {
      if (secretTriggered) return;
      
      // Tambah index yang diklik
      userSequence.push(index);
      
      // Ambil sebagian sequence yang panjangnya sama dengan secret
      const currentSlice = userSequence.slice(-secretSequence.length);
      
      // Bandingkan dengan secret sequence
      const isMatch = currentSlice.length === secretSequence.length && 
                      currentSlice.every((val, i) => val === secretSequence[i]);
      
      if (isMatch) {
        secretTriggered = true;
        showSecretMessage();
      }
    }
    
    function showSecretMessage() {
      // Tampilkan secret message dengan animasi - TANPA TOMBOL CLOSE
      secretMessageDiv.style.display = 'block';
      secretMessageDiv.innerHTML = `
        <div class="secret-content">
          <span class="secret-icon">💝</span>
          <h3>Secret Message</h3>
          <p class="secret-text">"I LOVE YOU"</p>
        </div>
      `;
      
      // Trigger confetti khusus
      triggerConfetti();
      
      // Auto close setelah 10 detik (lebih lama, tanpa tombol close)
      setTimeout(() => {
        if (secretMessageDiv.style.display === 'block') {
          secretMessageDiv.style.display = 'none';
        }
      }, 8000); // 8 DETIK
    }
    // ===== END SECRET MESSAGE LOGIC =====
    
    // Eat button click
    eatChocolateBtn.addEventListener('click', () => {
      if (isEating) return;
      
      const uneatenPiece = Array.from(pieces).find(piece => !piece.classList.contains('eaten'));
      
      if (uneatenPiece) {
        isEating = true;
        
        // Hardware acceleration
        uneatenPiece.style.transform = 'translateZ(0)';
        uneatenPiece.classList.add('eaten');
        eatenCount++;
        
        setTimeout(() => {
          isEating = false;
        }, 200);
        
        // Check if all eaten
        if (eatenCount === pieces.length) {
          setTimeout(() => {
            chocolateBar.classList.add('all-eaten');
            eatChocolateBtn.textContent = '✨ All Gone! So Sweet! ✨';
            eatChocolateBtn.classList.add('finished');
            triggerConfetti();
          }, 300);
        }
      }
    });
    
    // Click individual pieces - WITH SECRET SEQUENCE
    pieces.forEach((piece, index) => {
      piece.addEventListener('click', (e) => {
        e.stopPropagation();
        
        if (!piece.classList.contains('eaten')) {
          // Hardware acceleration
          piece.style.transform = 'translateZ(0)';
          piece.classList.add('eaten');
          eatenCount++;
          
          // ===== CHECK SECRET SEQUENCE =====
          checkSecretSequence(index);
          // ================================
          
          if (eatenCount === pieces.length) {
            setTimeout(() => {
              chocolateBar.classList.add('all-eaten');
              eatChocolateBtn.textContent = '✨ All Gone! So Sweet! ✨';
              eatChocolateBtn.classList.add('finished');
              triggerConfetti();
            }, 300);
          }
        }
      });
    });
  }
})(); // End IIFE

// ===============================
// VISIBILITY CHANGE - HENTIKAN ANIMASI SAAT TAB INACTIVE
// ===============================
document.addEventListener('visibilitychange', function() {
  if (document.hidden) {
    // Tab inactive - stop hearts
    stopHearts();
  } else {
    // Tab active - start hearts lagi
    startHearts();
  }
});

// ===============================
// CLEANUP ON PAGE UNLOAD
// ===============================
window.addEventListener('beforeunload', function() {
  stopHearts();
});