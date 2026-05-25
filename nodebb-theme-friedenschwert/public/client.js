'use strict';

/*
 * FRIEDENSCHWERT THEME - Client-side Effects
 * Magnetic cursor, particle burst, ripple, scroll reveal, and more
 */

$(document).ready(function() {
  "use strict";

  // ========================================
  // 1. MAGNETIC CURSOR
  // ========================================
  var cur = document.createElement("div");
  cur.id = "frs-cursor";
  cur.style.cssText = "position:fixed;width:10px;height:18px;background:#2e2b24;pointer-events:none;z-index:9999;mix-blend-mode:multiply;transform-origin:center;transition:transform .12s ease;will-change:transform,left,top;";
  document.body.appendChild(cur);

  var cx = 0, cy = 0, tx = 0, ty = 0, tsc = 1;
  
  document.addEventListener("mousemove", function(e) {
    tx = e.clientX;
    ty = e.clientY;
    
    var m = e.target.closest("a, button, .btn, .topic-row, .category-row, [data-clickable], .post");
    if(m) {
      var r = m.getBoundingClientRect();
      tx += ((r.left + r.width/2) - e.clientX) * 0.22;
      ty += ((r.top + r.height/2) - e.clientY) * 0.22;
      tsc = 2.2;
    } else {
      tsc = 1;
    }
  });

  document.addEventListener("mousedown", function() {
    cur.style.transform = "scale(0.5)";
  });

  document.addEventListener("mouseup", function() {
    cur.style.transform = "scale(" + tsc + ")";
  });

  (function animCur() {
    cx += (tx - cx) * 0.18;
    cy += (ty - cy) * 0.18;
    cur.style.left = (cx - 5) + "px";
    cur.style.top = (cy - 9) + "px";
    cur.style.transform = "scale(" + tsc + ")";
    requestAnimationFrame(animCur);
  })();

  // ========================================
  // 2. PARTICLE BURST on click
  // ========================================
  var CHARS = "FRIEDENSCHWERT·*+×◆▸";
  
  document.addEventListener("click", function(e) {
    // Don't burst on form interactions
    if(e.target.closest("input, textarea, select, .modal")) {
      return;
    }
    
    var n = 10 + Math.floor(Math.random() * 6);
    for(var i = 0; i < n; i++) {
      var p = document.createElement("span");
      var ang = Math.random() * Math.PI * 2;
      var spd = 40 + Math.random() * 90;
      var vx = Math.cos(ang) * spd;
      var vy = Math.sin(ang) * spd;
      
      p.textContent = CHARS[Math.floor(Math.random() * CHARS.length)];
      p.style.cssText = "position:fixed;left:" + (e.clientX - 6) + "px;top:" + (e.clientY - 6) + "px;font-family:Courier Prime,monospace;font-size:" + (10 + Math.floor(Math.random() * 10)) + "px;color:#3d3830;pointer-events:none;z-index:9997;user-select:none;will-change:transform,opacity;";
      
      document.body.appendChild(p);
      
      var start = null;
      var life = 600 + Math.random() * 400;
      
      (function(el, vx, vy, life) {
        function frame(ts) {
          if(!start) start = ts;
          var t = (ts - start) / life;
          if(t >= 1) {
            el.remove();
            return;
          }
          el.style.transform = "translate(" + (vx * t) + "px," + (vy * t + 60 * t * t) + "px)";
          el.style.opacity = 1 - t;
          requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      })(p, vx, vy, life);
    }
  });

  // ========================================
  // 3. RIPPLE effect on interactive elements
  // ========================================
  document.addEventListener("click", function(e) {
    var host = e.target.closest(".btn, .topic-row, .category-row, .post, a[data-ripple]");
    if(!host) return;
    
    var r = host.getBoundingClientRect();
    var rip = document.createElement("span");
    var d = Math.max(r.width, r.height) * 2.2;
    
    rip.style.cssText = "position:absolute;width:" + d + "px;height:" + d + "px;border-radius:50%;background:rgba(62,56,48,.12);pointer-events:none;left:" + (e.clientX - r.left - d/2) + "px;top:" + (e.clientY - r.top - d/2) + "px;transform:scale(0);animation:frs-ripple .55s ease-out forwards;";
    
    var prev = host.style.position;
    if(!prev || prev === "static") host.style.position = "relative";
    host.style.overflow = "hidden";
    host.appendChild(rip);
    
    setTimeout(function() { rip.remove(); }, 600);
  });

  // ========================================
  // 4. SCROLL PROGRESS BAR
  // ========================================
  var prog = document.createElement("div");
  prog.id = "frs-progress";
  prog.style.cssText = "position:fixed;top:0;left:0;height:2px;background:#3d3830;z-index:9998;transition:width .08s linear;width:0;";
  document.body.appendChild(prog);

  window.addEventListener("scroll", function() {
    var pct = window.scrollY / (document.body.scrollHeight - window.innerHeight) * 100;
    prog.style.width = Math.min(pct, 100).toFixed(1) + "%";
  }, {passive: true});

  // ========================================
  // 5. SCROLL-TRIGGERED REVEAL
  // Fade in topic rows, category rows, posts as they scroll into view
  // ========================================
  if("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function(entries) {
      entries.forEach(function(e) {
        if(e.isIntersecting) {
          e.target.classList.add("frs-visible");
          io.unobserve(e.target);
        }
      });
    }, {threshold: 0.06, rootMargin: "0px 0px -30px 0px"});

    function observeElements() {
      document.querySelectorAll(".topic-row, .category-row, .post, .poll").forEach(function(el, idx) {
        el.classList.add("frs-hidden");
        el.style.transitionDelay = Math.min(idx * 0.04, 0.4) + "s";
        io.observe(el);
      });
    }

    if(document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", observeElements);
    } else {
      observeElements();
    }

    // Re-observe after AJAX page changes (NodeBB dynamically loads content)
    $(window).on("action:ajaxify.end", function() {
      observeElements();
    });
  }

  // ========================================
  // 6. TITLE GLITCH EFFECT
  // Periodic distortion on main forum title
  // ========================================
  var titleEl = document.querySelector(".navbar-brand");
  if(titleEl) {
    function glitch() {
      var frames = [
        {x: "-4px", s: "-1.5deg"},
        {x: "4px", s: "1.5deg"},
        {x: "-2px", s: ".5deg"},
        {x: "0", s: "0"}
      ];
      var i = 0;
      var iv = setInterval(function() {
        if(i >= frames.length) {
          clearInterval(iv);
          titleEl.style.transform = "";
          return;
        }
        titleEl.style.transform = "translateX(" + frames[i].x + ") skewX(" + frames[i].s + ")";
        i++;
      }, 55);
      setTimeout(glitch, 4500 + Math.random() * 5500);
    }
    setTimeout(glitch, 3000);
  }

  // ========================================
  // 7. LINK HOVER ECHO
  // Leave a fading text echo on link hover
  // ========================================
  document.addEventListener("mouseover", function(e) {
    var a = e.target.closest("a:not(.btn):not(.navbar-brand)");
    if(!a || !a.textContent.trim()) return;
    
    var echo = document.createElement("span");
    var r = a.getBoundingClientRect();
    
    echo.textContent = a.textContent.trim().slice(0, 20);
    echo.style.cssText = "position:fixed;left:" + r.left + "px;top:" + (r.top - 16) + "px;font-family:Courier Prime,monospace;font-size:.55rem;color:rgba(62,56,48,.2);pointer-events:none;z-index:9000;letter-spacing:.08em;user-select:none;white-space:nowrap;animation:frs-echo .5s ease-out forwards;";
    
    document.body.appendChild(echo);
    setTimeout(function() { echo.remove(); }, 560);
  });

  // ========================================
  // 8. MARQUEE ANIMATION
  // Duplicate marquee content for seamless loop
  // ========================================
  var mq = document.getElementById("marquee-track");
  if(mq) {
    mq.innerHTML += mq.innerHTML;
  }

  // ========================================
  // 9. Page action listener for re-initialization
  // ========================================
  $(window).on("action:ajaxify.end", function(ev, data) {
    // Re-apply scroll reveal to newly loaded elements
    if("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function(entries) {
        entries.forEach(function(e) {
          if(e.isIntersecting) {
            e.target.classList.add("frs-visible");
            io.unobserve(e.target);
          }
        });
      }, {threshold: 0.06});

      document.querySelectorAll(".frs-hidden").forEach(function(el) {
        io.observe(el);
      });
    }
  });

});

// CSS for animations (in case overrides.scss doesn't load)
var style = document.createElement("style");
style.textContent = `
  @keyframes frs-ripple {
    from { transform: scale(0); opacity: 1; }
    to { transform: scale(1); opacity: 0; }
  }
  @keyframes frs-echo {
    from { opacity: 0.5; transform: translateY(0); }
    to { opacity: 0; transform: translateY(-10px); }
  }
  @keyframes frs-hidden {
    from { opacity: 0; transform: translateY(14px); }
    to { opacity: 1; transform: none; }
  }
  .frs-hidden {
    opacity: 0;
    transform: translateY(14px);
    transition: opacity 0.5s ease, transform 0.5s ease;
  }
  .frs-visible {
    opacity: 1 !important;
    transform: none !important;
  }
`;
document.head.appendChild(style);
