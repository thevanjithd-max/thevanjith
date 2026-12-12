(function(){
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  /* Mobile Menu Toggle */
  var menuBtn = document.getElementById('menu-btn');
  var navLinks = document.getElementById('nav-links');
  if(menuBtn && navLinks){
    menuBtn.addEventListener('click', function(){
      var open = navLinks.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    [].slice.call(navLinks.querySelectorAll('a')).forEach(function(a){
      a.addEventListener('click', function(){
        navLinks.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* Live Cyber Network Background (Desktop + Mobile Optimized) */
  var canvas = document.getElementById('cyber-bg');
  if(canvas){
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, nodes = [], pulses = [];
    var pointer = {x: -9999, y: -9999};

    function initCanvas(){
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var isMobile = W < 760;
      var count = isMobile ? 34 : Math.min(68, Math.max(40, Math.floor((W * H) / 18000)));
      nodes = [];
      for(var i = 0; i < count; i++){
        nodes.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * (isMobile ? 0.55 : 0.45),
          vy: (Math.random() - 0.5) * (isMobile ? 0.55 : 0.45),
          r: Math.random() * 1.3 + 1.5,
          cyan: Math.random() > 0.68
        });
      }
      pulses = [];
    }

    var lastW = window.innerWidth;
    window.addEventListener('resize', function(){
      if(window.innerWidth !== lastW){
        lastW = window.innerWidth;
        initCanvas();
      }
    });
    window.addEventListener('mousemove', function(e){
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    }, {passive:true});
    window.addEventListener('touchmove', function(e){
      if(e.touches && e.touches[0]){
        pointer.x = e.touches[0].clientX;
        pointer.y = e.touches[0].clientY;
      }
    }, {passive:true});
    window.addEventListener('touchend', function(){
      pointer.x = -9999;
      pointer.y = -9999;
    });
    window.addEventListener('mouseleave', function(){
      pointer.x = -9999;
      pointer.y = -9999;
    });

    initCanvas();

    function renderBg(){
      ctx.clearRect(0, 0, W, H);
      var maxDist = W < 760 ? 125 : 155;

      for(var i = 0; i < nodes.length; i++){
        var n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if(n.x < 0 || n.x > W) n.vx *= -1;
        if(n.y < 0 || n.y > H) n.vy *= -1;

        /* Connect nodes */
        for(var j = i + 1; j < nodes.length; j++){
          var m = nodes[j];
          var dx = n.x - m.x, dy = n.y - m.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if(dist < maxDist){
            var alpha = (1 - dist / maxDist) * 0.34;
            ctx.strokeStyle = 'rgba(0, 255, 156, ' + alpha + ')';
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();

            /* Spawn data packet pulse */
            if(pulses.length < 18 && Math.random() < 0.0012){
              pulses.push({from: n, to: m, t: 0, speed: 0.014 + Math.random() * 0.012});
            }
          }
        }

        /* Connect to mouse or touch */
        var mdx = n.x - pointer.x, mdy = n.y - pointer.y;
        var mdist = Math.sqrt(mdx * mdx + mdy * mdy);
        if(mdist < 170){
          var mAlpha = (1 - mdist / 170) * 0.48;
          ctx.strokeStyle = 'rgba(0, 212, 255, ' + mAlpha + ')';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }

        /* Draw node dot */
        ctx.fillStyle = n.cyan ? 'rgba(0, 212, 255, 0.72)' : 'rgba(0, 255, 156, 0.72)';
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      /* Draw moving data packets */
      for(var p = pulses.length - 1; p >= 0; p--){
        var pulse = pulses[p];
        pulse.t += pulse.speed;
        if(pulse.t >= 1){
          pulses.splice(p, 1);
          continue;
        }
        var px = pulse.from.x + (pulse.to.x - pulse.from.x) * pulse.t;
        var py = pulse.from.y + (pulse.to.y - pulse.from.y) * pulse.t;
        ctx.fillStyle = '#00FF9C';
        ctx.shadowColor = '#00FF9C';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(px, py, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      requestAnimationFrame(renderBg);
    }
    requestAnimationFrame(renderBg);
  }

  /* Stagger delays for chips and list items */
  [].slice.call(document.querySelectorAll('.panel .chips li, .stage ul li')).forEach(function(li){
    var siblings = [].slice.call(li.parentNode.children);
    var pos = siblings.indexOf(li);
    li.style.setProperty('--item-d', (150 + pos * 75) + 'ms');
  });

  /* Scroll reveal */
  var items = [].slice.call(document.querySelectorAll('.rv'));
  if(!reduce && 'IntersectionObserver' in window){
    root.classList.add('anim');
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(e.isIntersecting){
          e.target.classList.add('show');
          io.unobserve(e.target);
        }
      });
    }, {threshold:0.12, rootMargin:'0px 0px -40px 0px'});
    items.forEach(function(el){ io.observe(el); });
  } else {
    items.forEach(function(el){ el.classList.add('show'); });
  }

  /* Active nav link */
  var links = {};
  [].slice.call(document.querySelectorAll('.links a')).forEach(function(a){ links[a.getAttribute('href').slice(1)] = a; });
  if('IntersectionObserver' in window){
    var so = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(e.isIntersecting){
          Object.keys(links).forEach(function(k){ links[k].classList.remove('active'); });
          if(links[e.target.id]) links[e.target.id].classList.add('active');
        }
      });
    }, {rootMargin:'-40% 0px -55% 0px'});
    [].slice.call(document.querySelectorAll('main section')).forEach(function(s){ so.observe(s); });
  }

  /* Scroll progress */
  var prog = document.getElementById('prog'), ticking = false;
  function upd(){
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
    prog.style.transform = 'scaleX(' + p + ')';
    ticking = false;
  }
  window.addEventListener('scroll', function(){ if(!ticking){ ticking = true; requestAnimationFrame(upd); } }, {passive:true});
  upd();

  /* Typing line */
  var el = document.getElementById('typed');
  if(el && !reduce){
    var words = ['network security','ethical hacking basics','Linux and scripting','secure coding'];
    var w = 0, c = words[0].length, del = true;
    var tick = function(){
      var word = words[w];
      if(del){
        c--; el.textContent = word.slice(0, c);
        if(c === 0){ del = false; w = (w + 1) % words.length; return setTimeout(tick, 250); }
        return setTimeout(tick, 35);
      }
      c++; el.textContent = words[w].slice(0, c);
      if(c === words[w].length){ del = true; return setTimeout(tick, 1600); }
      setTimeout(tick, 70);
    };
    setTimeout(tick, 2200);
  }

  /* CV download (Works in any browser) */
  var CV_B64 = "JVBERi0xLjQKJZOMi54gUmVwb3J0TGFiIEdlbmVyYXRlZCBQREYgZG9jdW1lbnQgKG9wZW5zb3VyY2UpCjEgMCBvYmoKPDwKL0YxIDIgMCBSIC9GMiAzIDAgUgo+PgplbmRvYmoKMiAwIG9iago8PAovQmFzZUZvbnQgL0hlbHZldGljYSAvRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZyAvTmFtZSAvRjEgL1N1YnR5cGUgL1R5cGUxIC9UeXBlIC9Gb250Cj4+CmVuZG9iagozIDAgb2JqCjw8Ci9CYXNlRm9udCAvSGVsdmV0aWNhLUJvbGQgL0VuY29kaW5nIC9XaW5BbnNpRW5jb2RpbmcgL05hbWUgL0YyIC9TdWJ0eXBlIC9UeXBlMSAvVHlwZSAvRm9udAo+PgplbmRvYmoKNCAwIG9iago8PAovQSA8PAovUyAvVVJJIC9UeXBlIC9BY3Rpb24gL1VSSSAoaHR0cHM6Ly9saW5rZWRpbi5jb20vaW4vdGhldmFuaml0aC1kZWVsYW5hLTgxNjZhMDQzNikKPj4gL0JvcmRlciBbIDAgMCAwIF0gL1JlY3QgWyAyMDMuMTEyNCA3MzguNjM5NCAzOTYuOTAyOSA3NTAuMDM5NCBdIC9TdWJ0eXBlIC9MaW5rIC9UeXBlIC9Bbm5vdAo+PgplbmRvYmoKNSAwIG9iago8PAovQSA8PAovUyAvVVJJIC9UeXBlIC9BY3Rpb24gL1VSSSAoaHR0cHM6Ly9naXRodWIuY29tL3RoZXZhbmppdGhkLW1heCkKPj4gL0JvcmRlciBbIDAgMCAwIF0gL1JlY3QgWyA0MDkuOTM2OSA3MzguNjM5NCA1MjYuMDkzNCA3NTAuMDM5NCBdIC9TdWJ0eXBlIC9MaW5rIC9UeXBlIC9Bbm5vdAo+PgplbmRvYmoKNiAwIG9iago8PAovQW5ub3RzIFsgNCAwIFIgNSAwIFIgXSAvQ29udGVudHMgMTAgMCBSIC9NZWRpYUJveCBbIDAgMCA1OTUuMjc1NiA4NDEuODg5OCBdIC9QYXJlbnQgOSAwIFIgL1Jlc291cmNlcyA8PAovRm9udCAxIDAgUiAvUHJvY1NldCBbIC9QREYgL1RleHQgL0ltYWdlQiAvSW1hZ2VDIC9JbWFnZUkgXQo+PiAvUm90YXRlIDAgCiAgL1RyYW5zIDw8Cgo+PiAvVHlwZSAvUGFnZQo+PgplbmRvYmoKNyAwIG9iago8PAovUGFnZU1vZGUgL1VzZU5vbmUgL1BhZ2VzIDkgMCBSIC9UeXBlIC9DYXRhbG9nCj4+CmVuZG9iago4IDAgb2JqCjw8Ci9BdXRob3IgKFRoZXZhbmppdGggRGVlbGFuYSkgL0NyZWF0aW9uRGF0ZSAoRDoyMDI2MTIxMjE2NTc1NCswNScwMCcpIC9DcmVhdG9yIChcKHVuc3BlY2lmaWVkXCkpIC9LZXl3b3JkcyAoKSAvTW9kRGF0ZSAoRDoyMDI2MTIxMjE2NTc1NCswNScwMCcpIC9Qcm9kdWNlciAoUmVwb3J0TGFiIFBERiBMaWJyYXJ5IC0gXChvcGVuc291cmNlXCkpIAogIC9TdWJqZWN0IChcKHVuc3BlY2lmaWVkXCkpIC9UaXRsZSAoVGhldmFuaml0aCBEZWVsYW5hIENWKSAvVHJhcHBlZCAvRmFsc2UKPj4KZW5kb2JqCjkgMCBvYmoKPDwKL0NvdW50IDEgL0tpZHMgWyA2IDAgUiBdIC9UeXBlIC9QYWdlcwo+PgplbmRvYmoKMTAgMCBvYmoKPDwKL0ZpbHRlciBbIC9BU0NJSTg1RGVjb2RlIC9GbGF0ZURlY29kZSBdIC9MZW5ndGggMjQwNQo+PgpzdHJlYW0KR2IhJEg/JCMhZCZyLGxOJ24qTC9DXz1eTl5VI2tnK18yJ3FSM1dIOVdjUDFcLEFbQlFDbCdDWWFcXUIwcmZoNFEtM0ZBdFN1b11iYj06PDY+TyRbZTdVVWlYVy1oPFtKQm9zPz9SJWZRaVtIIyVFWmxMPytSXTBYNiohKHFEIyJbJyYtUkdtZmhVVHBQJz9vaj1MUkJeMj9qUUIuLlJzUGE6RVw9Sj1MYUdhKy5uXDAjVGM/P1hwbWMxI15kKTVXPjpgKFcpZjNUIzI7Pik8J1dpYChwc0VlKEZaTnE2bmJka0FKc3MsKWdvUj5qUVxwIW1AX0RIIyk8Ql1aTDxaI2FzIjs1W05cQklsWDI4YFxdK2lkbj1yRC4/dVxcZFhsL2RLPFxyQCw1ZGlvOVRxSVFSQCNTIjpcJHJKaTM+P2JgVm1oUWE3c0smNTQ/NSVuSmRcRzxqKSE1UHAlbV04IVdyZU5mPCUsM05kIWIrXXBAU0hvaEhrSzxEQSI5ZTBCSDRqKy9UWEAyK0xWN1lSYDxjPiVCcWRrRnVgcVY+YSkpcVJaQkRkLTVwdDlFU1pPbHByWiFHRFIjITpicmwvbFZQY1xrQS9dSjZPcFM6IU9mR049LV5YXkZFZkM5PGBjR09PczxZRDhtaDBuc05RRFtfRWpnLVA0VGBzTyRKJVJSQmQqNFIka2JOb3RxS0RSO0I/NE4qTWxVT3RtN05wRUdfMEZsNF4pTDU2bCdwJi1fWSNPO1hFI08wYTFSSitIZC9BN0Ixa2lCLGl0JV9sUSlbQE9dJj81QkpBYG0qa1Fval0yMCRYMW9FckUkK0w1QC9dNz5sWWpMKShUNmAxPz1JLEJ0VlA7dXRkN2VLX04zQ2R0L3U0aytQMzdlTUhCPHIxOzQrVzw7SkRSTSs/VGhJMjNqXEhkLUpyc1czVGZtMSthYy0uSGlkRyZKYFs9TU1fLjgzaUVsay4jZENXZHNPSm5EJUdDUlwpOTMtViReLC9hQCZkXjVKWyVuYUxxLmBAcV0iKzBdOTlyV0hrXUY2PExCVSReZjovajpvWyksL1FwWzwjVCorVSxiOzAnPE9PQCk8IjhrazVXVHI+U0opMywlbCFSSnUwZXBmKSNpdWE4VCx0NUohUW88dEc4UUdeK1JWTjlSSV9nXFJCNE9Paz8sL2heOT4uQzZIZ0hCIUQmOUslUj9iLClkc2tEXkJxL10pTyE8IXIwX2lHcGNmKmtpaidNPzp1a1M9Z21sX2piWC5OI3JPNUY/RkJNLXVkbkZwdWdUK0ldazE+ciJCYDlVVDFKcyZvci4wZUssRkxXWDoyRzhQN2tWZmdEW0pLRF4vcyolOWs/TDQtUCRmOmM9RFtGOUEzWiEiJSJINFNpSnBCPThKOiE5JjApSUJ0a2BATGtSQWUtazYhdE8mbGhPLzY2RFZ0Wz5gMzdQZEBlSGpTImRlSF1pPGA0ZTZzaldZSzxJXGhXUUNRYiFpNzFocTpbWFpyLCRwV2dbX1opKFsia0E4dWtvRT9XXVcwb0w1KG5nJkA3OjgkRmooWWA3SEAxJUFGJlpcbFclOUdvM3U9W2g7KiVKOVtuRl4lVUspXkJTYURuR2JbbWk7TyxMV1liQF9KPDs8NkpPK2ErWUtnWVxgIT4vJGEqaUReZVhKJkczVixzXTk6anBAR0gmb2U+VkJdQmQ+QXRRSWZNVjFBSGFXJU9JOlBhOzVeT1JIMVZXazZwcVdsKFNsbCFJUzFfZ0woaWkiXSs+S1d1Z29iciYoWVBXcz9PIkkpUVFpZz1sQEZsQzgzbClTY2RYZkpTYz5adCFjZ2FMKV5yT18+bjRsSFBKOWdFYlxUZURVVT8vXzA4LjRDbjhpQyx0P09VKycqQldAJEskazNfNWQtNXBiSlVZTnE/Zjdfai5VPCtBTSMkYWc0T0hlM1xXXT07ITVAQ1JMZTdaYXBRRXNxL1xyYTozIytKTWVSLEI2QjQlVSgwJyYldWFLanJoXkc/SnI2WCdnMyhWWVpRSyQ8TDMzKSpeR2sqJmEmWTMocnJNcE1rbWBLQ0xcSV1kQ2swTmcjTFA0PGc+SFA7TkprIkxQPWRHR0VvclFnXmo5PGlpRGhFclg3Z2NHbSE9SE50Y2tYZmhRM21BYDRFUjhfaERFRCJ0Tj5fQ245PT9QZ0lBbD9rbyx1UCRaJCdnclIpLDkhIUs2bmVXbV1CQGgtKU1UcDtEI2osXnReI3FlcjQpWDQ5I0MkQmdjTlQ1UiZKNWh1S0BXTlstaWFGLE08TDlCUDc4YC9DJ3ViX3BxNTFFPW5iMVo0PitfPlM9bGRtJ1NFamUsdTglRFwqQVxOZXRgSWJXX1o+IjYxSVJSUVtAJ1NsQkc8Y11rIk4+RylCQkMhUE9SImdpPi1uUV1FVlNpLDkyZ1dabidbdXBrSGZKVEkqLzVhKl0/UGZjQmttWSIvMCR1WzEnVUZZLSddM29kJC82aEA0O291JGtKZlg+YG9oYyxGVmZnNzllVnNGPC1HQjFFO0NvRS1aTC5ySjE6SV8rYj81XzwoWD9uRS5uK2M4XTZSaU8tRylENktQdCQ6XmM8R009cmU5LF9OXTh1IyI1KCxjaW81LCcxUFJgRUU/aTltZ2k2NlRZOW88K0pUJFJtT1Y9aysnaTEtVztNOzhLRzxfc15WcjJgOioqXCk8VWVLalYwKmUtXltLPV5jNlRLdD4rWDc/LCdHMj8mYWNyaS5qVFZGVFchTURiXXBQNjBdRCtycURSVk5FYnBoVGYwcCJoYCNNWWkyPyVQUjUyZlwsU0wjKUZkbixBZCdBXztCLSZsUnUuJDNVQFtbdG1YTG44bUZbYmcnJFhgMlcrVkUtbEN1R0NsTkQnSjdbXUxhcjY0cyY/ZmUmOz0hPTNaQ1BnLihLIVY3VjAxPFkmKEo8Yl9YYSw9T01ncjpOKiQnJFo3KmFANFtlNSJnUSl0clAzMD40WVEpbzB1bS42cTY4JE0wZU9lKjNxJC9vLSYrT2Q8T2wtO2RpPEBScF1hOV5mNSxaRSQzMkohbE5ULTVHLDxmZTMsaS5jXjRUSlRyUU1zPiFzJjlxVl0oRjRYRG5NKThQKl1zYktKXF1idCtiWTtsPnM+PGFSVDMjI2ZIXGdsLitBKGEvOE9yK109ISFkX2NYPXBoRWg2YnJXWW8nZlNUfj5lbmRzdHJlYW0KZW5kb2JqCnhyZWYKMCAxMQowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDAwNjEgMDAwMDAgbiAKMDAwMDAwMDEwMiAwMDAwMCBuIAowMDAwMDAwMjA5IDAwMDAwIG4gCjAwMDAwMDAzMjEgMDAwMDAgbiAKMDAwMDAwMDUyNSAwMDAwMCBuIAowMDAwMDAwNzExIDAwMDAwIG4gCjAwMDAwMDA5MzkgMDAwMDAgbiAKMDAwMDAwMTAwNyAwMDAwMCBuIAowMDAwMDAxMzAwIDAwMDAwIG4gCjAwMDAwMDEzNTkgMDAwMDAgbiAKdHJhaWxlcgo8PAovSUQgCls8NGZmODUzNzBkMjIwNTQwNjMxNjJhMmM4ZTI1MDVkOGE+PDRmZjg1MzcwZDIyMDU0MDYzMTYyYTJjOGUyNTA1ZDhhPl0KJSBSZXBvcnRMYWIgZ2VuZXJhdGVkIFBERiBkb2N1bWVudCAtLSBkaWdlc3QgKG9wZW5zb3VyY2UpCgovSW5mbyA4IDAgUgovUm9vdCA3IDAgUgovU2l6ZSAxMQo+PgpzdGFydHhyZWYKMzg1NgolJUVPRgo=";
  var cvLink = document.getElementById('cv-link'),
      cvBtn = document.getElementById('cv-dl'),
      cvNote = document.getElementById('cv-note');

  function downloadCV(e){
    if(e) e.preventDefault();
    var s = atob(CV_B64), n = s.length, u = new Uint8Array(n);
    for(var i = 0; i < n; i++) u[i] = s.charCodeAt(i);
    var blob = new Blob([u], {type: 'application/pdf'});
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'Thevanjith Deelana CV.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
    if(cvNote) cvNote.textContent = 'CV downloaded.';
  }

  if(cvLink){ cvLink.textContent = 'Download CV'; cvLink.addEventListener('click', downloadCV); }
  if(cvBtn){ cvBtn.hidden = false; cvBtn.addEventListener('click', downloadCV); }
  if(cvNote){ cvNote.textContent = 'Available as a PDF.'; }

  /* Contact form: opens the visitor's own email app */
  var cf = document.getElementById('contact-form');
  if(cf){
    var fn = document.getElementById('cf-name'), fe = document.getElementById('cf-email'), fm = document.getElementById('cf-msg');
    var ml = document.getElementById('cf-mail'), cp = document.getElementById('cf-copy'), st = document.getElementById('cf-status');
    var TO = 'thevanjithdeelana@gmail.com';
    var compose = function(){
      var name = fn.value.trim(), email = fe.value.trim(), msg = fm.value.trim();
      var sig = (name ? name : '') + (email ? ' (' + email + ')' : '');
      return {subject: 'Portfolio message' + (name ? ' from ' + name : ''), body: (msg + '\n\n' + sig).trim()};
    };
    var refresh = function(){
      var c = compose();
      ml.href = 'mailto:' + TO + '?subject=' + encodeURIComponent(c.subject) + '&body=' + encodeURIComponent(c.body);
    };
    [fn, fe, fm].forEach(function(el){ el.addEventListener('input', refresh); });
    cf.addEventListener('submit', function(e){ e.preventDefault(); });
    ml.addEventListener('click', function(){
      st.textContent = 'If your email app did not open, use Copy message and send it to ' + TO + '.';
    });
    cp.addEventListener('click', function(){
      var c = compose(), text = 'To: ' + TO + '\nSubject: ' + c.subject + '\n\n' + c.body;
      var fallback = function(){
        try{ fm.focus(); fm.select(); st.textContent = 'Copy the selected message text, then email it to ' + TO + '.'; }catch(x){}
      };
      try{
        navigator.clipboard.writeText(text).then(function(){
          st.textContent = 'Message copied. Paste it into an email to ' + TO + '.';
        }, fallback);
      }catch(x){ fallback(); }
    });
    refresh();
  }

  /* Copy email */
  var btn = document.getElementById('copy-email'), em = document.getElementById('email');
  if(btn && em){
    btn.addEventListener('click', function(){
      var done = function(){ btn.textContent = 'Copied'; setTimeout(function(){ btn.textContent = 'Copy email'; }, 1600); };
      var fallback = function(){
        try{ var r = document.createRange(); r.selectNodeContents(em); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); btn.textContent = 'Selected, press copy'; }catch(e){}
      };
      try{ navigator.clipboard.writeText(em.textContent).then(done, fallback); }catch(e){ fallback(); }
    });
  }
})();