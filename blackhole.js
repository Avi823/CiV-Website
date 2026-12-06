blackhole('#blackhole');



function blackhole(element) {
	var h = $(element).height(),
	    w = $(element).width(),
	    cw = w,
	    ch = h,
	    maxorbit = 400, // distance from center
	    centery = ch/2,
	    centerx = cw/2;

	var startTime = new Date().getTime();
	var currentTime = 0;

	var stars = [],
	    collapse = false, // if hovered
	    expanse = false, // if clicked
	    running = true;

	var canvas = $('<canvas/>').attr({width: cw, height: ch}).appendTo(element),
	    context = canvas.get(0).getContext("2d");

	context.globalCompositeOperation = "multiply";

	function resizeCanvas() {
		var el = canvas.get(0);
		var oldCenterY = centery;

		cw = $(element).width();
		ch = $(element).height();
		centerx = cw/2;
		centery = ch/2;

		var scaleFactor = 192 / 96;
		el.style.width = '100%';
		el.style.height = '100%';
		el.width = Math.ceil(cw * scaleFactor);
		el.height = Math.ceil(ch * scaleFactor);
		context.scale(scaleFactor, scaleFactor);

		context.fillStyle = 'rgba(25,25,25,1)';
		context.fillRect(0, 0, cw, ch);

		var dy = centery - oldCenterY;
		for(var i = 0; i < stars.length; i++){
			var s = stars[i];
			s.x = centerx;
			s.y += dy;
			s.yOrigin += dy;
			s.hoverPos += dy;
			s.expansePos += dy;
			s.prevX = centerx;
			s.prevY += dy;
		}
	}

	function onResize() {
		if(!running) return;
		resizeCanvas();
	}

	function rotate(cx, cy, x, y, angle) {
		var radians = angle,
		    cos = Math.cos(radians),
		    sin = Math.sin(radians),
		    nx = (cos * (x - cx)) + (sin * (y - cy)) + cx,
		    ny = (cos * (y - cy)) - (sin * (x - cx)) + cy;
		return [nx, ny];
	}

	resizeCanvas();

	window.addEventListener('resize', onResize);
	document.addEventListener('fullscreenchange', onResize);
	document.addEventListener('webkitfullscreenchange', onResize);

	var star = function(){

		// Get a weighted random number, so that the majority of stars will form in the center of the orbit
		var rands = [];
		rands.push(Math.random() * (maxorbit/2) + 1);
		rands.push(Math.random() * (maxorbit/2) + maxorbit);

		this.orbital = (rands.reduce(function(p, c) {
			return p + c;
		}, 0) / rands.length);
		// Done getting that random number, it's stored in this.orbital

		this.x = centerx; // All of these stars are at the center x position at all times
		this.y = centery + this.orbital; // Set Y position starting at the center y + the position in the orbit

		this.yOrigin = centery + this.orbital;  // this is used to track the particles origin

		this.speed = (Math.floor(Math.random() * 2.5) + 1.5)*Math.PI/180; // The rate at which this star will orbit
		this.rotation = 0; // current Rotation
		this.startRotation = (Math.floor(Math.random() * 360) + 1)*Math.PI/180; // Starting rotation.  If not random, all stars will be generated in a single line.  

		this.id = stars.length;  // This will be used when expansion takes place.

		this.collapseBonus = this.orbital - (maxorbit * 0.7); // This "bonus" is used to randomly place some stars outside of the blackhole on hover
		if(this.collapseBonus < 0){ // if the collapse "bonus" is negative
			this.collapseBonus = 0; // set it to 0, this way no stars will go inside the blackhole
		}

		stars.push(this);
		this.color = 'rgba(152,255,204,'+ (0.4 + 0.6 * (1 - ((this.orbital) / maxorbit))) +')'; // Color the star white, but make it more transparent the further out it is generated

		this.hoverPos = centery + (maxorbit/2) + this.collapseBonus;  // Where the star will go on hover of the blackhole
		this.expansePos = centery + (this.id%100)*-10 + (Math.floor(Math.random() * 20) + 1); // Where the star will go when expansion takes place


		this.prevR = this.startRotation;
		this.prevX = this.x;
		this.prevY = this.y;

		// The reason why I have yOrigin, hoverPos and expansePos is so that I don't have to do math on each animation frame.  Trying to reduce lag.
	}
	star.prototype.draw = function(){
		// the stars are not actually moving on the X axis in my code.  I'm simply rotating the canvas context for each star individually so that they all get rotated with the use of less complex math in each frame.



		if(!expanse){
			this.rotation = this.startRotation + (currentTime * this.speed);
			if(!collapse){ // not hovered
				if(this.y > this.yOrigin){
					this.y-= 2.5;
				}
				if(this.y < this.yOrigin-4){
					this.y+= (this.yOrigin - this.y) / 10;
				}
			} else { // on hover
				this.trail = 1;
				if(this.y > this.hoverPos){
					this.y-= (this.hoverPos - this.y) / -5;
				}
				if(this.y < this.hoverPos-4){
					this.y+= 2.5;
				}
			}
		} else {
			this.rotation = this.startRotation + (currentTime * (this.speed / 2));
			if(this.y > this.expansePos){
				this.y-= Math.floor(this.expansePos - this.y) / -140;
			}
		}

		context.save();
        context.fillStyle = this.color;
        context.strokeStyle = this.color;
        context.beginPath();
        context.lineWidth = 2;
		var oldPos = rotate(centerx,centery,this.prevX,this.prevY,-this.prevR);
		context.moveTo(oldPos[0],oldPos[1]);
		context.translate(centerx, centery);
		context.rotate(this.rotation);
		context.translate(-centerx, -centery);
		context.lineTo(this.x,this.y);
		context.stroke();
		context.restore();


		this.prevR = this.rotation;
		this.prevX = this.x;
		this.prevY = this.y;
	}


	function enter(){
		if(expanse) return;
		collapse = false;
		expanse = true;

		$('.centerHover').addClass('open');

		setTimeout(function(){
			$('body').addClass('entered');
			window.scrollTo(0, 0);

			setTimeout(function(){
				running = false;
				window.removeEventListener('resize', onResize);
				document.removeEventListener('fullscreenchange', onResize);
				document.removeEventListener('webkitfullscreenchange', onResize);
				$(element).remove();
			}, 1000);
		}, 1500);
	}

	$('.centerHover').on('click', enter);
	$('.centerHover').on('keydown', function(e){
		if(e.key === 'Enter' || e.key === ' '){
			e.preventDefault();
			enter();
		}
	});
	$('.centerHover').on('mouseover',function(){
		if(expanse == false){
			collapse = true;
		}
	});
	$('.centerHover').on('mouseout',function(){
		if(expanse == false){
			collapse = false;
		}
	});

	window.requestFrame = (function(){
		return  window.requestAnimationFrame       ||
			window.webkitRequestAnimationFrame ||
			window.mozRequestAnimationFrame    ||
			function( callback ){
			window.setTimeout(callback, 1000 / 60);
		};
	})();

	function loop(){
		if(!running) return;

		var now = new Date().getTime();
		currentTime = (now - startTime) / 50;

		context.fillStyle = 'rgba(25,25,25,0.2)'; // somewhat clear the context, this way there will be trails behind the stars 
		context.fillRect(0, 0, cw, ch);

		for(var i = 0; i < stars.length; i++){  // For each star
			if(stars[i] != stars){
				stars[i].draw(); // Draw it
			}
		}

		requestFrame(loop);
	}

	function init(time){
		context.fillStyle = 'rgba(25,25,25,1)';  // Initial clear of the canvas, to avoid an issue where it all gets too dark
		context.fillRect(0, 0, cw, ch);
		for(var i = 0; i < 500; i++){  // create 500 stars
			new star();
		}
		loop();
	}
	init();
}
document.querySelectorAll('.copy-btn').forEach(function (btn) {
  var originalText = btn.textContent;

  btn.addEventListener('click', async function () {
    var text = btn.dataset.copy;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        var temp = document.createElement('textarea');
        temp.value = text;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');//i mean even though this is deprecated, it still works in most browsers
        document.body.removeChild(temp);
      }
      btn.textContent = 'Copied!';
      btn.classList.add('copied');
    } catch (err) {
      btn.textContent = 'Copy failed';
    }

    setTimeout(function () {
      btn.textContent = originalText;
      btn.classList.remove('copied');
    }, 1500);
  });
});

//alr FAQ TERMINAL TIME ❤️‍🔥

(function ()
{	
	//grabs the pieces of the page we need
	var modal = document.getElementById('faq-modal');
	var openBtn = document.getElementById('faq-open');

	//if popup html or jquery terminal missing stop so site doesnt break
	if (!modal || !openBtn || !window.jQuery || !jQuery.fn.terminal) return;

	var closeBtn = modal.querySelector('.term-close');
	var term = null;
	var lastFocus = null;
	var catActive = false;//for an easter egg im adding where the "cat" command changes everthing into cats instead of outputting text to the terminal 

	function catTextNodes(){
		var nodes = [];
		var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
			acceptNode: function(node) {
				var parent = node.parentElement;
				if(!parent) return NodeFilter.FILTER_REJECT;
				if (!node.nodeValue.trim()) return NodeFilter.FILTER_REJECT; //skip blank space
				//leave scripts and styles and terminal alone
				if (parent.closest('script, style, noscript, #faq-modal, .catswap')) return NodeFilter.FILTER_REJECT; // fixed: this was FILTER_ACCEPT
				return NodeFilter.FILTER_ACCEPT; // everything else gets turned into cats
			}
		});
		while (walker.nextNode()) nodes.push(walker.currentNode);
		return nodes;
	}

		function catify(node){//replaces one picee of text with cat pictures, one picture per word!
		var original = node.nodeValue;
		var span = document.createElement('span');
		span.className = 'catswap';
		// screen readers treat the whole thing as one picture and read the original text out loud
		span.setAttribute('role', 'img');
		span.setAttribute('aria-label', original.trim());
		var pieces = original.split(/(['A-Za-z0-9']+)/);
		pieces.forEach(function (piece) {
			if (!piece) return;
			if (/^[A-Za-z0-9']+$/.test(piece)) {
				// its a word so swap it for goog
				var img = document.createElement('img');
				img.src = 'goog-cat.gif';
				img.alt = '';
				img.draggable = false;
				span.appendChild(img);
			} else {
				// not a word: throw away the punctuation and symbols, keep only the spaces
				// if nothing is left (like the "." in "gmail.com") use one space so the cats dont squish together
				var spaces = piece.replace(/\S/g, '');
				span.appendChild(document.createTextNode(spaces || ' '));
			}
		});
		node.parentNode.replaceChild(span, node);
	}
	function catOn() {//turn all text into cat 
		if (catActive) return;
		catActive = true;

		var site = document.querySelector('.site');
		// people with reduce motion turned on skip the wait, and the CSS already skips the fade
		var wait = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 600;

		site.classList.add('cat-fading'); // fades the whole page out
		setTimeout(function () {
			catTextNodes().forEach(catify);      // swap the text while nobody can see it
			site.classList.remove('cat-fading'); // fades the page back in, now full of cats
		}, wait);
	}

	// every command a visitor can type. the name on the left is what they type, and the function is what runs this.echo() prints a line in the terminal
  // To add a command, add another entry here.
  var commands = {
    help: function () {
      this.echo('Available commands:');
      this.echo('  whoareyou   who we are');
      this.echo('  join        who can join');
      this.echo('  recap       what we do, in short');
      this.echo('  upcoming    upcoming events');
      this.echo('  clear       clear the screen');
    },
    whoareyou: function () {
      this.echo('CiV Cyber');
      this.echo('A for high-schoolers, by high-schoolers cybersecurity and computer science community.');
      this.echo('We provide resources, workshops, and events to help students build their skills and explore careers in these fields.');
    },
    join: function () {
      this.echo('High-schoolers interested in computer science or a niche CS-adjacent extracurricular.');
      this.echo('No prior knowledge required.');
      this.echo('Beginner-friendly and welcoming.');
      this.echo('To get started, join the CiV Discord (see the Socials section).');
    },
    recap: function () {
      this.echo('> Workshops introducing cybersecurity to STEM under-resourced students');
      this.echo('> Bimonthly hackathons and coding competitions with prizes');
      this.echo('> Guest lectures from industry professionals and academics');
      this.echo('> Learning resources shared with all students');
      this.echo('> In-person hackathon + CTF planned for Fall 2027');
      this.echo(''); // blank line
      this.echo('Socials: Discord + Instagram');
      this.echo('Email: civcybercs@gmail.com');
    },
	upcoming: function () {
      // reads the event cards on the page so this always matches what visitors see
      var cards = document.querySelectorAll('#events-upcoming .event-card');
      if (!cards.length) {
        this.echo('No upcoming events right now. More coming soon!');
        return;
      }

      // after the cat easter egg the text is swapped for pictures, so read the saved original text if it's there
      function readText(el) {
        var swap = el.querySelector('.catswap');
        return (swap ? swap.getAttribute('aria-label') : el.textContent).trim();
      }

      this.echo('Upcoming Events:');
      for (var i = 0; i < cards.length; i++) {
        var when = readText(cards[i].querySelector('.event-when'));
        var title = readText(cards[i].querySelector('.event-title'));
        this.echo('  - ' + when + '  ' + title);
      }
    },
    clear: function () {
      this.clear(); // wipes the screen
    },
    cat: function (file) {
      // cat followed by anything (cat flag.txt, cat whatever) just gets countered
      if (file !== undefined) {
        this.echo('nice try, but thats not how this terminal works');
        return;
      }

      // there's no undo, so if the cats are already out too bad 
      if (catActive) {
        this.echo('the site is already full of cats. refresh the page to undo.');
        return;
      }

      // plain "cat" with nothing after it: close the terminal after a moment, then turn all the text into cats
      this.echo('THIS IS MY TERMINAL. NO CAT COMMAND FOR YOU. We have some normal cats to give you instead (specifically some goog cats 👀)');
      this.echo('catifying please wait 🥹');
      setTimeout(function () {
        closeModal();
        catOn();
      }, 2500); // 2.5 seconds
    }
  };

   function openModal() {
    lastFocus = document.activeElement;// remember the button they clicked
    modal.hidden = false;// show the popup
    document.body.style.overflow = 'hidden'; // stop the page behind it from scrolling
	if (!term) {
		term = jQuery('#faq-terminal').terminal(commands, {
        // Text shown at the top. [[;#98ffcc;]help] is the library's color syntax (makes "help" mint green).
        	greetings: 'CiV Cyber Terminal [Version 1.0]\nType [[;#98ffcc;]help] to see the commands.\n',
			prompt: 'C:\\CiV> ',
			completion: true, // tab completion
			checkArity: false, // don't require the exact number of arguments for commands
		});
	} else {
		term.resize();
	}
	term.focus();
   }

   //run when the popup closes (x button, esc key, or clicking outside it)
   function closeModal() {
	if (term) term.disable(); // disable the terminal so it doesn't keep running in the background
	modal.hidden = true; // hide the popup
	document.body.style.overflow = ''; // allow the page to scroll again
	if (lastFocus) lastFocus.focus(); // return focus to the button they clicked
   }
   openBtn.addEventListener('click', openModal);
   closeBtn.addEventListener('click', closeModal);
   modal.addEventListener('click', function (event) {
	if (event.target === modal) closeModal(); // if they click outside the popup, close it
   });

  document.addEventListener('keydown', function (e) {
    if (!modal.hidden && e.key === 'Escape') closeModal();
  });
})();

// Dark / Light mode toggle
(function () {
  var toggleBtn = document.getElementById('theme-toggle');
  if (!toggleBtn) return;

  var themeColorMeta = document.querySelector('meta[name="theme-color"]');

  function syncThemeUI() {
    var isDark = document.documentElement.dataset.theme === 'dark';
    toggleBtn.textContent = isDark ? 'Light mode' : 'Dark mode';
    // colors the phone browser bar to match the page
    if (themeColorMeta) themeColorMeta.setAttribute('content', isDark ? '#191919' : '#ede3d4');
  }

  syncThemeUI();

  toggleBtn.addEventListener('click', function () {
    var isDark = document.documentElement.dataset.theme === 'dark';
    if (isDark) {
      delete document.documentElement.dataset.theme;
    } else {
      document.documentElement.dataset.theme = 'dark';
    }
    // saving can fail in some private browsing modes, so dont let that break the toggle
    try {
      localStorage.setItem('civ-theme', isDark ? 'light' : 'dark');
    } catch (e) {}
    syncThemeUI();
  });
})();

(function (){
	var upcoming = document.getElementById('events-upcoming');
	var recent = document.getElementById('events-recent');
	if (!upcoming || !recent) return;
	var now = new Date();
	var today = now.getFullYear() + '-' + String(now.getMonth() +1).padStart(2, '0') +'-' + String(now.getDate()).padStart(2, '0');

	var moved = false;
	upcoming.querySelectorAll('.event-card[data-end]').forEach(function (card) {
		if (card.dataset.end < today){
			card.classList.add('event-past');
			recent.appendChild(card);
			moved = true;
		}
	});

	if (moved){
		var cards = Array.prototype.slice.call(recent.querySelectorAll('.event-card'));
		cards.sort(function(a,b){
			return (b.dataset.end || '').localeCompare(a.dataset.end || '');
		});
		cards.forEach(function (card){
			recent.appendChild(card);
		});
	}
	var empty = document.getElementById('events-empty');
	if (empty) empty.hidden = upcoming.children.length>0;
})();