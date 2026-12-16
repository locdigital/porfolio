// Client behaviour for BeforeAfterPerformance; re-binds on every page load (scripts/page-lifecycle.ts).

  import { onPageLoad } from "../../scripts/page-lifecycle";

  onPageLoad((signal) => {
    const sliders = document.querySelectorAll<HTMLElement>('.bap-slider');

    sliders.forEach((slider) => {
      const isHorizontal = slider.dataset.orientation !== 'vertical';
      let position = parseFloat(slider.dataset.initialPos || '50');
      let isDragging = false;
      let dragRect: DOMRect | undefined;
      let moveFrame = 0;
      let pendingPosition: number | undefined;

      const beforeLayer = slider.querySelector<HTMLElement>('.bap-before-layer');
      const divider = slider.querySelector<HTMLElement>('.bap-divider');
      const handle = slider.querySelector<HTMLElement>('.bap-handle');

      function updateSlider(newPos: number) {
        position = Math.max(0, Math.min(100, newPos));
        slider.style.setProperty('--bap-divider-position', `${position}%`);
        slider.setAttribute('aria-valuenow', `${Math.round(position)}`);

        if (beforeLayer) {
          beforeLayer.style.clipPath = isHorizontal
            ? `inset(0 ${100 - position}% 0 0)`
            : `inset(0 0 ${100 - position}% 0)`;
        }

        if (divider) {
          if (isHorizontal) {
            divider.style.left = `${position}%`;
          } else {
            divider.style.top = `${position}%`;
          }
        }

        if (handle) {
          if (isHorizontal) {
            handle.style.left = `${position}%`;
          } else {
            handle.style.top = `${position}%`;
          }
        }
      }

      function calculatePosition(clientX: number, clientY: number) {
        const rect = dragRect ?? slider.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return position;

        return isHorizontal
          ? ((clientX - rect.left) / rect.width) * 100
          : ((clientY - rect.top) / rect.height) * 100;
      }

      function startDragging(clientX: number, clientY: number) {
        isDragging = true;
        dragRect = slider.getBoundingClientRect();
        slider.classList.add('is-dragging');
        document.body.style.userSelect = 'none';
        updateSlider(calculatePosition(clientX, clientY));
      }

      function moveDragging(clientX: number, clientY: number) {
        if (!isDragging) return;
        pendingPosition = calculatePosition(clientX, clientY);
        if (moveFrame) return;
        moveFrame = requestAnimationFrame(() => {
          moveFrame = 0;
          if (pendingPosition !== undefined) updateSlider(pendingPosition);
          pendingPosition = undefined;
        });
      }

      function stopDragging() {
        if (!isDragging) return;
        isDragging = false;
        cancelAnimationFrame(moveFrame);
        moveFrame = 0;
        if (pendingPosition !== undefined) updateSlider(pendingPosition);
        pendingPosition = undefined;
        dragRect = undefined;
        slider.classList.remove('is-dragging');
        document.body.style.userSelect = '';
      }

      // Pointer events for desktop and pointer-capable devices
      slider.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        try {
          slider.setPointerCapture(e.pointerId);
        } catch (_) {}
        startDragging(e.clientX, e.clientY);
      }, { signal });

      slider.addEventListener('pointermove', (e) => {
        if (!isDragging) return;
        moveDragging(e.clientX, e.clientY);
      }, { passive: true, signal });

      const onPointerEnd = (e: PointerEvent) => {
        try {
          if (slider.hasPointerCapture(e.pointerId)) {
            slider.releasePointerCapture(e.pointerId);
          }
        } catch (_) {}
        stopDragging();
      };

      slider.addEventListener('pointerup', onPointerEnd, { signal });
      slider.addEventListener('pointercancel', onPointerEnd, { signal });
      slider.addEventListener('lostpointercapture', stopDragging, { signal });
      signal.addEventListener('abort', stopDragging, { once: true });

      // Pointer capture handles mouse, pen, and touch without global touch listeners.

      // Keyboard accessibility
      slider.addEventListener('keydown', (e) => {
        const step = e.shiftKey ? 10 : 5;
        if (['ArrowLeft', 'ArrowDown'].includes(e.key)) {
          e.preventDefault();
          updateSlider(position - step);
        } else if (['ArrowRight', 'ArrowUp'].includes(e.key)) {
          e.preventDefault();
          updateSlider(position + step);
        } else if (e.key === 'Home') {
          e.preventDefault();
          updateSlider(0);
        } else if (e.key === 'End') {
          e.preventDefault();
          updateSlider(100);
        }
      }, { signal });
    });
  });

