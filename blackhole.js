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
		for(var i = 0; i < 500; i++){  // create 2500 stars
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
        document.execCommand('copy');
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