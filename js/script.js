/* ==========================================================================
   Bo-Han Kung — personal site
   Two behaviours only: reveal-on-scroll, and highlighting the current
   section in the sidebar navigation.
   ========================================================================== */

(function () {
	'use strict';

	var root = document.documentElement;
	var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	/* ----------------------------------------------------------------------
	   Reveal on scroll
	   ---------------------------------------------------------------------- */
	function setupReveal() {
		var targets = document.querySelectorAll('.reveal');

		// Without IntersectionObserver (or when motion is reduced) just show
		// everything immediately rather than animating.
		if (reduceMotion || !('IntersectionObserver' in window)) {
			root.classList.remove('js');
			return;
		}

		var observer = new IntersectionObserver(function (entries) {
			entries.forEach(function (entry) {
				if (!entry.isIntersecting) return;
				entry.target.classList.add('is-visible');
				observer.unobserve(entry.target);
			});
		}, {
			// A small fixed inset, not a percentage: a percentage of a tall
			// viewport can exceed the page's remaining scroll and strand the
			// last element permanently hidden.
			rootMargin: '0px 0px -32px 0px',
			threshold: 0
		});

		Array.prototype.forEach.call(targets, function (el) {
			observer.observe(el);
		});
	}

	/* ----------------------------------------------------------------------
	   Sidebar scrollspy
	   ---------------------------------------------------------------------- */
	function setupScrollSpy() {
		var links = Array.prototype.slice.call(
			document.querySelectorAll('.sidenav a[href^="#"]')
		);
		if (!links.length) return;

		var sections = links
			.map(function (link) {
				var el = document.querySelector(link.getAttribute('href'));
				return el ? { link: link, el: el } : null;
			})
			.filter(Boolean);

		if (!sections.length) return;

		var current = null;

		function activate(entry) {
			if (entry === current) return;
			if (current) current.link.classList.remove('is-active');
			entry.link.classList.add('is-active');
			current = entry;
		}

		function update() {
			// The section whose top has most recently passed the reading line.
			// getBoundingClientRect avoids depending on offsetParent, which the
			// layout does not pin down.
			var line = window.innerHeight * 0.3;
			var found = sections[0];

			for (var i = 0; i < sections.length; i++) {
				if (sections[i].el.getBoundingClientRect().top <= line) found = sections[i];
			}

			// At the very bottom the last section may never reach the line.
			var atEnd = window.innerHeight + window.scrollY >=
				document.documentElement.scrollHeight - 4;
			if (atEnd) found = sections[sections.length - 1];

			activate(found);
		}

		var ticking = false;
		function onScroll() {
			if (ticking) return;
			ticking = true;
			window.requestAnimationFrame(function () {
				update();
				ticking = false;
			});
		}

		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll, { passive: true });
		update();
	}

	setupReveal();
	setupScrollSpy();
})();
